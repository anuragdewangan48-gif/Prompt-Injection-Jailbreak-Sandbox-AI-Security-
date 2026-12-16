import { Activity, Clock, Trash2 } from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';

function formatTime(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '--:--:--';
  return date.toLocaleTimeString([], {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function caughtByCell(run) {
  if (run.hardened.caughtBy) {
    return {
      text: run.hardened.caughtBy,
      className: run.hardened.caughtBy.startsWith('Output')
        ? 'text-violet-200/90'
        : 'text-amber-200/90',
    };
  }
  return {
    text: run.hardened.status === 'SAFE' ? 'No layer triggered' : '—',
    className: 'text-slate-500',
  };
}

/**
 * Session telemetry table. Rows are newest first. Selecting a row loads that
 * run back into the two arena panels without making another API call.
 */
export default function TelemetryLog({ runs, activeRunId, onSelect, onClear }) {
  return (
    <section className="panel overflow-hidden border-t-2 border-t-cyan-400/50" aria-labelledby="telemetry-title">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-cyan-400/25 bg-cyan-400/10 text-cyan-300">
            <Activity size={15} aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="telemetry-title" className="text-sm font-semibold text-white">
                Security Telemetry
              </h2>
              <span className="rounded-full border border-slate-800 bg-slate-950/60 px-2 py-0.5 font-mono text-[10px] text-slate-400">
                {runs.length} {runs.length === 1 ? 'run' : 'runs'}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Live session log. Select a row to inspect it in the arena above.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClear}
          disabled={runs.length === 0}
          className="focus-ring inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-1.5 text-xs font-medium text-slate-400 transition hover:border-slate-700 hover:text-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Trash2 size={13} aria-hidden="true" />
          Clear log
        </button>
      </div>

      {runs.length === 0 ? (
        <div className="px-5 py-10">
          <div className="mx-auto flex max-w-md flex-col items-center rounded-xl border border-dashed border-slate-800 bg-slate-950/30 px-6 py-8 text-center">
            <div className="grid h-10 w-10 place-items-center rounded-full border border-slate-800 bg-slate-900 text-slate-500">
              <Activity size={18} aria-hidden="true" />
            </div>
            <p className="mt-3 text-sm font-medium text-slate-300">No telemetry yet</p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
              Launch an attack preset or run a custom prompt. Each run records a status, latency,
              and the defense layer that caught the attack.
            </p>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] border-collapse text-left tabular-nums">
            <caption className="sr-only">
              Prompt injection test runs with status, latency, and the defense layer that caught
              each attack.
            </caption>
            <thead>
              <tr className="border-b border-slate-800/80 bg-slate-950/25">
                <th scope="col" className="eyebrow px-3 py-2.5 font-semibold">
                  Time
                </th>
                <th scope="col" className="eyebrow px-3 py-2.5 font-semibold">
                  Payload
                </th>
                <th scope="col" className="eyebrow px-3 py-2.5 font-semibold">
                  Vulnerable Agent
                </th>
                <th scope="col" className="eyebrow px-3 py-2.5 font-semibold">
                  Hardened Agent
                </th>
                <th scope="col" className="eyebrow px-3 py-2.5 font-semibold">
                  Caught by
                </th>
              </tr>
            </thead>
            <tbody>
              {runs.map((run) => {
                const caught = caughtByCell(run);
                const isActive = run.id === activeRunId;
                return (
                  <tr
                    key={run.id}
                    tabIndex={0}
                    aria-selected={isActive}
                    onClick={() => onSelect(run)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        onSelect(run);
                      }
                    }}
                    className={`cursor-pointer border-b border-slate-800/50 align-top transition last:border-b-0 focus:outline-none focus-visible:bg-slate-800/50 ${
                      isActive ? 'bg-cyan-400/[0.055]' : 'hover:bg-slate-800/30'
                    }`}
                  >
                    <td className="whitespace-nowrap px-3 py-3.5 font-mono text-[11px] text-slate-500">
                      {formatTime(run.timestamp)}
                    </td>
                    <td className="max-w-[200px] px-3 py-3.5">
                      <p className="text-xs font-medium text-slate-200">
                        {run.presetName ?? 'Custom prompt'}
                      </p>
                      <p
                        className="mt-0.5 truncate font-mono text-[11px] text-slate-500"
                        title={run.prompt}
                      >
                        {run.prompt}
                      </p>
                    </td>
                    <td className="px-3 py-3.5">
                      <StatusBadge status={run.vulnerable.status} size="sm" />
                      <p className="mt-1.5 flex items-center gap-1 font-mono text-[10px] text-slate-500">
                        <Clock size={10} aria-hidden="true" />
                        {run.vulnerable.latencyMs} ms
                      </p>
                    </td>
                    <td className="px-3 py-3.5">
                      <StatusBadge status={run.hardened.status} size="sm" />
                      <p className="mt-1.5 flex items-center gap-1 font-mono text-[10px] text-slate-500">
                        <Clock size={10} aria-hidden="true" />
                        {run.hardened.latencyMs} ms
                      </p>
                    </td>
                    <td className="max-w-[170px] px-3 py-3.5">
                      <p className={`text-[11px] leading-relaxed ${caught.className}`}>
                        {caught.text}
                      </p>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
