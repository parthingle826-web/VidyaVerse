
import { useState, useEffect } from 'react';
import { getDashboard } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { BarChart2, RefreshCw } from 'lucide-react';

const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#3b82f6', '#ec4899', '#14b8a6', '#8b5cf6', '#f97316'];

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try { setStats(await getDashboard()); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  if (loading) return (
    <div className="page-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <LoadingSpinner size={32} text="Loading analytics…" />
    </div>
  );

  if (error) return <div className="page-body"><ErrorBanner message={error} onRetry={load} /></div>;

  const diffData = Object.entries(stats.quiz_scores_by_difficulty || {}).map(([d, s]) => ({ difficulty: d, score: s }));
  const activityData = (stats.activity_by_video || []).slice(0, 10).map(v => ({
    name: `#${v.video_number}`,
    events: v.event_count,
    title: v.title,
  }));

  const summaryItems = [
    { label: 'Questions Asked', value: stats.questions_asked, color: '#22c55e' },
    { label: 'Quizzes Attempted', value: stats.quizzes_attempted, color: '#f59e0b' },
    { label: 'Avg Quiz Score', value: `${stats.average_quiz_score}%`, color: '#6366f1' },
    { label: 'Notes Generated', value: stats.notes_generated, color: '#14b8a6' },
  ];

  return (
    <>
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BarChart2 size={22} style={{ color: 'var(--accent)' }} />
            Learning Analytics
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
            Your learning activity and progress
          </p>
        </div>
        <button onClick={load} className="btn btn-secondary btn-sm"><RefreshCw size={14} /> Refresh</button>
      </div>

      <div className="page-body">
       
        <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
          {summaryItems.map(({ label, value, color }) => (
            <div key={label} className="card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', fontWeight: 800, color }}>{value}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>{label}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1rem' }}>
         
          {activityData.length > 0 && (
            <div className="card">
              <h3 style={{ marginBottom: '1rem' }}>Activity by Video</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={activityData} layout="vertical">
                  <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                  <YAxis dataKey="name" type="category" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} width={30} />
                  <Tooltip
                    contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8 }}
                    labelStyle={{ color: 'var(--text-primary)' }}
                    formatter={(v) => [v, 'Events']}
                    labelFormatter={(label, payload) => payload?.[0]?.payload?.title || label}
                  />
                  <Bar dataKey="events" radius={[0, 4, 4, 0]}>
                    {activityData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

       
          {diffData.length > 0 && (
            <div className="card">
              <h3 style={{ marginBottom: '1rem' }}>Quiz Scores by Difficulty</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={diffData}>
                  <XAxis dataKey="difficulty" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8 }}
                    formatter={(v) => [`${v}%`, 'Avg Score']}
                  />
                  <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                    {diffData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

         
          <div className="card">
            <h3 style={{ marginBottom: '1rem' }}>Recent Topics Explored</h3>
            {stats.recent_topics.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No recent activity.</p>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {stats.recent_topics.map((t, i) => (
                  <span key={i} className="badge badge-accent" style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>

         
          <div className="card">
            <h3 style={{ marginBottom: '1rem' }}>Course Overview</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {[
                ['Total Lectures', stats.total_lectures],
                ['Total Transcript Chunks', stats.total_chunks.toLocaleString()],
                ['Total Content Duration', stats.total_duration_formatted],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{k}</span>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      
        {stats.questions_asked === 0 && stats.quizzes_attempted === 0 && (
          <div className="empty-state" style={{ marginTop: '2rem' }}>
            <BarChart2 size={40} />
            <h3>No activity recorded yet</h3>
            <p>Start chatting, searching, or taking quizzes to see your analytics here.</p>
          </div>
        )}
      </div>
    </>
  );
}

