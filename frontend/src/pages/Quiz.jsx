
import { useState } from 'react';
import { generateQuiz, submitQuiz } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import ReactMarkdown from 'react-markdown';
import { HelpCircle, CheckCircle, XCircle, Award, RefreshCw } from 'lucide-react';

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

function QuizConfig({ onGenerate }) {
  const [videoNumber, setVideoNumber] = useState('14');
  const [numQ, setNumQ] = useState(5);
  const [difficulty, setDifficulty] = useState('Medium');
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const generate = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await generateQuiz(videoNumber, numQ, difficulty, topic || null);
      onGenerate(data);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="card" style={{ maxWidth: 500 }}>
      <h3 style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <HelpCircle size={18} style={{ color: 'var(--accent)' }} /> Configure Quiz
      </h3>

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
          <label className="form-label">Topic (optional)</label>
          <input
            type="text"
            className="form-input"
            value={topic}
            onChange={e => setTopic(e.target.value)}
            placeholder="e.g. 'CSS selectors', 'HTML forms'"
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div className="form-group">
            <label className="form-label">Questions</label>
            <select className="form-select" value={numQ} onChange={e => setNumQ(Number(e.target.value))}>
              {[3, 5, 8, 10, 15].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Difficulty</label>
            <select className="form-select" value={difficulty} onChange={e => setDifficulty(e.target.value)}>
              <option>Easy</option>
              <option>Medium</option>
              <option>Hard</option>
            </select>
          </div>
        </div>

        {error && <ErrorBanner message={error} />}

        <button
          onClick={generate}
          disabled={loading}
          className="btn btn-primary"
          style={{ marginTop: '0.25rem' }}
        >
          {loading ? <LoadingSpinner size={16} /> : <HelpCircle size={16} />}
          {loading ? 'Generating quiz…' : 'Generate Quiz'}
        </button>
      </div>
    </div>
  );
}

function QuizTaker({ quiz, onSubmit }) {
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const answered = Object.keys(answers).length;
  const total = quiz.questions.length;

  const submit = async () => {
    if (answered < total) {
      if (!window.confirm(`You've answered ${answered}/${total} questions. Submit anyway?`)) return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        quiz_id: quiz.quiz_id,
        video_number: quiz.video_number,
        video_title: quiz.video_title,
        topic: quiz.topic,
        difficulty: quiz.difficulty,
        questions: quiz.questions,
        answers,
      };
      const result = await submitQuiz(payload);
      onSubmit(result, quiz.questions);
    } catch (e) { setError(e.message); }
    finally { setSubmitting(false); }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div>
          <h3>{quiz.video_number}: {quiz.video_title}</h3>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.3rem' }}>
            <span className="badge badge-accent">{quiz.difficulty}</span>
            {quiz.topic && <span className="badge badge-accent">{quiz.topic}</span>}
          </div>
        </div>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
          {answered}/{total} answered
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '1.5rem' }}>
        {quiz.questions.map((q) => (
          <div key={q.id} className="card">
            <p style={{ fontWeight: 600, marginBottom: '0.75rem', fontSize: '0.95rem' }}>
              {q.id}. {q.question}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {q.options.map((opt) => {
                const letter = opt[0]; 
                const selected = answers[String(q.id)] === letter;
                return (
                  <button
                    key={opt}
                    onClick={() => setAnswers(prev => ({ ...prev, [String(q.id)]: letter }))}
                    style={{
                      textAlign: 'left',
                      padding: '0.6rem 0.9rem',
                      borderRadius: 'var(--radius-md)',
                      border: `1px solid ${selected ? 'var(--accent)' : 'var(--border)'}`,
                      background: selected ? 'var(--accent-glow)' : 'var(--bg-secondary)',
                      color: selected ? 'var(--accent-light)' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      fontSize: '0.875rem',
                      transition: 'all 0.15s',
                    }}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {error && <ErrorBanner message={error} />}

      <button onClick={submit} disabled={submitting} className="btn btn-primary btn-lg">
        {submitting ? <LoadingSpinner size={16} /> : <Award size={18} />}
        Submit Quiz
      </button>
    </div>
  );
}

function QuizResults({ result, questions, onRetry }) {
  const { score, total, percentage, correct_answers, answers } = result;
  const passed = percentage >= 60;

  return (
    <div>
    
      <div className="card" style={{
        textAlign: 'center',
        marginBottom: '1.5rem',
        background: passed ? 'rgba(34,197,94,0.05)' : 'rgba(239,68,68,0.05)',
        borderColor: passed ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)',
      }}>
        <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>
          {passed ? '🎉' : '📚'}
        </div>
        <div style={{ fontSize: '2.5rem', fontWeight: 800, color: passed ? 'var(--success)' : 'var(--error)' }}>
          {percentage}%
        </div>
        <div style={{ color: 'var(--text-secondary)', margin: '0.3rem 0' }}>
          {score} / {total} correct
        </div>
        <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
          {passed ? 'Great job! Keep it up.' : 'Review the explanations and try again!'}
        </div>
      </div>

     
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
        {questions.map(q => {
          const isCorrect = correct_answers[String(q.id)];
          const userAns = answers[String(q.id)];
          return (
            <div key={q.id} className="card" style={{ borderColor: isCorrect ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)' }}>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                {isCorrect
                  ? <CheckCircle size={16} style={{ color: 'var(--success)', flexShrink: 0, marginTop: 2 }} />
                  : <XCircle size={16} style={{ color: 'var(--error)', flexShrink: 0, marginTop: 2 }} />
                }
                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{q.question}</span>
              </div>

              {!isCorrect && (
                <div style={{ fontSize: '0.8rem', marginBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--error)' }}>Your answer: {userAns || '(none)'}</span>
                  {' · '}
                  <span style={{ color: 'var(--success)' }}>Correct: {q.correct_answer}</span>
                </div>
              )}

              <div style={{ background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', padding: '0.6rem 0.75rem', fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
                💡 {q.explanation}
              </div>
            </div>
          );
        })}
      </div>

      <button onClick={onRetry} className="btn btn-primary">
        <RefreshCw size={16} /> Take Another Quiz
      </button>
    </div>
  );
}

export default function Quiz() {
  const [quiz, setQuiz] = useState(null);
  const [result, setResult] = useState(null);
  const [resultQuestions, setResultQuestions] = useState([]);

  const handleGenerate = (data) => { setQuiz(data); setResult(null); };
  const handleSubmit = (res, questions) => { setResult(res); setResultQuestions(questions); };
  const handleRetry = () => { setQuiz(null); setResult(null); };

  return (
    <>
      <div className="page-header">
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <HelpCircle size={22} style={{ color: 'var(--accent)' }} />
          Quiz Generator
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          AI-generated MCQs from actual transcript content
        </p>
      </div>

      <div className="page-body">
        {!quiz && !result && <QuizConfig onGenerate={handleGenerate} />}
        {quiz && !result && <QuizTaker quiz={quiz} onSubmit={handleSubmit} />}
        {result && <QuizResults result={result} questions={resultQuestions} onRetry={handleRetry} />}
      </div>
    </>
  );
}

