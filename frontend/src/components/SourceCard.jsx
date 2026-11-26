
import { ExternalLink, Clock, Video } from 'lucide-react';

function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function SourceCard({ source, index }) {
  const { video_number, video_title, start, end, text, similarity, youtube_link } = source;

  return (
    <div style={{
      background: 'var(--bg-secondary)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-md)',
      padding: '0.75rem',
      fontSize: '0.8rem',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.4rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Video size={12} style={{ color: 'var(--accent-light)', flexShrink: 0 }} />
          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
            #{video_number}: {video_title}
          </span>
        </div>
        <span className="badge badge-accent" style={{ fontSize: '0.7rem' }}>
          {(similarity * 100).toFixed(0)}%
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.4rem', color: 'var(--text-muted)' }}>
        <Clock size={11} />
        <span>{formatTime(start)} – {formatTime(end)}</span>
        {youtube_link ? (
          <a
            href={youtube_link}
            target="_blank"
            rel="noopener noreferrer"
            style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#ff4444', fontWeight: 600 }}
          >
            <ExternalLink size={11} />
            Watch
          </a>
        ) : (
          <span style={{ marginLeft: 'auto', color: 'var(--text-muted)', fontSize: '0.7rem' }}>No link</span>
        )}
      </div>

      <p style={{ color: 'var(--text-secondary)', lineHeight: 1.4, margin: 0 }}>
        {text}
      </p>
    </div>
  );
}

