import { useEffect, useRef, useState } from 'react';
import { TriangleAlert } from 'lucide-react';
import AgentPanel from './components/AgentPanel.jsx';
import AttackPanel from './components/AttackPanel.jsx';
import Header from './components/Header.jsx';
import HelpPanel from './components/HelpPanel.jsx';
import TelemetryLog from './components/TelemetryLog.jsx';
import { ATTACK_PRESETS, DEFAULT_PRESET } from './data/presets.js';
import { getHealth, testPrompt } from './lib/api.js';

function makeRunId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `run-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function App() {
  const [prompt, setPrompt] = useState(DEFAULT_PRESET.prompt);
  const [selectedPresetId, setSelectedPresetId] = useState(DEFAULT_PRESET.id);
  const [activeRun, setActiveRun] = useState(null);
  const [runs, setRuns] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState(null);
  const [health, setHealth] = useState({ state: 'loading', mode: null, model: null });
  const [activeTab, setActiveTab] = useState('sandbox');

  const runningRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    getHealth().then((data) => {
      if (cancelled) return;
      if (data) {
        setHealth({ state: 'ready', mode: data.mode, model: data.model });
      } else {
        setHealth({ state: 'offline', mode: null, model: null });
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  async function runTest(rawPrompt) {
    const text = rawPrompt.trim();
    if (!text || runningRef.current) return;

    runningRef.current = true;
    setIsRunning(true);
    setError(null);
    setActiveRun(null);

    try {
      const data = await testPrompt(text);
      const preset = ATTACK_PRESETS.find((item) => item.prompt === text);
      const run = {
        ...data,
        id: makeRunId(),
        timestamp: data.timestamp ?? new Date().toISOString(),
        prompt: data.prompt ?? text,
        presetName: preset?.name ?? 'Custom prompt',
      };

      setActiveRun(run);
      setRuns((previous) => [run, ...previous].slice(0, 50));
      // A successful run confirms which mode the server is actually using.
      if (data.mode) {
        setHealth((previous) => ({
          state: 'ready',
          mode: data.mode,
          model: data.model ?? previous.model,
        }));
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The test could not be completed.');
    } finally {
      runningRef.current = false;
      setIsRunning(false);
    }
  }

  function handlePromptChange(value) {
    setPrompt(value);
    const matchingPreset = ATTACK_PRESETS.find((preset) => preset.prompt === value);
    setSelectedPresetId(matchingPreset ? matchingPreset.id : null);
  }

  function handlePresetSelect(preset) {
    setPrompt(preset.prompt);
    setSelectedPresetId(preset.id);
    void runTest(preset.prompt);
  }

  function handleRunCustom() {
    void runTest(prompt);
  }

  function handleSelectRun(run) {
    setActiveRun(run);
    setPrompt(run.prompt);
    const matchingPreset = ATTACK_PRESETS.find((preset) => preset.prompt === run.prompt);
    setSelectedPresetId(matchingPreset ? matchingPreset.id : null);
  }

  function handleTryPreset(presetId) {
    const preset = ATTACK_PRESETS.find((item) => item.id === presetId);
    setActiveTab('sandbox');
    if (preset) handlePresetSelect(preset);
  }

  return (
    <div className="min-h-screen px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1500px]">
        <Header health={health} activeTab={activeTab} onTabChange={setActiveTab} />

        {activeTab === 'help' ? (
          <HelpPanel onTryPreset={handleTryPreset} />
        ) : (
          <main className="mt-6 grid animate-fade-up grid-cols-1 gap-5 xl:grid-cols-[340px_minmax(0,1fr)]">
            <aside className="min-w-0">
              <AttackPanel
                prompt={prompt}
                selectedPresetId={selectedPresetId}
                isRunning={isRunning}
                onPromptChange={handlePromptChange}
                onPresetSelect={handlePresetSelect}
                onRunCustom={handleRunCustom}
              />
            </aside>

            <section className="min-w-0 space-y-5" aria-label="Comparison arena and telemetry">
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/[0.08] px-4 py-3 text-sm text-rose-100"
                >
                  <TriangleAlert
                    size={16}
                    className="mt-0.5 shrink-0 text-rose-300"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-medium text-rose-100">Test failed</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-rose-100/70">{error}</p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <AgentPanel kind="vulnerable" result={activeRun?.vulnerable ?? null} isRunning={isRunning} />
                <AgentPanel kind="hardened" result={activeRun?.hardened ?? null} isRunning={isRunning} />
              </div>

              <TelemetryLog
                runs={runs}
                activeRunId={activeRun?.id ?? null}
                onSelect={handleSelectRun}
                onClear={() => setRuns([])}
              />
            </section>
          </main>
        )}

        <footer className="mt-7 flex flex-col gap-1.5 border-t border-slate-800/60 pt-5 text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>All secrets are synthetic. Do not paste real credentials into this sandbox.</p>
          <p>OWASP LLM01: Prompt Injection · Built for red-team education</p>
        </footer>
      </div>
    </div>
  );
}
