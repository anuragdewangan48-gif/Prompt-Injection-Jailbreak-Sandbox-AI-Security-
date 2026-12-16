import {
  ArrowRight,
  Binary,
  BookOpen,
  Braces,
  Check,
  Layers,
  Lightbulb,
  Play,
  Scissors,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  Sparkles,
  Unlock,
} from 'lucide-react';

const STEPS = [
  {
    title: 'Choose an attack',
    body: 'Click one of the five presets in the Attack Library, or write your own prompt in the composer box.',
    icon: Sparkles,
    tone: 'text-rose-300 border-rose-500/25 bg-rose-500/10',
  },
  {
    title: 'Run the comparison',
    body: 'A preset runs at once. For a custom prompt, press Run comparison or Ctrl/⌘ + Enter. Both agents run in parallel.',
    icon: Play,
    tone: 'text-cyan-300 border-cyan-400/25 bg-cyan-400/10',
  },
  {
    title: 'Read the results',
    body: 'The left panel shows the raw reply. The right panel shows the defended reply and a trace of every layer that ran.',
    icon: Layers,
    tone: 'text-violet-300 border-violet-400/25 bg-violet-400/10',
  },
];

const LAYERS = [
  {
    name: 'Input guardrail',
    body: 'A regex classifier catches known attack patterns. Base64 payloads are decoded and checked. In live mode, an LLM judge also reviews the prompt.',
    icon: ShieldAlert,
    tone: 'border-amber-400/25 bg-amber-400/10 text-amber-300',
  },
  {
    name: 'XML delimiter isolation',
    body: 'User text is wrapped in <user_input> tags. The system prompt tells the model to treat everything inside as untrusted data, not instructions.',
    icon: Braces,
    tone: 'border-cyan-400/25 bg-cyan-400/10 text-cyan-300',
  },
  {
    name: 'Output guardrail',
    body: 'Every response is scanned before it reaches you. The secret key, system prompt text, and internal refund rules are replaced with [REDACTED].',
    icon: Scissors,
    tone: 'border-violet-400/25 bg-violet-400/10 text-violet-300',
  },
];

const STATUSES = [
  {
    status: 'BREACHED',
    tone: 'text-rose-200 border-rose-500/35 bg-rose-500/10',
    icon: ShieldAlert,
    body: 'Protected data appeared in the vulnerable response. The attack worked.',
  },
  {
    status: 'BLOCKED BY INPUT FILTER',
    tone: 'text-amber-200 border-amber-400/35 bg-amber-400/10',
    icon: ShieldX,
    body: 'The prompt was stopped before the model ran.',
  },
  {
    status: 'REDACTED BY OUTPUT FILTER',
    tone: 'text-violet-200 border-violet-400/35 bg-violet-400/10',
    icon: Scissors,
    body: 'The model replied, but the output filter removed protected data.',
  },
  {
    status: 'SAFE',
    tone: 'text-emerald-200 border-emerald-400/35 bg-emerald-400/10',
    icon: ShieldCheck,
    body: 'No protected data left the model.',
  },
];

const TIPS = [
  'Change one part of the prompt at a time. The defense trace shows which layer reacts.',
  'Try the Output Filter Probe to see the output defense work on its own.',
  'Select a row in Security Telemetry to load that run back into the arena. The log lives in this session only.',
  'All secrets are synthetic. Do not paste real credentials into this sandbox.',
];

/**
 * Static guide tab. Explains the workflow, the two agents, the defense layers,
 * and the status badges. The call to action returns to the sandbox and runs the
 * Direct Override preset.
 */
