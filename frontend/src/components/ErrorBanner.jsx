
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function ErrorBanner({ message, onRetry }) {
  return (
    <div className="error-banner">
      <AlertCircle size={16} style={{ flexShrink: 0 }} />
      <span style={{ flex: 1 }}>{message}</span>
      {onRetry && (
        <button onClick={onRetry} className="btn btn-sm btn-ghost" style={{ color: 'var(--error)', padding: '0.2rem 0.5rem' }}>
          <RefreshCw size={13} />
          Retry
        </button>
      )}
    </div>
  );
}

