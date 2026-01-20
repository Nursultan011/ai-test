import type { StreamStatus } from '../types/stream';
import './StatusBadge.css';

interface StatusBadgeProps {
  status: StreamStatus;
  error?: string | null;
}

const STATUS_CONFIG: Record<StreamStatus, { label: string; className: string }> = {
  idle: { label: 'Idle', className: 'status-idle' },
  streaming: { label: 'Streaming', className: 'status-streaming' },
  done: { label: 'Done', className: 'status-done' },
  error: { label: 'Error', className: 'status-error' },
};

export function StatusBadge({ status, error }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];

  return (
    <div className={`status-badge ${config.className}`}>
      <span className="status-dot" />
      <span className="status-label">{config.label}</span>
      {status === 'error' && error && (
        <span className="status-error-message" title={error}>
          : {error}
        </span>
      )}
    </div>
  );
}
