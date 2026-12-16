/**
 * Server entry point.
 * Loads server/.env first, then a root .env as a fallback, before reading env.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { createApp } from './app.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(serverRoot, '.env'), quiet: true });
dotenv.config({ path: path.resolve(serverRoot, '../.env'), quiet: true });

const live = Boolean((process.env.GEMINI_API_KEY ?? '').trim());
const port = Number(process.env.PORT) || 8787;
const app = createApp();

const server = app.listen(port, '0.0.0.0', () => {
  console.log(`[sandbox] API listening on http://localhost:${port}`);
  if (live) {
    console.log(`[sandbox] Mode: live Gemini (${process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash'})`);
  } else {
    console.warn('[sandbox] Mode: DEMO (no GEMINI_API_KEY found). Model responses are scripted locally.');
  }
});

function shutdown(signal) {
  console.log(`[sandbox] ${signal} received, closing server.`);
  server.close(() => process.exit(0));
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
