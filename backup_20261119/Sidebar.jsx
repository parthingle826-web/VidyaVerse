

import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, MessageCircle, BookOpen, Search,
  HelpCircle, FileText, BarChart2, History, Settings,
  PlayCircle, Menu, X
} from 'lucide-react';
import { useState, useEffect } from 'react';
import '../styles/sidebar.css';

const NAV_ITEMS = [
  { group: 'Main', items: [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/chat', label: 'AI Course Chat', icon: MessageCircle },
    { to: '/search', label: 'Semantic Search', icon: Search },
  ]},
  { group: 'Learn', items: [
    { to: '/courses', label: 'Course Explorer', icon: BookOpen },
    { to: '/quiz', label: 'Quiz Generator', icon: HelpCircle },
    { to: '/notes', label: 'Smart Notes', icon: FileText },
  ]},
  { group: 'Track', items: [
    { to: '/analytics', label: 'Learning Analytics', icon: BarChart2 },
    { to: '/history', label: 'Chat History', icon: History },
    
  ]},
];

export default function Sidebar({ health }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();


  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const ollamaOk = health?.ollama === 'ok';
  const geminiOk = health?.gemini === 'configured';

  return (
    <>
    
      <button className="sidebar-toggle btn-icon" onClick={() => setMobileOpen(v => !v)} aria-label="Toggle sidebar">
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

     
      <div
        className={`sidebar-overlay${mobileOpen ? ' active' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      <aside className={`sidebar${mobileOpen ? ' mobile-open' : ''}`}>
       
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🎓</div>
          <div className="sidebar-logo-text">
            <span className="sidebar-logo-title">VidyaVerse</span>
            <span className="sidebar-logo-sub">A Universe of Knowledge</span>
          </div>
        </div>

     
        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ group, items }) => (
            <div key={group}>
              <div className="sidebar-section-title">{group}</div>
              {items.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
                >
                  <Icon size={18} />
                  {label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

   
        <div className="sidebar-footer">
          <div className="sidebar-status">
            <span className={`status-dot${ollamaOk ? '' : ' offline'}`} />
            <span>Ollama {ollamaOk ? 'running' : 'offline'}</span>
          </div>
          <div className="sidebar-status">
            <span className={`status-dot${geminiOk ? '' : ' offline'}`} />
            <span>Gemini {geminiOk ? 'configured' : 'missing key'}</span>
          </div>
          <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <PlayCircle size={12} />
            <span>20 Lectures loaded</span>
          </div>
        </div>
      </aside>
    </>
  );
}