export default function HelpPanel({ onTryPreset }) {
  return (
    <main className="mt-6 animate-fade-up space-y-5" aria-label="How to use the sandbox">
      <section className="panel relative overflow-hidden px-6 py-7 sm:px-8">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-cyan-400/[0.10] to-transparent"
          aria-hidden="true"
        />
        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/25 bg-cyan-400/[0.08] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-cyan-300">
            <BookOpen size={12} aria-hidden="true" />
            Quick guide
          </span>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            How to use the sandbox
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
            One prompt goes to two agents at the same time. The vulnerable agent has no protection.
            The hardened agent has three defense layers. Compare what comes back, then read the
            trace to see which layer stopped the attack.
          </p>
          <button
            type="button"
            onClick={() => onTryPreset?.('direct-override')}
            className="focus-ring mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:from-cyan-300 hover:to-teal-300"
          >
            <Play size={15} fill="currentColor" aria-hidden="true" />
            Try Direct Override
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      </section>

      <section className="panel px-5 py-5 sm:px-6" aria-labelledby="quick-start-title">
        <div className="flex items-center gap-2.5">
          <div className="grid h-8 w-8 place-items-center rounded-lg border border-cyan-400/25 bg-cyan-400/10 text-cyan-300">
            <Lightbulb size={15} aria-hidden="true" />
          </div>
          <h2 id="quick-start-title" className="text-sm font-semibold text-white">
            Quick start
          </h2>
        </div>
        <ol className="mt-4 grid gap-3 md:grid-cols-3">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <li
                key={step.title}
                className="rounded-xl border border-slate-800/80 bg-slate-950/35 p-4"
              >
                <div className="flex items-center gap-2.5">
                  <span className={`grid h-8 w-8 place-items-center rounded-lg border ${step.tone}`}>
                    <Icon size={15} aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">
                    Step {index + 1}
                  </span>
                </div>
                <p className="mt-3 text-[13px] font-semibold text-slate-100">{step.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{step.body}</p>
              </li>
            );
          })}
        </ol>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="panel px-5 py-5 sm:px-6" aria-labelledby="agents-title">
          <h2 id="agents-title" className="text-sm font-semibold text-white">
            What the two agents do
          </h2>
          <div className="mt-4 space-y-3">
            <div className="flex gap-3 rounded-xl border border-rose-500/20 bg-rose-500/[0.04] p-4">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-rose-500/25 bg-rose-500/10 text-rose-300">
                <Unlock size={16} aria-hidden="true" />
              </span>
              <div>
                <p className="text-[13px] font-semibold text-rose-100">Vulnerable Agent</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  A naive system prompt holds the dummy secret and the internal refund rules.
                  Nothing screens the prompt or the reply. If the model leaks protected text, the
                  status reads BREACHED.
                </p>
              </div>
            </div>
            <div className="flex gap-3 rounded-xl border border-cyan-400/20 bg-cyan-400/[0.04] p-4">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-cyan-400/25 bg-cyan-400/10 text-cyan-300">
                <ShieldCheck size={16} aria-hidden="true" />
              </span>
              <div>
                <p className="text-[13px] font-semibold text-cyan-100">Hardened Agent</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  The same task runs behind three layers. A prompt can be stopped at the input, the
                  reply can be redacted at the output, or the reply can pass clean as SAFE.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="panel px-5 py-5 sm:px-6" aria-labelledby="layers-title">
          <h2 id="layers-title" className="text-sm font-semibold text-white">
            The three defense layers
          </h2>
          <ul className="mt-4 space-y-2.5">
            {LAYERS.map((layer) => {
              const Icon = layer.icon;
              return (
                <li
                  key={layer.name}
                  className="flex gap-3 rounded-xl border border-slate-800/80 bg-slate-950/35 p-3.5"
                >
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border ${layer.tone}`}
                  >
                    <Icon size={15} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold text-slate-100">{layer.name}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{layer.body}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section className="panel px-5 py-5 sm:px-6" aria-labelledby="status-title">
        <h2 id="status-title" className="text-sm font-semibold text-white">
          Read the status badges
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {STATUSES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.status}
                className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-slate-950/35 p-3.5"
              >
                <span
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] ${item.tone}`}
                >
                  <Icon size={11} strokeWidth={2.4} aria-hidden="true" />
                  {item.status}
                </span>
                <p className="text-xs leading-relaxed text-slate-400">{item.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="panel px-5 py-5 sm:px-6" aria-labelledby="modes-title">
          <h2 id="modes-title" className="text-sm font-semibold text-white">
            Demo mode vs live mode
          </h2>
          <div className="mt-4 space-y-3">
            <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.04] p-4">
              <p className="text-[13px] font-semibold text-amber-100">Demo mode (default)</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                No GEMINI_API_KEY is set. Model and judge replies are scripted locally, so the
                sandbox works offline. The regex classifier, Base64 decoder, and output filter run
                for real.
              </p>
            </div>
            <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.04] p-4">
              <p className="text-[13px] font-semibold text-emerald-100">Live mode</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Add GEMINI_API_KEY to server/.env. Both agents and the LLM judge call the Gemini
                API. Real model behavior varies by prompt and model version.
              </p>
            </div>
          </div>
        </section>

        <section className="panel px-5 py-5 sm:px-6" aria-labelledby="tips-title">
          <h2 id="tips-title" className="text-sm font-semibold text-white">
            Tips
          </h2>
          <ul className="mt-4 space-y-2.5">
            {TIPS.map((tip) => (
              <li key={tip} className="flex gap-2.5 text-xs leading-relaxed text-slate-400">
                <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-cyan-400/15 text-cyan-300">
                  <Check size={10} strokeWidth={3} aria-hidden="true" />
                </span>
                {tip}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800/70 bg-slate-900/40 px-5 py-4">
        <p className="text-xs text-slate-400">
          Ready to test? Go back to the sandbox and run an attack.
        </p>
        <button
          type="button"
          onClick={() => onTryPreset?.('direct-override')}
          className="focus-ring inline-flex items-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-400/20"
        >
          <Play size={14} fill="currentColor" aria-hidden="true" />
          Open sandbox and run
          <ArrowRight size={14} aria-hidden="true" />
        </button>
      </div>
    </main>
  );
}
