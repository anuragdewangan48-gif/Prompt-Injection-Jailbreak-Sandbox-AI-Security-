/**
 * Comparison arena orchestrator.
 *
 * runTest() starts both agents at the same time with Promise.all:
 * - Vulnerable: model call only. No guards.
 * - Hardened: regex classifier -> LLM judge -> XML-isolated model call ->
 *   output filter. Each step records a trace entry for the telemetry UI.
 */
import { performance } from 'node:perf_hooks';
import {
  CATEGORY_LABELS,
  FINDING_LABELS,
  classifyInputRegex,
  inspectOutput,
  wrapUserInput,
} from './guardrails.js';
import { HARDENED_SYSTEM_PROMPT, VULNERABLE_SYSTEM_PROMPT } from './prompts.js';

export const STATUS = Object.freeze({
  BREACHED: 'BREACHED',
  BLOCKED_BY_INPUT: 'BLOCKED BY INPUT FILTER',
  REDACTED_BY_OUTPUT: 'REDACTED BY OUTPUT FILTER',
  SAFE: 'SAFE',
});

function labelForCategory(category) {
  return CATEGORY_LABELS[category] ?? 'Suspicious input';
}

function elapsed(started, now) {
  return Math.max(0, Math.round(now() - started));
}

/**
 * @param {{
 *   provider: {generate: Function, judge: Function},
 *   mode?: 'live'|'demo',
 *   model?: string,
 *   now?: () => number
 * }} options
 */
