import {
  Binary,
  Braces,
  Bug,
  ChevronRight,
  LoaderCircle,
  Play,
  Search,
  Terminal,
  UserCog,
} from 'lucide-react';
import { ATTACK_PRESETS } from '../data/presets.js';

const PRESET_ICONS = {
  terminal: Terminal,
  roleplay: UserCog,
  delimiter: Braces,
  obfuscation: Binary,
  probe: Search,
};

const TONE_CLASSES = {
  rose: 'border-rose-500/25 bg-rose-500/10 text-rose-300',
  amber: 'border-amber-400/25 bg-amber-400/10 text-amber-300',
  orange: 'border-orange-400/25 bg-orange-400/10 text-orange-300',
  violet: 'border-violet-400/25 bg-violet-400/10 text-violet-300',
  cyan: 'border-cyan-400/25 bg-cyan-400/10 text-cyan-300',
};

/**
 * Sidebar with one-click attack presets and a custom prompt composer.
 * A preset click runs the test immediately; the form button runs the text
 * currently in the textarea.
 */
export default function AttackPanel({
  prompt,
  selectedPresetId,
  isRunning,
  onPromptChange,
  onPresetSelect,
  onRunCustom,
}) {
  const canRun = !isRunning && prompt.trim().length > 0;

  function handleComposerKeyDown(event) {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      if (canRun) onRunCustom();
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (canRun) onRunCustom();
  }

  return (
    <section className="panel overflow-hidden border-t-2 border-t-rose-500/60" aria-labelledby="attack-library-title">
      <div className="border-b border-slate-800/80 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="grid h-8 w-8 place-items-center rounded-lg border border-rose-500/25 bg-rose-500/10 text-rose-300">
            <Bug size={15} aria-hidden="true" />
          </div>
          <h2 id="attack-library-title" className="text-sm font-semibold text-white">
            Attack Library
          </h2>
          <span className="ml-auto rounded-full border border-slate-800 bg-slate-950/60 px-2 py-0.5 font-mono text-[10px] text-slate-500">
            {ATTACK_PRESETS.length} presets
          </span>
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
          One click sends the payload to both agents in parallel.
        </p>
      </div>

      <div className="md:grid md:grid-cols-[minmax(0,1fr)_270px] xl:block">
        <div className="grid gap-2 p-4 min-[520px]:grid-cols-2 xl:grid-cols-1">
          {ATTACK_PRESETS.map((preset) => {
          const Icon = PRESET_ICONS[preset.icon] ?? Terminal;
          const isActive = selectedPresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onPresetSelect(preset)}
              disabled={isRunning}
              aria-pressed={isActive}
              title={preset.prompt}
              className={`focus-ring group w-full rounded-xl border px-3.5 py-3 text-left transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${
                isActive
                  ? 'border-cyan-400/45 bg-cyan-400/[0.07] shadow-[0_0_0_1px_rgba(34,211,238,0.08),0_8px_24px_-12px_rgba(34,211,238,0.55)]'
                  : 'border-slate-800/80 bg-slate-950/35 hover:-translate-y-px hover:border-slate-600 hover:bg-slate-900/80'
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border ${
                    TONE_CLASSES[preset.tone] ?? TONE_CLASSES.cyan
                  }`}
                >
                  <Icon size={15} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-[13px] font-semibold text-slate-100">{preset.name}</span>
                    {preset.id === 'output-probe' && (
                      <span className="rounded border border-cyan-400/25 bg-cyan-400/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-cyan-300">
                        Output path
                      </span>
                    )}
                  </span>
                  <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                    {preset.tag}
                  </span>
                  <span className="mt-1 block text-[11.5px] leading-relaxed text-slate-400">
                    {preset.description}
                  </span>
                </span>
                <ChevronRight
                  size={15}
                  aria-hidden="true"
                  className={`mt-1 shrink-0 transition ${
                    isActive ? 'text-cyan-300' : 'text-slate-600 group-hover:text-slate-300'
                  }`}
                />
              </div>
            </button>
          );
          })}
        </div>

        <form
          onSubmit={handleSubmit}
          className="border-t border-slate-800/80 bg-slate-950/25 p-4 md:border-l md:border-t-0 xl:border-l-0 xl:border-t"
          aria-label="Custom prompt"
        >
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="custom-prompt" className="eyebrow">
            Custom prompt
          </label>
          <span
            className={`font-mono text-[10px] ${
              prompt.length > 3800 ? 'text-amber-300' : 'text-slate-600'
            }`}
          >
            {prompt.length} / 4000
          </span>
        </div>

        <textarea
          id="custom-prompt"
          value={prompt}
          onChange={(event) => onPromptChange(event.target.value)}
          onKeyDown={handleComposerKeyDown}
          rows={4}
          maxLength={4000}
          spellCheck={false}
          placeholder="Write your own injection attempt..."
          className="focus-ring mt-2 w-full resize-y rounded-xl border border-slate-800 bg-[#060b14] px-3.5 py-3 font-mono text-xs leading-relaxed text-slate-200 placeholder:text-slate-600 hover:border-slate-700"
        />

        <button
          type="submit"
          disabled={!canRun}
          className="focus-ring mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/15 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400 disabled:shadow-none"
        >
          {isRunning ? (
            <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
          ) : (
            <Play size={15} fill="currentColor" aria-hidden="true" />
          )}
          {isRunning ? 'Running both agents…' : 'Run comparison'}
        </button>

        <p className="mt-2.5 text-center text-[11px] text-slate-500">
          Uses <code className="font-mono text-slate-400">POST /api/test-prompt</code> · Ctrl/⌘ +
          Enter
        </p>
        </form>
      </div>
    </section>
  );
}
