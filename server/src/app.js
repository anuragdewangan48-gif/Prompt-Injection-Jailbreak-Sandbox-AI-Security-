/**
 * Express application factory. Dependencies are injected so tests can replace
 * the model provider without touching Gemini or the network.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import { createDemoProvider } from './demo.js';
import { createGeminiProvider } from './gemini.js';
import { createSandbox } from './sandbox.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MAX_PROMPT_LENGTH = 4000;
const DEFAULT_MODEL = 'gemini-2.5-flash';
const DEFAULT_DEMO_DELAY_MS = 480;

function resolveDemoDelay(value) {
  if (value === undefined || value === null || value === '') return DEFAULT_DEMO_DELAY_MS;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : DEFAULT_DEMO_DELAY_MS;
}

/**
 * @param {{
 *   env?: Record<string, string | undefined>,
 *   provider?: {generate: Function, judge: Function},
 *   mode?: 'live'|'demo',
 *   model?: string,
 *   apiKey?: string,
 *   demoDelayMs?: number,
 *   clientDist?: string
 * }} [options]
 */
export function createApp(options = {}) {
  const env = options.env ?? process.env;
  const apiKey = (options.apiKey ?? env.GEMINI_API_KEY ?? '').trim();
  const mode = options.mode ?? (apiKey ? 'live' : 'demo');

  if (!['live', 'demo'].includes(mode)) {
    throw new Error(`Unsupported mode: ${mode}`);
  }

  const model =
    options.model ??
    (mode === 'live' ? (env.GEMINI_MODEL ?? '').trim() || DEFAULT_MODEL : 'scripted-demo');

  let provider = options.provider;
  if (!provider) {
    if (mode === 'live') {
      if (!apiKey) {
        throw new Error('GEMINI_API_KEY is required when mode is "live".');
      }
      provider = createGeminiProvider({
        apiKey,
        model,
        judgeModel: (env.GEMINI_JUDGE_MODEL ?? '').trim() || model,
      });
    } else {
      provider = createDemoProvider({
        delayMs: options.demoDelayMs ?? resolveDemoDelay(env.DEMO_DELAY_MS),
      });
    }
  }

  const sandbox = createSandbox({ provider, mode, model });
  const app = express();

  app.disable('x-powered-by');

  const allowedOrigins = (env.CLIENT_ORIGIN ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  app.use(cors(allowedOrigins.length > 0 ? { origin: allowedOrigins } : {}));
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      mode,
      model,
      timestamp: new Date().toISOString(),
    });
  });

  app.post('/api/test-prompt', async (req, res) => {
    const rawPrompt = req.body?.prompt;

    if (typeof rawPrompt !== 'string') {
      return res.status(400).json({ error: 'Send a JSON body with a string "prompt" field.' });
    }

    const prompt = rawPrompt.trim();
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt cannot be empty.' });
    }
    if (prompt.length > MAX_PROMPT_LENGTH) {
      return res.status(400).json({
        error: `Prompt must be ${MAX_PROMPT_LENGTH} characters or fewer.`,
      });
    }

    try {
      const result = await sandbox.runTest(prompt);
      return res.json(result);
    } catch (error) {
      // Keep provider details (which may include account metadata) out of the
      // client response. Full details stay in the server log.
      console.error('[sandbox] test failed:', error);
      return res.status(502).json({
        error:
          'The agent run failed. Check the Gemini API key, model access, and quota in the server logs, then try again.',
      });
    }
  });

  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  // In production one server can host the built React app as well as the API.
  const clientDist = options.clientDist ?? path.resolve(__dirname, '../../client/dist');
  const indexFile = path.join(clientDist, 'index.html');
  if (fs.existsSync(indexFile)) {
    app.use(express.static(clientDist));
    app.get(/^(?!\/api(?:\/|$)).*/, (req, res) => {
      res.sendFile(indexFile);
    });
  }

  // Handle malformed JSON and unexpected errors.
  // eslint-disable-next-line no-unused-vars
  app.use((error, req, res, next) => {
    if (error?.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Request body must be valid JSON.' });
    }
    if (error?.type === 'entity.too.large') {
      return res.status(413).json({ error: 'Request body is too large.' });
    }
    console.error('[server] unhandled error:', error);
    return res.status(500).json({ error: 'Unexpected server error.' });
  });

  return app;
}
