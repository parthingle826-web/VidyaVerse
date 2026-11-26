

import { useState, useRef, useEffect, useCallback } from 'react';
import { sendMessage } from '../services/api';
import SourceCard from '../components/SourceCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Send, Trash2, Copy, Check, MessageCircle, ChevronDown } from 'lucide-react';

function TypingDots() {
  return (
    <span style={{ display: 'inline-flex', gap: 3, alignItems: 'center' }}>
      {[0, 1, 2].map(i => (
        <span key={i} style={{
          width: 6, height: 6, borderRadius: '50%',
          background: 'var(--accent)',
          animation: 'blink 1.4s infinite',
          animationDelay: `${i * 0.2}s`,
          display: 'inline-block',
        }} />
      ))}
      <style>{`@keyframes blink { 0%, 80%, 100% { opacity: 0; } 40% { opacity: 1; } }`}</style>
    </span>
  );
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={copy} className="btn btn-ghost btn-sm btn-icon" title="Copy answer">
      {copied ? <Check size={14} style={{ color: 'var(--success)' }} /> : <Copy size={14} />}
    </button>
  );
}

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [convId, setConvId] = useState(null);
  const [suggestedQ, setSuggestedQ] = useState([]);
  const [expandedSources, setExpandedSources] = useState({});
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = useCallback(async (question) => {
    const q = (question || input).trim();
    if (!q || loading) return;
    setInput('');
    setLoading(true);

    const userMsg = { id: Date.now(), role: 'user', content: q };
    setMessages(prev => [...prev, userMsg]);
    setSuggestedQ([]);

    try {
      const data = await sendMessage(q, convId);
      setConvId(data.conversation_id);
      setSuggestedQ(data.suggested_questions || []);
      const asstMsg = {
        id: data.message_id,
        role: 'assistant',
        content: data.answer,
        sources: data.sources || [],
      };
      setMessages(prev => [...prev, asstMsg]);
    } catch (e) {
      setMessages(prev => [...prev, {
        id: Date.now(),
        role: 'error',
        content: `Error: ${e.message}`,
      }]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [input, convId, loading]);

  const clearChat = () => {
    setMessages([]);
    setConvId(null);
    setSuggestedQ([]);
    inputRef.current?.focus();
  };

  const toggleSources = (msgId) => {
    setExpandedSources(prev => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
    
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MessageCircle size={22} style={{ color: 'var(--accent)' }} />
            AI Course Chat
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
            Ask anything about the Sigma Web Dev Course
          </p>
        </div>
        {messages.length > 0 && (
          <button onClick={clearChat} className="btn btn-ghost btn-sm">
            <Trash2 size={14} /> Clear
          </button>
        )}
      </div>

     
      <div style={{ flex: 1, overflowY: 'auto', padding: '1rem 2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      
        {messages.length === 0 && !loading && (
          <div style={{ textAlign: 'center', marginTop: '4rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎓</div>
            <h2 style={{ marginBottom: '0.5rem' }}>Ask anything about the course</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.875rem' }}>
              Powered by BGE-M3 embeddings + Gemini 2.5 Flash
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center' }}>
              {[
                'What is the CSS box model?',
                'How do I create a form in HTML?',
                'What are semantic tags?',
                'How do CSS selectors work?',
              ].map(q => (
                <button
                  key={q}
                  onClick={() => handleSend(q)}
                  className="btn btn-secondary"
                  style={{ fontSize: '0.8rem' }}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

       
        {messages.map(msg => (
          <div key={msg.id} style={{
            display: 'flex',
            flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
            gap: '0.75rem',
            alignItems: 'flex-start',
          }}>
     
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: msg.role === 'user' ? 'var(--accent)' : msg.role === 'error' ? 'var(--error)' : 'var(--bg-card)',
              border: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.875rem', flexShrink: 0,
            }}>
              {msg.role === 'user' ? '👤' : msg.role === 'error' ? '⚠️' : '🤖'}
            </div>

    
            <div style={{
              maxWidth: '75%',
              background: msg.role === 'user'
                ? 'var(--accent)'
                : msg.role === 'error'
                ? 'rgba(239,68,68,0.1)'
                : 'var(--bg-card)',
              border: msg.role === 'user' ? 'none' : '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
              padding: '0.75rem 1rem',
            }}>
           
              {msg.role === 'assistant' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                    <div className="markdown-content" style={{ flex: 1, fontSize: '0.9rem' }}>
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                    </div>
                    <CopyButton text={msg.content} />
                  </div>

             
                  {msg.sources?.length > 0 && (
                    <div>
                      <button
                        onClick={() => toggleSources(msg.id)}
                        className="btn btn-ghost btn-sm"
                        style={{ color: 'var(--accent-light)', fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}
                      >
                        <ChevronDown size={12} style={{ transform: expandedSources[msg.id] ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                        {msg.sources.length} source{msg.sources.length > 1 ? 's' : ''}
                      </button>

                      {expandedSources[msg.id] && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
                          {msg.sources.map((src, i) => <SourceCard key={i} source={src} index={i} />)}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <p style={{ margin: 0, fontSize: '0.9rem', color: msg.role === 'error' ? '#fca5a5' : 'white', lineHeight: 1.5 }}>
                  {msg.content}
                </p>
              )}
            </div>
          </div>
        ))}

      
        {loading && (
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--bg-card)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🤖</div>
            <div className="card" style={{ padding: '0.75rem 1rem' }}>
              <TypingDots />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

   
      {suggestedQ.length > 0 && !loading && (
        <div style={{ padding: '0 2rem 0.5rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {suggestedQ.map(q => (
            <button key={q} onClick={() => handleSend(q)} className="btn btn-secondary" style={{ fontSize: '0.8rem' }}>
              {q}
            </button>
          ))}
        </div>
      )}

 
      <div style={{
        padding: '1rem 2rem',
        borderTop: '1px solid var(--border)',
        background: 'var(--bg-secondary)',
        display: 'flex',
        gap: '0.75rem',
        alignItems: 'flex-end',
      }}>
        <textarea
          ref={inputRef}
          className="form-textarea"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
          placeholder="Ask anything about HTML, CSS, or the web dev course… (Enter to send, Shift+Enter for newline)"
          rows={1}
          style={{ resize: 'none', minHeight: 44, maxHeight: 120, overflowY: 'auto' }}
          disabled={loading}
        />
        <button
          onClick={() => handleSend()}
          disabled={!input.trim() || loading}
          className="btn btn-primary"
          style={{ padding: '0.65rem', flexShrink: 0 }}
        >
          {loading ? <LoadingSpinner size={16} /> : <Send size={18} />}
        </button>
      </div>
    </div>
  );
}

