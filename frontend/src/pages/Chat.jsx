import { useState, useRef, useEffect, useCallback } from 'react';
import { sendMessage } from '../services/api';
import SourceCard from '../components/SourceCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Send, Trash2, Copy, Check, MessageCircle, ChevronDown, AlertCircle } from 'lucide-react';


function TypingDots() {
  return (
    <span style={{ display: 'inline-flex', gap: 4, alignItems: 'center', padding: '0.1rem 0' }}>
      {[0, 1, 2].map(i => (
        <span
          key={i}
          className="typing-dot"
          style={{ animationDelay: `${i * 0.2}s` }}
        />
      ))}
    </span>
  );
}


function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={copy} className="btn btn-ghost btn-sm btn-icon" title="Copy answer" style={{ flexShrink: 0 }}>
      {copied ? <Check size={14} style={{ color: 'var(--success)' }} /> : <Copy size={14} />}
    </button>
  );
}


function friendlyError(msg) {
  if (!msg) return 'Something went wrong. Please try again.';
  if (msg.includes('Network') || msg.includes('fetch') || msg.includes('ECONNREFUSED'))
    return 'Could not reach the server. Make sure the backend is running.';
  if (msg.includes('500')) return 'The server ran into an issue. Try a different question.';
  if (msg.includes('timeout') || msg.includes('Timeout')) return 'The request timed out. Try a shorter question.';
  return 'Something went wrong. Please try again.';
}


const STARTER_QUESTIONS = [
  'What is the CSS box model?',
  'How do I create a form in HTML?',
  'What are semantic tags?',
  'How do CSS selectors work?',
];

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
    setSuggestedQ([]);

    setMessages(prev => [...prev, { id: Date.now(), role: 'user', content: q }]);

    try {
      const data = await sendMessage(q, convId);
      setConvId(data.conversation_id);
      setSuggestedQ(data.suggested_questions || []);
      setMessages(prev => [...prev, {
        id: data.message_id,
        role: 'assistant',
        content: data.answer,
        sources: data.sources || [],
      }]);
    } catch (e) {
      setMessages(prev => [...prev, {
        id: Date.now(),
        role: 'error',
        content: friendlyError(e.message),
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
   
    <div className="chat-layout">

    
      <div className="page-header chat-header">
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MessageCircle size={22} style={{ color: 'var(--accent)' }} />
            AI Course Chat
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.1rem' }}>
            Ask anything about the Sigma Web Dev Course
          </p>
        </div>
        {messages.length > 0 && (
          <button onClick={clearChat} className="btn btn-ghost btn-sm" title="Clear conversation">
            <Trash2 size={14} /> Clear
          </button>
        )}
      </div>

     
      <div className="chat-messages">

        
        {messages.length === 0 && !loading && (
          <div style={{ textAlign: 'center', marginTop: '3rem', padding: '0 1rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>🎓</div>
            <h2 style={{ marginBottom: '0.4rem' }}>Ask anything about the course</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.75rem', fontSize: '0.875rem' }}>
              Your AI tutor is ready. Try one of these questions:
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center' }}>
              {STARTER_QUESTIONS.map(q => (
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
          <div
            key={msg.id}
            className={`chat-message chat-message--${msg.role}`}
          >
           
            <div className="chat-avatar" aria-hidden="true">
              {msg.role === 'user' ? '👤' : msg.role === 'error' ? '⚠️' : '🤖'}
            </div>

            <div className={`chat-bubble chat-bubble--${msg.role}`}>
              {msg.role === 'assistant' ? (
                <>
                 
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                    <div className="markdown-content" style={{ flex: 1, fontSize: '0.9rem', minWidth: 0 }}>
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                         
                          table: ({ node, ...props }) => (
                            <div className="table-wrapper">
                              <table {...props} />
                            </div>
                          ),
                        }}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                    <CopyButton text={msg.content} />
                  </div>

                  
                  {msg.sources?.length > 0 && (
                    <div style={{ marginTop: '0.5rem' }}>
                      <button
                        onClick={() => toggleSources(msg.id)}
                        className="btn btn-ghost btn-sm"
                        style={{ color: 'var(--accent-light)', fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}
                      >
                        <ChevronDown
                          size={12}
                          style={{
                            transform: expandedSources[msg.id] ? 'rotate(180deg)' : 'rotate(0)',
                            transition: 'transform 0.2s',
                          }}
                        />
                        {msg.sources.length} source{msg.sources.length > 1 ? 's' : ''}
                      </button>

                      {expandedSources[msg.id] && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
                          {msg.sources.map((src, i) => <SourceCard key={i} source={src} index={i} />)}
                        </div>
                      )}
                    </div>
                  )}
                </>
              ) : msg.role === 'error' ? (
               
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <AlertCircle size={16} style={{ color: '#fca5a5', flexShrink: 0, marginTop: 2 }} />
                  <p style={{ margin: 0, fontSize: '0.9rem', color: '#fca5a5', lineHeight: 1.5 }}>
                    {msg.content}
                  </p>
                </div>
              ) : (
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'white', lineHeight: 1.5, wordBreak: 'break-word' }}>
                  {msg.content}
                </p>
              )}
            </div>
          </div>
        ))}

        
        {loading && (
          <div className="chat-message chat-message--assistant">
            <div className="chat-avatar" aria-hidden="true">🤖</div>
            <div className="chat-bubble chat-bubble--assistant">
              <TypingDots />
            </div>
          </div>
        )}

       
        <div ref={messagesEndRef} />
      </div>

      
      {suggestedQ.length > 0 && !loading && (
        <div className="chat-suggestions">
          {suggestedQ.map(q => (
            <button key={q} onClick={() => handleSend(q)} className="btn btn-secondary" style={{ fontSize: '0.8rem' }}>
              {q}
            </button>
          ))}
        </div>
      )}

     
      <div className="chat-input-bar">
        <textarea
          ref={inputRef}
          className="form-textarea chat-textarea"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder="Ask about HTML, CSS, or the course… (Enter to send)"
          rows={1}
          disabled={loading}
          aria-label="Type your question"
        />
        <button
          onClick={() => handleSend()}
          disabled={!input.trim() || loading}
          className="btn btn-primary chat-send-btn"
          aria-label="Send message"
        >
          {loading ? <LoadingSpinner size={16} /> : <Send size={18} />}
        </button>
      </div>
    </div>
  );
}
