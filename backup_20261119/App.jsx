

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { checkHealth } from './services/api';
import Sidebar from './layouts/Sidebar';
import Dashboard from './pages/Dashboard';
import Chat from './pages/Chat';
import Search from './pages/Search';
import Courses from './pages/Courses';
import Quiz from './pages/Quiz';
import Notes from './pages/Notes';
import Analytics from './pages/Analytics';
import HistoryPage from './pages/History';
import Settings from './pages/Settings';
import './styles/globals.css';
import './styles/sidebar.css';

export default function App() {
  const [health, setHealth] = useState(null);

 
  useEffect(() => {
    checkHealth()
      .then(h => setHealth(h))
      .catch(() => setHealth({ status: 'error', ollama: 'unknown', gemini: 'unknown' }));
  }, []);

  return (
    <BrowserRouter>
      <div className="page-container">
        <Sidebar health={health} />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/search" element={<Search />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/quiz" element={<Quiz />} />
            <Route path="/notes" element={<Notes />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
