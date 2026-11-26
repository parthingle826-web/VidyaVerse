
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, MessageCircle, BookOpen, Search,
  HelpCircle, FileText, BarChart2, History,
  PlayCircle, Menu, X, GraduationCap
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

export default function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  
  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  return (
    <>
     
      <button
        className="sidebar-toggle btn-icon"
        onClick={() => setMobileOpen(v => !v)}
        aria-label="Toggle navigation menu"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

     
      <div
        className={`sidebar-overlay${mobileOpen ? ' active' : ''}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      <aside className={`sidebar${mobileOpen ? ' mobile-open' : ''}`} aria-label="Main navigation">

        
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <GraduationCap size={18} />
          </div>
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
          <div className="sidebar-course-info">
            <PlayCircle size={13} />
            <span>Sigma Web Dev Course</span>
          </div>
          <div className="sidebar-course-meta">20 lectures · HTML &amp; CSS</div>
        </div>
      </aside>
    </>
  );
}
