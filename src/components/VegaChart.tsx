import { useEffect, useRef, useState } from 'react';
import embed, { type VisualizationSpec } from 'vega-embed';
import type { VegaSpec } from '../utils/extractVegaSpec';
import './VegaChart.css';

interface VegaChartProps {
  spec: VegaSpec | null;
  isValid: boolean;
  error: string | null;
  onCopySpec?: () => void;
}

const HARDCODED_DATA = [
  { region: 'Almaty', revenue: 120 },
  { region: 'Astana', revenue: 90 },
  { region: 'Shymkent', revenue: 70 },
];

export function VegaChart({ spec, isValid, error, onCopySpec }: VegaChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!containerRef.current || !spec || !isValid) {
      return;
    }

    setRenderError(null);

    // Build complete Vega-Lite spec with data
    const fullSpec = {
      $schema: 'https://vega.github.io/schema/vega-lite/v5.json',
      width: 'container',
      height: 250,
      data: { values: HARDCODED_DATA },
      mark: spec.mark,
      encoding: spec.encoding,
    };

    embed(containerRef.current, fullSpec as VisualizationSpec, {
      actions: false,
      theme: 'latimes',
    })
      .then(() => {
        setRenderError(null);
      })
      .catch((err: Error) => {
        setRenderError(err.message);
      });
  }, [spec, isValid]);

  const handleCopy = async () => {
    if (!spec) return;

    try {
      await navigator.clipboard.writeText(JSON.stringify(spec, null, 2));
      setCopied(true);
      onCopySpec?.();
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="vega-chart">
      <div className="chart-header">
        <h3>Vega Chart Preview</h3>
        {spec && isValid && (
          <button
            className="copy-button"
            onClick={handleCopy}
            title="Copy Vega spec"
          >
            {copied ? 'Copied!' : 'Copy Spec'}
          </button>
        )}
      </div>
      <div className="chart-content">
        {!spec && !error && (
          <div className="chart-placeholder">
            <span>Waiting for Vega spec...</span>
          </div>
        )}
        {error && (
          <div className="chart-error">
            <span className="error-icon">⚠</span>
            <span>{error}</span>
          </div>
        )}
        {renderError && (
          <div className="chart-error">
            <span className="error-icon">⚠</span>
            <span>Render error: {renderError}</span>
          </div>
        )}
        {spec && isValid && !renderError && (
          <div ref={containerRef} className="chart-container" />
        )}
      </div>
    </div>
  );
}
