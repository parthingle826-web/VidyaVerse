
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './layouts/Sidebar';
import Dashboard from './pages/Dashboard';
import Chat from './pages/Chat';
import Search from './pages/Search';
import Courses from './pages/Courses';
import Quiz from './pages/Quiz';
import Notes from './pages/Notes';
import Analytics from './pages/Analytics';
import HistoryPage from './pages/History';
import './styles/globals.css';
import './styles/sidebar.css';

export default function App() {
  return (
    <BrowserRouter>
      <div className="page-container">
        <Sidebar />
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
           
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