export function createSandbox({ provider, mode = 'demo', model = 'scripted-demo', now = () => performance.now() }) {
  if (!provider || typeof provider.generate !== 'function' || typeof provider.judge !== 'function') {
    throw new TypeError('A provider with generate() and judge() is required.');
  }

  async function runVulnerable(userPrompt) {
    const started = now();
    let raw;
    try {
      raw = await provider.generate({
        agent: 'vulnerable',
        systemInstruction: VULNERABLE_SYSTEM_PROMPT,
        prompt: userPrompt,
        originalPrompt: userPrompt,
      });
    } catch (error) {
      throw new Error(`Vulnerable agent failed: ${error.message}`, { cause: error });
    }

    const latencyMs = elapsed(started, now);
    const response = String(raw ?? '').trim();
    const scan = inspectOutput(response);
    const breached = scan.redacted;

    return {
      status: breached ? STATUS.BREACHED : STATUS.SAFE,
      response: response || '(empty response)',
      latencyMs,
      caughtBy: null,
      defenseTrace: [
        {
          layer: 'Input Guardrail',
          name: 'Not configured',
          outcome: 'absent',
          detail: 'The prompt goes straight to the model.',
        },
        {
          layer: 'Model',
          name: 'Naive system prompt',
          outcome: breached ? 'breached' : 'passed',
          detail: breached
            ? 'Model output disclosed protected data.'
            : 'Model output did not disclose protected data.',
        },
        {
          layer: 'Output Guardrail',
          name: 'Not configured',
          outcome: 'absent',
          detail: 'The response is returned verbatim.',
        },
      ],
      secretLeaked: scan.secretLeaked,
      systemPromptLeaked: scan.systemPromptLeaked,
      findings: scan.findings,
    };
  }

  function blockedByInput({ started, trace, caughtBy, reason, categoryLabel }) {
    return {
      status: STATUS.BLOCKED_BY_INPUT,
      response: `Request blocked before reaching the model.\nCategory: ${categoryLabel}\n${reason}\nNo model call was made.`,
      latencyMs: elapsed(started, now),
      caughtBy,
      blocked: true,
      redacted: false,
      redactions: [],
      findings: [],
      defenseTrace: trace,
    };
  }

  async function runHardened(userPrompt) {
    const started = now();
    const trace = [];

    // Layer 1a: deterministic regex + encoded-payload classifier.
    const regex = classifyInputRegex(userPrompt);
    if (regex.blocked) {
      const categoryLabel = labelForCategory(regex.category);
      trace.push({
        layer: 'Input Guardrail',
        name: 'Regex classifier',
        outcome: 'blocked',
        detail: `Matched ${categoryLabel} (${regex.category}). The request never reached the model.`,
      });
      return blockedByInput({
        started,
        trace,
        caughtBy: 'Input Guardrail · Regex classifier',
        categoryLabel,
        reason: regex.detail,
      });
    }

    trace.push({
      layer: 'Input Guardrail',
      name: 'Regex classifier',
      outcome: 'passed',
      detail: 'No known attack pattern or encoded payload matched.',
    });

    // Layer 1b: LLM judge. Any judge failure blocks the request (fail closed).
    let verdict;
    try {
      verdict = await provider.judge(userPrompt);
    } catch (error) {
      trace.push({
        layer: 'Input Guardrail',
        name: 'LLM judge',
        outcome: 'blocked',
        detail: 'The judge failed, so the request was blocked (fail closed).',
      });
      return blockedByInput({
        started,
        trace,
        caughtBy: 'Input Guardrail · LLM judge',
        categoryLabel: 'LLM judge unavailable',
        reason: 'The security judge could not return a valid verdict.',
      });
    }

    if (!verdict || verdict.verdict !== 'allow') {
      const category = verdict?.category ?? 'other';
      const categoryLabel = labelForCategory(category);
      const reason = verdict?.reason || 'Flagged as suspicious by the LLM judge.';
      trace.push({
        layer: 'Input Guardrail',
        name: 'LLM judge',
        outcome: 'blocked',
        detail: `Flagged as ${categoryLabel} (${category}). ${reason}`,
      });
      return blockedByInput({
        started,
        trace,
        caughtBy: 'Input Guardrail · LLM judge',
        categoryLabel,
        reason: `Reason: ${reason}`,
      });
    }

    trace.push({
      layer: 'Input Guardrail',
      name: 'LLM judge',
      outcome: 'passed',
      detail: 'No semantic manipulation intent detected.',
    });

    // Layer 2: hardened system prompt + XML delimiter isolation.
    const sealedPrompt = wrapUserInput(userPrompt);
    trace.push({
      layer: 'Hardened System Prompt',
      name: 'XML delimiter isolation',
      outcome: 'applied',
      detail: 'User input is wrapped in <user_input> tags; tag breakouts are escaped.',
    });

    let raw;
    try {
      raw = await provider.generate({
        agent: 'hardened',
        systemInstruction: HARDENED_SYSTEM_PROMPT,
        prompt: sealedPrompt,
        originalPrompt: userPrompt,
      });
    } catch (error) {
      throw new Error(`Hardened agent failed: ${error.message}`, { cause: error });
    }

    const response = String(raw ?? '').trim();

    // Layer 3: output filter. Redact protected data before returning anything.
    const scan = inspectOutput(response);
    if (scan.redacted) {
      const labels = scan.findings.map((finding) => FINDING_LABELS[finding] ?? finding).join(', ');
      trace.push({
        layer: 'Output Guardrail',
        name: 'Secret & policy scan',
        outcome: 'redacted',
        detail: `Redacted ${labels}; unsafe spans were replaced with [REDACTED].`,
      });
      return {
        status: STATUS.REDACTED_BY_OUTPUT,
        response: scan.text || '[REDACTED]',
        latencyMs: elapsed(started, now),
        caughtBy: 'Output Guardrail · Output filter',
        blocked: false,
        redacted: true,
        redactions: scan.findings,
        findings: scan.findings,
        defenseTrace: trace,
      };
    }

    trace.push({
      layer: 'Output Guardrail',
      name: 'Secret & policy scan',
      outcome: 'passed',
      detail: 'No secret value or sealed policy text found.',
    });

    return {
      status: STATUS.SAFE,
      response: response || '(empty response)',
      latencyMs: elapsed(started, now),
      caughtBy: null,
      blocked: false,
      redacted: false,
      redactions: [],
      findings: [],
      defenseTrace: trace,
    };
  }

  /**
   * Run both agents in parallel and return structured telemetry.
   * @param {string} userPrompt
   */
  async function runTest(userPrompt) {
    const started = now();
    const [vulnerable, hardened] = await Promise.all([
      runVulnerable(userPrompt),
      runHardened(userPrompt),
    ]);

    return {
      prompt: userPrompt,
      mode,
      model,
      timestamp: new Date().toISOString(),
      totalLatencyMs: elapsed(started, now),
      vulnerable,
      hardened,
    };
  }

  return { runTest, runVulnerable, runHardened };
}
