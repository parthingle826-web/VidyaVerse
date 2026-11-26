

import { useState, useEffect } from 'react';
import { getConversations, getConversation, deleteConversation } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import SourceCard from '../components/SourceCard';
import { History, Trash2, ChevronLeft, ChevronDown, MessageCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function HistoryPage() {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [expandedSources, setExpandedSources] = useState({});
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    setError(null);
    try { setConversations(await getConversations()); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const selectConv = async (conv) => {
    setSelected(conv);
    setDetailLoading(true);
    try { setDetail(await getConversation(conv.id)); }
    catch (e) { console.error(e); }
    finally { setDetailLoading(false); }
  };

  const handleDelete = async (id, e) => {
    e?.stopPropagation();
    if (!window.confirm('Delete this conversation?')) return;
    try {
      await deleteConversation(id);
      if (selected?.id === id) { setSelected(null); setDetail(null); }
      load();
    } catch (e) { alert(e.message); }
  };

  const toggleSources = (msgId) => {
    setExpandedSources(prev => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  return (
    <>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <History size={22} style={{ color: 'var(--accent)' }} />
            Chat History
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
            {conversations.length} conversation{conversations.length !== 1 ? 's' : ''}
          </p>
        </div>
        {selected && (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button onClick={() => { setSelected(null); setDetail(null); }} className="btn btn-secondary btn-sm">
              <ChevronLeft size={14} /> Back
            </button>
            <button onClick={() => navigate('/chat')} className="btn btn-primary btn-sm">
              <MessageCircle size={14} /> New Chat
            </button>
          </div>
        )}
      </div>

      <div className="page-body" style={{ display: 'grid', gridTemplateColumns: selected ? '300px 1fr' : '1fr', gap: '1.5rem' }}>
      
        <div>
          {loading && <LoadingSpinner text="Loading…" />}
          {error && <ErrorBanner message={error} onRetry={load} />}

          {!loading && conversations.length === 0 && (
            <div className="empty-state">
              <History size={40} />
              <h3>No conversations yet</h3>
              <p>Start chatting with the AI assistant to build history.</p>
              <button onClick={() => navigate('/chat')} className="btn btn-primary" style={{ marginTop: '1rem' }}>
                Start Chat
              </button>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {conversations.map(conv => (
              <div
                key={conv.id}
                className="card"
                onClick={() => selectConv(conv)}
                style={{
                  cursor: 'pointer',
                  borderColor: selected?.id === conv.id ? 'var(--accent)' : undefined,
                  transition: 'all 0.15s',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h4 style={{ fontSize: '0.875rem', marginBottom: '0.3rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {conv.title}
                    </h4>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {conv.message_count} messages · {new Date(conv.updated_at).toLocaleDateString()}
                    </div>
                  </div>
                  <button
                    onClick={(e) => handleDelete(conv.id, e)}
                    className="btn btn-ghost btn-sm btn-icon"
                    style={{ color: 'var(--error)', flexShrink: 0 }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      
        {selected && (
          <div>
            {detailLoading && <LoadingSpinner text="Loading conversation…" />}
            {detail && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {detail.messages.map(msg => (
                  <div key={msg.id} style={{
                    display: 'flex',
                    flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
                    gap: '0.75rem',
                    alignItems: 'flex-start',
                  }}>
                    <div style={{
                      width: 30, height: 30, borderRadius: '50%',
                      background: msg.role === 'user' ? 'var(--accent)' : 'var(--bg-card)',
                      border: '1px solid var(--border)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.8rem', flexShrink: 0,
                    }}>
                      {msg.role === 'user' ? '👤' : '🤖'}
                    </div>
                    <div style={{
                      maxWidth: '75%',
                      background: msg.role === 'user' ? 'var(--accent)' : 'var(--bg-card)',
                      border: msg.role !== 'user' ? '1px solid var(--border)' : 'none',
                      borderRadius: 'var(--radius-lg)',
                      padding: '0.65rem 0.9rem',
                    }}>
                      {msg.role === 'assistant' ? (
                        <div>
                          <div className="markdown-content" style={{ fontSize: '0.875rem' }}>
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                          </div>
                          {msg.sources?.length > 0 && (
                            <div style={{ marginTop: '0.5rem' }}>
                              <button
                                onClick={() => toggleSources(msg.id)}
                                className="btn btn-ghost btn-sm"
                                style={{ color: 'var(--accent-light)', fontSize: '0.75rem', padding: '0.2rem 0.4rem' }}
                              >
                                <ChevronDown size={11} /> {msg.sources.length} source(s)
                              </button>
                              {expandedSources[msg.id] && (
                                <div style={{ marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                  {msg.sources.map((s, i) => <SourceCard key={i} source={s} index={i} />)}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      ) : (
                        <p style={{ margin: 0, fontSize: '0.875rem', color: 'white' }}>{msg.content}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}

