

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getDashboard } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import {
  BookOpen, MessageCircle, HelpCircle, FileText,
  TrendingUp, Clock, Zap, Award
} from 'lucide-react';

function StatCard({ icon: Icon, label, value, color, to }) {
  const content = (
    <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', cursor: to ? 'pointer' : 'default' }}>
      <div style={{
        width: 48, height: 48,
        borderRadius: 'var(--radius-md)',
        background: `${color}20`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}>
        <Icon size={22} style={{ color }} />
      </div>
      <div>
        <div style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{label}</div>
      </div>
    </div>
  );
  return to ? <Link to={to} style={{ textDecoration: 'none' }}>{content}</Link> : content;
}

const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#3b82f6', '#ec4899', '#14b8a6'];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getDashboard();
      setStats(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) return (
    <div className="page-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <LoadingSpinner size={32} text="Loading dashboard…" />
    </div>
  );

  if (error) return (
    <div className="page-body">
      <ErrorBanner message={error} onRetry={load} />
    </div>
  );

  const diffChartData = Object.entries(stats.quiz_scores_by_difficulty || {}).map(([d, s]) => ({
    difficulty: d, score: s,
  }));

  const activityChartData = (stats.activity_by_video || []).slice(0, 8).map(v => ({
    name: `#${v.video_number}`,
    events: v.event_count,
    title: v.title,
  }));

  return (
    <>
      <div className="page-header">
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <TrendingUp size={24} style={{ color: 'var(--accent)' }} />
          Dashboard
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
          Sigma Web Development Course — {stats.total_duration_formatted} of learning content
        </p>
      </div>

      <div className="page-body">
 
        <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
          <StatCard icon={BookOpen} label="Total Lectures" value={stats.total_lectures} color="#6366f1" to="/courses" />
          <StatCard icon={Zap} label="Total Chunks" value={stats.total_chunks.toLocaleString()} color="#3b82f6" />
          <StatCard icon={MessageCircle} label="Questions Asked" value={stats.questions_asked} color="#22c55e" to="/chat" />
          <StatCard icon={HelpCircle} label="Quizzes Taken" value={stats.quizzes_attempted} color="#f59e0b" to="/quiz" />
          <StatCard icon={Award} label="Avg Quiz Score" value={`${stats.average_quiz_score}%`} color="#ec4899" />
          <StatCard icon={FileText} label="Notes Generated" value={stats.notes_generated} color="#14b8a6" to="/notes" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1rem' }}>
   
          {diffChartData.length > 0 && (
            <div className="card">
              <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Award size={18} style={{ color: 'var(--accent)' }} /> Quiz Scores by Difficulty
              </h3>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={diffChartData}>
                  <XAxis dataKey="difficulty" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8 }}
                    labelStyle={{ color: 'var(--text-primary)' }}
                    formatter={(v) => [`${v}%`, 'Avg Score']}
                  />
                  <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                    {diffChartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

    
          {activityChartData.length > 0 && (
            <div className="card">
              <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <TrendingUp size={18} style={{ color: 'var(--accent)' }} /> Activity by Video
              </h3>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={activityChartData} layout="vertical">
                  <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                  <YAxis dataKey="name" type="category" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} width={30} />
                  <Tooltip
                    contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8 }}
                    labelStyle={{ color: 'var(--text-primary)' }}
                    formatter={(v) => [v, 'Events']}
                    labelFormatter={(label, payload) => payload?.[0]?.payload?.title || label}
                  />
                  <Bar dataKey="events" fill="#6366f1" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

  
          <div className="card">
            <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MessageCircle size={18} style={{ color: 'var(--accent)' }} /> Recent Topics
            </h3>
            {stats.recent_topics.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                No activity yet. Start chatting or searching!
              </p>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {stats.recent_topics.map((topic, i) => (
                  <span key={i} className="badge badge-accent" style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {topic}
                  </span>
                ))}
              </div>
            )}
          </div>

  
          <div className="card">
            <h3 style={{ marginBottom: '1rem' }}>Quick Actions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <Link to="/chat" className="btn btn-primary"><MessageCircle size={16} /> Ask a question</Link>
              <Link to="/quiz" className="btn btn-secondary"><HelpCircle size={16} /> Take a quiz</Link>
              <Link to="/notes" className="btn btn-secondary"><FileText size={16} /> Generate notes</Link>
              <Link to="/search" className="btn btn-secondary"><Zap size={16} /> Semantic search</Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

