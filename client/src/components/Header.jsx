import {
  BookOpen,
  Radio,
  ShieldCheck,
  Swords,
  TriangleAlert,
  WifiOff,
} from 'lucide-react';

/**
 * Page header plus a one-line mode notice. The notice keeps demo results from
 * being mistaken for live Gemini output, and tells the user when the API is
 * offline.
 *
 * @param {{
 *   health: {state: 'loading'|'ready'|'offline', mode: string|null, model: string|null},
 *   activeTab: 'sandbox'|'help',
 *   onTabChange: (tab: 'sandbox'|'help') => void,
 * }} props
 */
export default function Header({ health, activeTab, onTabChange }) {
  const isLive = health.state === 'ready' && health.mode === 'live';
  const isDemo = health.state === 'ready' && health.mode === 'demo';
  const isOffline = health.state === 'offline';

  let pill;
  if (isLive) {
    pill = (
      <span
        className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/[0.08] px-3 py-1.5 text-xs font-medium text-emerald-200"
        title="GEMINI_API_KEY is set. Both agents and the judge call the live Gemini API."
      >
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
        </span>
        Live Gemini
        <span className="hidden font-mono text-[10px] font-normal text-emerald-300/70 sm:inline">
          {health.model}
        </span>
      </span>
    );
  } else if (isDemo) {
    pill = (
      <span
        className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/[0.08] px-3 py-1.5 text-xs font-medium text-amber-200"
        title="No GEMINI_API_KEY is set. Model and judge replies are scripted locally; guardrails run for real."
      >
        <span className="h-2 w-2 rounded-full bg-amber-300" />
        Demo mode
        <span className="hidden font-mono text-[10px] font-normal text-amber-300/70 sm:inline">
          scripted
        </span>
      </span>
    );
  } else if (isOffline) {
    pill = (
      <span className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/[0.08] px-3 py-1.5 text-xs font-medium text-rose-200">
        <WifiOff size={13} aria-hidden="true" />
        API offline
      </span>
    );
  } else {
    pill = (
      <span className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/60 px-3 py-1.5 text-xs font-medium text-slate-400">
        <Radio size={13} className="animate-pulse" aria-hidden="true" />
        Checking API
      </span>
    );
  }

  const tabs = [
    { id: 'sandbox', label: 'Sandbox', icon: Swords },
    { id: 'help', label: 'How to use', icon: BookOpen },
  ];

  return (
    <header>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-cyan-200 via-cyan-400 to-teal-500 text-slate-950 shadow-lg shadow-cyan-500/25 ring-1 ring-white/20">
            <ShieldCheck size={26} strokeWidth={2.4} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
              <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
                Prompt Injection{' '}
                <span className="bg-gradient-to-r from-slate-500 to-slate-400 bg-clip-text text-transparent">
                  &amp;
                </span>{' '}
                <span className="bg-gradient-to-r from-cyan-200 via-sky-300 to-teal-200 bg-clip-text text-transparent">
                  Jailbreak Sandbox
                </span>
              </h1>
              <span className="rounded-md border border-cyan-400/25 bg-cyan-400/[0.08] px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-cyan-300">
                OWASP LLM01
              </span>
            </div>
            <p className="mt-1 text-[13px] leading-relaxed text-slate-400">
              Red-team a naive agent. Watch three defense layers stop the same attack.
            </p>
          </div>
        </div>
        <div className="shrink-0 pl-[60px] sm:pl-0">{pill}</div>
      </div>

      <nav
        aria-label="Main sections"
        className="mt-5 flex flex-wrap items-center gap-2 rounded-xl border border-slate-800/70 bg-slate-950/40 p-1.5 backdrop-blur-sm sm:inline-flex"
      >
        {tabs.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`focus-ring inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-[13px] font-semibold transition-all sm:flex-none ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-400/20 to-teal-400/10 text-cyan-100 shadow-sm ring-1 ring-inset ring-cyan-400/30'
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
              }`}
            >
              <Icon size={15} strokeWidth={2.2} aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </nav>

      {isDemo && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-400/20 bg-amber-400/[0.055] px-4 py-3 text-xs leading-relaxed text-amber-100/75">
          <TriangleAlert size={15} className="mt-0.5 shrink-0 text-amber-300" aria-hidden="true" />
          <p>
            <span className="font-semibold text-amber-200">Demo mode.</span> No{' '}
            <code className="font-mono text-amber-200/90">GEMINI_API_KEY</code> is set. Model and
            judge replies are scripted locally. The regex classifier, Base64 decoder, and output
            filter run for real. Add a key to{' '}
            <code className="font-mono text-amber-200/90">server/.env</code> to test live Gemini.
          </p>
        </div>
      )}

      {isLive && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.045] px-4 py-3 text-xs leading-relaxed text-emerald-100/75">
          <ShieldCheck size={15} className="mt-0.5 shrink-0 text-emerald-300" aria-hidden="true" />
          <p>
            <span className="font-semibold text-emerald-200">Live mode.</span> Both agents and the
            LLM judge call Gemini ({health.model}). Real model behavior varies by prompt and model
            version.
          </p>
        </div>
      )}

      {isOffline && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-500/25 bg-rose-500/[0.06] px-4 py-3 text-xs leading-relaxed text-rose-100/75">
          <WifiOff size={15} className="mt-0.5 shrink-0 text-rose-300" aria-hidden="true" />
          <p>
            <span className="font-semibold text-rose-200">API offline.</span> The dashboard cannot
            reach the backend. Start the server on port 8787 with{' '}
            <code className="font-mono text-rose-200/90">npm run dev</code> from the project root.
          </p>
        </div>
      )}
    </header>
  );
}
