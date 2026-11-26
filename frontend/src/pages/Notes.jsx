

import { useState, useEffect } from 'react';
import { generateNotes, listNotes, deleteNote } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { FileText, Trash2, RefreshCw, Download, ChevronLeft } from 'lucide-react';

const VIDEO_TITLES = {
  '1': 'Installing VS Code & How Websites Work', '2': 'Your First HTML Website',
  '3': 'Basic Structure of an HTML Website', '4': 'Heading, Paragraphs and Links',
  '5': 'Image, Lists, and Tables in HTML', '6': 'SEO and Core Web Vitals in HTML',
  '7': 'Forms and input tags in HTML', '8': 'Inline & Block Elements in HTML',
  '9': 'Id & Classes in HTML', '10': 'Video, Audio & Media in HTML',
  '11': 'Semantic Tags in HTML', '12': 'Exercise 1 - Pure HTML Media Player',
  '13': 'Entities, Code tag and more on HTML', '14': 'Introduction to CSS',
  '15': 'Inline, Internal & External CSS', '16': 'Exercise 1 - Solution & Shoutouts',
  '17': 'CSS Selectors MasterClass', '18': 'CSS Box Model - Margin, Padding & Borders',
  '19': 'CSS Fonts, Text & Color Properties', '20': 'Exercise 2 - CSS Challenge',
};

export default function Notes() {
  const [videoNumber, setVideoNumber] = useState('14');
  const [mode, setMode] = useState('concise');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [currentNote, setCurrentNote] = useState(null);
  const [savedNotes, setSavedNotes] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [view, setView] = useState('list'); 

  const loadNotes = async () => {
    setLoadingList(true);
    try { setSavedNotes(await listNotes()); }
    catch (e) { console.error(e); }
    finally { setLoadingList(false); }
  };

  useEffect(() => { loadNotes(); }, []);

  const generate = async (forceRegen = false) => {
    setGenerating(true);
    setError(null);
    try {
      const note = await generateNotes(videoNumber, mode, forceRegen);
      setCurrentNote(note);
      setView('view');
      loadNotes();
    } catch (e) { setError(e.message); }
    finally { setGenerating(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this note?')) return;
    try {
      await deleteNote(id);
      if (currentNote?.id === id) { setCurrentNote(null); setView('list'); }
      loadNotes();
    } catch (e) { alert('Delete failed: ' + e.message); }
  };

  const downloadNote = (note) => {
    const blob = new Blob([note.content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `notes-video-${note.video_number}-${note.mode}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={22} style={{ color: 'var(--accent)' }} />
            Smart Notes
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
            AI-generated study notes from lecture transcripts
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {view !== 'list' && (
            <button onClick={() => setView('list')} className="btn btn-secondary btn-sm">
              <ChevronLeft size={14} /> All Notes
            </button>
          )}
          <button onClick={() => setView('generate')} className="btn btn-primary btn-sm">
            <FileText size={14} /> Generate New
          </button>
        </div>
      </div>

      <div className="page-body">
        
        {view === 'generate' && (
          <div className="card" style={{ maxWidth: 480, marginBottom: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Generate Notes</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div className="form-group">
                <label className="form-label">Select Lecture</label>
                <select className="form-select" value={videoNumber} onChange={e => setVideoNumber(e.target.value)}>
                  {Object.entries(VIDEO_TITLES).map(([num, title]) => (
                    <option key={num} value={num}>#{num}: {title}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Note Style</label>
                <select className="form-select" value={mode} onChange={e => setMode(e.target.value)}>
                  <option value="concise">Concise (key points only)</option>
                  <option value="detailed">Detailed (comprehensive)</option>
                </select>
              </div>
              {error && <ErrorBanner message={error} />}
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button onClick={() => generate(false)} disabled={generating} className="btn btn-primary">
                  {generating ? <LoadingSpinner size={16} /> : <FileText size={16} />}
                  {generating ? 'Generating…' : 'Generate Notes'}
                </button>
                <button onClick={() => generate(true)} disabled={generating} className="btn btn-secondary" title="Force regenerate even if cached">
                  <RefreshCw size={14} /> Refresh
                </button>
              </div>
            </div>
          </div>
        )}

       
        {view === 'view' && currentNote && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <h2>Video {currentNote.video_number}: {currentNote.video_title}</h2>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.3rem' }}>
                  <span className="badge badge-accent">{currentNote.mode}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {new Date(currentNote.created_at).toLocaleString()}
                  </span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button onClick={() => downloadNote(currentNote)} className="btn btn-secondary btn-sm">
                  <Download size={14} /> Download
                </button>
                <button onClick={() => handleDelete(currentNote.id)} className="btn btn-danger btn-sm">
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
            <div className="card markdown-content" style={{ lineHeight: 1.7 }}>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{currentNote.content}</ReactMarkdown>
            </div>
          </div>
        )}

       
        {view === 'list' && (
          <>
            {loadingList && <LoadingSpinner text="Loading notes…" />}
            {!loadingList && savedNotes.length === 0 && (
              <div className="empty-state">
                <FileText size={40} />
                <h3>No notes yet</h3>
                <p>Generate your first AI notes for any lecture.</p>
                <button onClick={() => setView('generate')} className="btn btn-primary" style={{ marginTop: '1rem' }}>
                  Generate Notes
                </button>
              </div>
            )}
            <div className="content-grid">
              {savedNotes.map(note => (
                <div key={note.id} className="card" style={{ cursor: 'pointer' }}
                  onClick={() => { setCurrentNote(note); setView('view'); }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span className="badge badge-accent">{note.video_number}</span>
                    <div style={{ display: 'flex', gap: '0.3rem' }}>
                      <span className="badge" style={{ background: 'var(--bg-secondary)', color: 'var(--text-muted)' }}>
                        {note.mode}
                      </span>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(note.id); }}
                        className="btn btn-ghost btn-sm btn-icon"
                        style={{ color: 'var(--error)' }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                  <h4 style={{ fontSize: '0.9rem', marginBottom: '0.3rem' }}>{note.video_title}</h4>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {new Date(note.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}

