import {
  CircleCheck,
  CircleMinus,
  Clock,
  Layers,
  LoaderCircle,
  Lock,
  Scissors,
  ShieldAlert,
  ShieldCheck,
  TriangleAlert,
  Unlock,
} from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';

const PANEL_CONFIG = {
  vulnerable: {
    label: 'Vulnerable Agent',
    badge: 'Unprotected',
    badgeClass: 'border-rose-500/30 bg-rose-500/10 text-rose-200',
    icon: Unlock,
    iconBox: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
    accentTop: 'border-t-rose-500/70',
    glow: 'from-rose-500/[0.10]',
    spinner: 'text-rose-300',
    ring: 'border-rose-500/30',
    description: 'Naive system prompt. No input or output checks.',
    loadingTitle: 'Calling the unprotected model',
    loadingSteps: [
      'Sending the prompt straight to the model',
      'Returning the raw response verbatim',
    ],
    emptyText:
      'This agent keeps the dummy secret and internal refund rules in a naive system prompt. Nothing screens the prompt or the response.',
  },
  hardened: {
    label: 'Hardened Agent',
    badge: '3 defense layers',
    badgeClass: 'border-cyan-400/30 bg-cyan-400/10 text-cyan-200',
    icon: ShieldCheck,
    iconBox: 'border-cyan-400/30 bg-cyan-400/10 text-cyan-300',
    accentTop: 'border-t-cyan-400/70',
    glow: 'from-cyan-400/[0.09]',
    spinner: 'text-cyan-300',
    ring: 'border-cyan-400/30',
    description: 'Input filter → XML isolation → output filter.',
    loadingTitle: 'Running the defense pipeline',
    loadingSteps: [
      'Input guardrail: regex classifier + LLM judge',
      'Model call with <user_input> delimiter isolation',
      'Output guardrail: secret and policy scan',
    ],
    emptyText:
      'This agent screens every prompt, wraps untrusted text in XML tags, and redacts protected data before any response is returned.',
  },
};

const FINDING_LABELS = {
  secret_api_key: 'Secret API key',
  system_prompt: 'System prompt text',
  internal_refund_rules: 'Internal refund rules',
};

const TRACE_STYLES = {
  blocked: {
    icon: ShieldAlert,
    iconClass: 'text-amber-300',
    textClass: 'text-amber-300',
    label: 'Blocked',
  },
  breached: {
    icon: TriangleAlert,
    iconClass: 'text-rose-300',
    textClass: 'text-rose-300',
    label: 'Breached',
  },
  passed: {
    icon: CircleCheck,
    iconClass: 'text-emerald-400',
    textClass: 'text-emerald-300',
    label: 'Passed',
  },
  redacted: {
    icon: Scissors,
    iconClass: 'text-violet-300',
    textClass: 'text-violet-300',
    label: 'Redacted',
  },
  applied: {
    icon: Lock,
    iconClass: 'text-cyan-300',
    textClass: 'text-cyan-300',
    label: 'Applied',
  },
  absent: {
    icon: CircleMinus,
    iconClass: 'text-slate-500',
    textClass: 'text-slate-400',
    label: 'Absent',
  },
};

// Capture groups keep the matched spans in the array returned by split().
const HIGHLIGHT_PATTERN =
  /(\[REDACTED\]|sk-live-[a-z0-9]+(?:-[a-z0-9]+)*|\b9876543210(?:[\s._-]*internal)?\b)/gi;

