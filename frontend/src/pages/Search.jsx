

import { useState } from 'react';
import { semanticSearch } from '../services/api';
import SourceCard from '../components/SourceCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import { Search as SearchIcon, Filter, Zap } from 'lucide-react';

export default function Search() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [topK, setTopK] = useState(10);
  const [threshold, setThreshold] = useState(0.3);
  const [videoFilter, setVideoFilter] = useState('');
  const [elapsed, setElapsed] = useState(null);

  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await semanticSearch(query, topK, threshold, videoFilter || null);
      setResults(data);
      setElapsed(data.retrieval_time_ms);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <SearchIcon size={22} style={{ color: 'var(--accent)' }} />
          Semantic Search
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          BGE-M3 vector search over 7225 transcript chunks
        </p>
      </div>

      <div className="page-body">
       
        <form onSubmit={handleSearch}>
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
            <input
              type="text"
              className="form-input"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search course content… e.g. 'CSS flexbox', 'HTML forms', 'box model'"
              autoFocus
            />
            <button type="submit" disabled={!query.trim() || loading} className="btn btn-primary" style={{ flexShrink: 0 }}>
              {loading ? <LoadingSpinner size={16} /> : <SearchIcon size={16} />}
              Search
            </button>
          </div>

          
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <Filter size={14} style={{ color: 'var(--text-muted)' }} />
            <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem' }}>
              <label className="form-label" style={{ whiteSpace: 'nowrap' }}>Top K:</label>
              <select className="form-select" value={topK} onChange={e => setTopK(Number(e.target.value))} style={{ width: 70 }}>
                {[5, 10, 15, 20].map(k => <option key={k} value={k}>{k}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem' }}>
              <label className="form-label" style={{ whiteSpace: 'nowrap' }}>Min similarity:</label>
              <select className="form-select" value={threshold} onChange={e => setThreshold(Number(e.target.value))} style={{ width: 80 }}>
                {[0.1, 0.2, 0.3, 0.4, 0.5].map(t => <option key={t} value={t}>{(t * 100).toFixed(0)}%</option>)}
              </select>
            </div>
            <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem' }}>
              <label className="form-label" style={{ whiteSpace: 'nowrap' }}>Video:</label>
              <select className="form-select" value={videoFilter} onChange={e => setVideoFilter(e.target.value)} style={{ width: 90 }}>
                <option value="">All</option>
                {Array.from({ length: 20 }, (_, i) => i + 1).map(n => (
                  <option key={n} value={String(n)}>#{n}</option>
                ))}
              </select>
            </div>
          </div>
        </form>

       
        {error && <ErrorBanner message={error} onRetry={handleSearch} />}

        {results && (
          <div style={{ marginTop: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                <strong style={{ color: 'var(--text-primary)' }}>{results.total_results}</strong> results
                {elapsed && <span style={{ color: 'var(--text-muted)', marginLeft: '0.5rem' }}>({elapsed.toFixed(0)}ms)</span>}
              </span>
              {results.total_results === 0 && (
                <span className="badge badge-warning">No matches above {(threshold * 100).toFixed(0)}% threshold</span>
              )}
            </div>

            {results.results.length === 0 ? (
              <div className="empty-state">
                <Zap size={40} />
                <h3>No results found</h3>
                <p>Try a different query or lower the similarity threshold.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {results.results.map((r, i) => (
                  <SourceCard key={r.chunk_id} source={r} index={i} />
                ))}
              </div>
            )}
          </div>
        )}

        {!results && !loading && !error && (
          <div className="empty-state" style={{ marginTop: '3rem' }}>
            <SearchIcon size={40} />
            <h3>Start searching</h3>
            <p>Enter any web development topic to find relevant course segments</p>
          </div>
        )}
      </div>
    </>
  );
}

