

import { useState, useEffect } from 'react';
import { checkHealth } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { Settings as SettingsIcon, RefreshCw, CheckCircle, XCircle, Info } from 'lucide-react';

function StatusRow({ label, status, detail }) {
  const ok = status === true || status === 'ok' || status === 'configured';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.6rem 0', borderBottom: '1px solid var(--border)' }}>
      {ok
        ? <CheckCircle size={16} style={{ color: 'var(--success)', flexShrink: 0 }} />
        : <XCircle size={16} style={{ color: 'var(--error)', flexShrink: 0 }} />
      }
      <span style={{ flex: 1, fontSize: '0.9rem' }}>{label}</span>
      <span style={{ fontSize: '0.8rem', color: ok ? 'var(--success)' : 'var(--error)' }}>
        {typeof status === 'boolean' ? (status ? 'OK' : 'Error') : status}
      </span>
      {detail && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{detail}</span>}
    </div>
  );
}

export default function Settings() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try { setHealth(await checkHealth()); }
    catch (e) { setHealth({ status: 'error', error: e.message }); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  return (
    <>
      <div className="page-header">
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <SettingsIcon size={22} style={{ color: 'var(--accent)' }} />
          Settings
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          System status and configuration
        </p>
      </div>

      <div className="page-body" style={{ maxWidth: 700 }}>
       
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3>System Health</h3>
            <button onClick={load} className="btn btn-secondary btn-sm" disabled={loading}>
              {loading ? <LoadingSpinner size={14} /> : <RefreshCw size={14} />}
              Refresh
            </button>
          </div>
          {loading ? <LoadingSpinner text="Checking…" /> : health ? (
            <>
              <StatusRow label="Overall Status" status={health.status === 'ok'} />
              <StatusRow label="Ollama (BGE-M3 Embeddings)" status={health.ollama} />
              <StatusRow label="Gemini API Key" status={health.gemini} />
              <StatusRow label="Embedding Database" status={health.embeddings_loaded} detail={`${health.total_chunks?.toLocaleString()} chunks`} />
              <StatusRow label="AI Model" status={true} detail={health.model} />
            </>
          ) : null}
        </div>

        
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Configuration</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {[
              ['Backend API', 'http://localhost:8000'],
              ['API Docs (Swagger)', 'http://localhost:8000/docs'],
              ['Frontend', 'http://localhost:5173'],
              ['Embedding Model', 'BGE-M3 (1024-dim) via Ollama'],
              ['LLM Model', health?.model || 'gemini-2.5-flash'],
              ['Database', 'SQLite (backend/learning.db)'],
              ['Course', 'Sigma Web Dev (20 videos, HTML & CSS)'],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', padding: '0.4rem 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--text-secondary)' }}>{k}</span>
                <span style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--accent-light)' }}>{v}</span>
              </div>
            ))}
          </div>
        </div>

      
        <div className="card">
          <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Info size={16} style={{ color: 'var(--accent)' }} /> Troubleshooting
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            <div>
              <strong style={{ color: 'var(--text-primary)' }}>Ollama is offline:</strong>
              <p>Run <code>ollama serve</code> in a terminal, then run <code>ollama pull bge-m3</code> if the model is not downloaded.</p>
            </div>
            <div>
              <strong style={{ color: 'var(--text-primary)' }}>Gemini API key missing:</strong>
              <p>Add <code>GEMINI_API_KEY=your_key</code> to <code>D:\Data_Science_Project_CWH\.env</code>.</p>
            </div>
            <div>
              <strong style={{ color: 'var(--text-primary)' }}>Backend not responding:</strong>
              <p>Start it with: <code>cd backend &amp;&amp; python -m uvicorn main:app --port 8000</code></p>
            </div>
            <div>
              <strong style={{ color: 'var(--text-primary)' }}>Slow quiz/notes generation:</strong>
              <p>Gemini API calls can take 10–30 seconds. This is normal. Notes are cached after first generation.</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

