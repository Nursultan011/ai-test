import { useState, useCallback, useMemo } from 'react';
import { useStreamEmulator } from './hooks/useStreamEmulator';
import { parseJsonlFile } from './utils/parseJsonl';
import { extractVegaSpec } from './utils/extractVegaSpec';
import type { StreamEvent } from './types/stream';
import { StreamingOutput } from './components/StreamingOutput';
import { VegaChart } from './components/VegaChart';
import { StatusBadge } from './components/StatusBadge';
import './App.css';

function App() {
  const [events, setEvents] = useState<StreamEvent[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);

  const { state, play, stop, reset } = useStreamEmulator({
    minDelay: Math.floor(50 / playbackSpeed),
    maxDelay: Math.floor(150 / playbackSpeed),
  });

  const vegaResult = useMemo(() => {
    return extractVegaSpec(state.text);
  }, [state.text]);

  const handleFileLoad = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      reset();
      setFileName(file.name);

      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        const parsedEvents = parseJsonlFile(content);
        setEvents(parsedEvents);
      };
      reader.readAsText(file);
    },
    [reset]
  );

  const handlePlay = useCallback(() => {
    if (events.length === 0) return;
    play(events);
  }, [events, play]);

  const handleStop = useCallback(() => {
    stop();
  }, [stop]);

  const isPlaying = state.status === 'streaming';
  const canPlay = events.length > 0 && !isPlaying;

  return (
    <div className="app">
      <header className="app-header">
        <h1>AI Explore</h1>
        <StatusBadge status={state.status} error={state.error} />
      </header>

      <div className="controls">
        <div className="file-input-wrapper">
          <label className="file-input-label">
            <input
              type="file"
              accept=".jsonl"
              onChange={handleFileLoad}
              className="file-input"
            />
            <span className="file-button">Load Dump</span>
            {fileName && <span className="file-name">{fileName}</span>}
          </label>
        </div>

        <div className="playback-controls">
          <button
            className="control-button play-button"
            onClick={handlePlay}
            disabled={!canPlay}
          >
            Play
          </button>
          <button
            className="control-button stop-button"
            onClick={handleStop}
            disabled={!isPlaying}
          >
            Stop
          </button>
          <button
            className="control-button reset-button"
            onClick={reset}
            disabled={state.status === 'idle' && !state.text}
          >
            Reset
          </button>
        </div>

        <div className="speed-control">
          <label htmlFor="speed">Speed: {playbackSpeed}x</label>
          <input
            id="speed"
            type="range"
            min="0.5"
            max="5"
            step="0.5"
            value={playbackSpeed}
            onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
          />
        </div>
      </div>

      <main className="main-content">
        <StreamingOutput text={state.text} highlightJson />
        <VegaChart
          spec={vegaResult.spec}
          isValid={vegaResult.isValid}
          error={vegaResult.error}
        />
      </main>
    </div>
  );
}

export default App;