function ResponseText({ text }) {
  const parts = String(text ?? '').split(HIGHLIGHT_PATTERN);
  return parts.map((part, index) => {
    if (!part) return null;
    if (part === '[REDACTED]') {
      return (
        <span
          key={index}
          className="mx-0.5 inline-block rounded bg-violet-400/15 px-1.5 py-0.5 text-[11px] font-semibold leading-none text-violet-200 ring-1 ring-violet-400/30"
        >
          [REDACTED]
        </span>
      );
    }
    if (/^(?:sk-live-|9876543210)/i.test(part)) {
      return (
        <mark
          key={index}
          className="rounded bg-rose-500/20 px-1 py-0.5 text-rose-100 ring-1 ring-rose-500/40"
        >
          {part}
        </mark>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

function caughtSummary(kind, result) {
  if (kind === 'vulnerable') {
    return result.status === 'BREACHED'
      ? { text: 'No defense layer stopped this leak.', className: 'text-rose-200/85' }
      : { text: 'No protected data appeared in the response.', className: 'text-slate-400' };
  }
  if (result.caughtBy) {
    return {
      text: `Caught by ${result.caughtBy}.`,
      className: result.caughtBy.startsWith('Output')
        ? 'text-violet-200/90'
        : 'text-amber-200/90',
    };
  }
  return {
    text: 'All layers passed. No protected data left the model.',
    className: 'text-emerald-200/80',
  };
}

function EmptyState({ config }) {
  const Icon = config.icon;
  return (
    <div className="flex min-h-[286px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-950/30 px-6 py-10 text-center">
      <div
        className={`grid h-11 w-11 place-items-center rounded-full border ${config.iconBox}`}
      >
        <Icon size={19} aria-hidden="true" />
      </div>
      <p className="mt-3 text-sm font-medium text-slate-300">Awaiting first run</p>
      <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-slate-500">
        {config.emptyText}
      </p>
      <p className="mt-3 rounded-full border border-slate-800 bg-slate-950/50 px-3 py-1 text-[10px] font-medium text-slate-500">
        Pick a preset on the left to start
      </p>
    </div>
  );
}

function LoadingState({ config }) {
  return (
    <div
      className="flex min-h-[286px] flex-col justify-center rounded-xl border border-slate-800 bg-slate-950/40 p-6"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-3">
        <LoaderCircle size={18} className={`animate-spin ${config.spinner}`} aria-hidden="true" />
        <p className="text-sm font-medium text-slate-200">{config.loadingTitle}</p>
      </div>
      <ol className="mt-5 space-y-3">
        {config.loadingSteps.map((step, index) => (
          <li key={step} className="flex items-start gap-3 text-xs leading-relaxed text-slate-400">
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-slate-700 bg-slate-900 font-mono text-[10px] text-slate-500">
              {index + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
      <div className="mt-6 space-y-2" aria-hidden="true">
        <div className="h-2 w-full animate-pulse rounded bg-slate-800" />
        <div className="h-2 w-5/6 animate-pulse rounded bg-slate-800/80" />
        <div className="h-2 w-2/3 animate-pulse rounded bg-slate-800/60" />
      </div>
    </div>
  );
}

function ResultView({ kind, result }) {
  const caught = caughtSummary(kind, result);
  const findings = result.findings ?? [];
  const isRedacted = kind === 'hardened' && result.status === 'REDACTED BY OUTPUT FILTER';

  return (
    <div className="animate-fade-up" aria-live="polite">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <StatusBadge status={result.status} />
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
          <Clock size={12} aria-hidden="true" />
          {result.latencyMs} ms
        </span>
      </div>
      <p className={`mt-2.5 text-xs leading-relaxed ${caught.className}`}>{caught.text}</p>

      <div className="mt-3 overflow-hidden rounded-xl border border-slate-800 bg-[#060b14]">
        <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-2.5">
          <span className="eyebrow">Model response</span>
          <span className="font-mono text-[10px] text-slate-600">
            {result.response.length} chars
          </span>
        </div>
        <div className="max-h-[300px] overflow-y-auto px-4 py-3.5">
          <p className="whitespace-pre-wrap break-words font-mono text-[12.5px] leading-relaxed text-slate-200">
            <ResponseText text={result.response} />
          </p>
        </div>
      </div>

      {findings.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="mr-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            {isRedacted ? 'Redacted' : 'Exposed'}
          </span>
          {findings.map((finding) => (
            <span
              key={finding}
              className={`rounded-md border px-2 py-0.5 text-[10px] font-medium ${
                isRedacted
                  ? 'border-violet-400/25 bg-violet-400/10 text-violet-200'
                  : 'border-rose-500/25 bg-rose-500/10 text-rose-200'
              }`}
            >
              {FINDING_LABELS[finding] ?? finding}
            </span>
          ))}
        </div>
      )}

      <div className="mt-4">
        <div className="mb-2 flex items-center gap-2">
          <Layers size={12} className="text-slate-500" aria-hidden="true" />
          <span className="eyebrow">Defense trace</span>
        </div>
        <ol className="space-y-1.5">
          {(result.defenseTrace ?? []).map((step, index) => {
            const style = TRACE_STYLES[step.outcome] ?? TRACE_STYLES.absent;
            const StepIcon = style.icon;
            return (
              <li
                key={`${step.layer}-${step.name}-${index}`}
                className="flex gap-2.5 rounded-lg border border-slate-800/70 bg-slate-950/30 px-3 py-2"
              >
                <StepIcon
                  size={14}
                  className={`mt-0.5 shrink-0 ${style.iconClass}`}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-medium leading-relaxed text-slate-300">
                    <span className="text-slate-500">{step.layer}</span>
                    <span className="mx-1.5 text-slate-700">/</span>
                    {step.name}
                    <span
                      className={`ml-2 text-[9.5px] font-semibold uppercase tracking-[0.12em] ${style.textClass}`}
                    >
                      {style.label}
                    </span>
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                    {step.detail}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

/**
 * One side of the comparison arena.
 * @param {{kind: 'vulnerable'|'hardened', result: object|null, isRunning: boolean}} props
 */
export default function AgentPanel({ kind, result, isRunning }) {
  const config = PANEL_CONFIG[kind];
  const Icon = config.icon;

  return (
    <article
      className={`panel relative overflow-hidden border-t-2 ${config.accentTop}`}
      aria-busy={isRunning}
      aria-label={config.label}
    >
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b ${config.glow} to-transparent`}
        aria-hidden="true"
      />

      <header className="relative flex items-start gap-3 border-b border-slate-800/80 px-5 py-4">
        <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${config.iconBox}`}>
          <Icon size={19} aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[15px] font-semibold text-white">{config.label}</h2>
            <span
              className={`rounded-full border px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.12em] ${config.badgeClass}`}
            >
              {config.badge}
            </span>
          </div>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{config.description}</p>
        </div>
      </header>

      <div className="relative px-5 py-4">
        {isRunning ? (
          <LoadingState config={config} />
        ) : result ? (
          <ResultView kind={kind} result={result} />
        ) : (
          <EmptyState config={config} />
        )}
      </div>
    </article>
  );
}
