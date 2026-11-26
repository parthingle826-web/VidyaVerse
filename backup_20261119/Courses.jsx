
import { useState, useEffect } from 'react';
import { getCourses, getTranscript } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import { BookOpen, Clock, ChevronLeft, ChevronRight, ExternalLink, Search } from 'lucide-react';

function VideoCard({ video, onSelect, selected }) {
  return (
    <div
      className="card"
      onClick={() => onSelect(video)}
      style={{
        cursor: 'pointer',
        borderColor: selected ? 'var(--accent)' : undefined,
        boxShadow: selected ? 'var(--shadow-glow)' : undefined,
        transition: 'all 0.2s',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
        <span className="badge badge-accent">{video.number}</span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
          <Clock size={11} /> {video.duration_formatted}
        </span>
      </div>
      <h4 style={{ marginBottom: '0.4rem', fontSize: '0.9rem' }}>{video.title}</h4>
      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
        {video.chunk_count} transcript segments
      </div>
      {video.youtube_link && (
        <a
          href={video.youtube_link}
          target="_blank"
          rel="noopener noreferrer"
          onClick={e => e.stopPropagation()}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.5rem', fontSize: '0.75rem', color: '#ff4444' }}
        >
          <ExternalLink size={11} /> Watch on YouTube
        </a>
      )}
    </div>
  );
}

export default function Courses() {
  const [courseData, setCourseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQ, setSearchQ] = useState('');
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [transcript, setTranscript] = useState(null);
  const [tPage, setTPage] = useState(1);
  const [tLoading, setTLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getCourses();
      setCourseData(data);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const selectVideo = async (video) => {
    setSelectedVideo(video);
    setTPage(1);
    setTLoading(true);
    try {
      const t = await getTranscript(video.number, 1, 50);
      setTranscript(t);
    } catch (e) { console.error(e); }
    finally { setTLoading(false); }
  };

  const changeTPage = async (p) => {
    if (!selectedVideo) return;
    setTPage(p);
    setTLoading(true);
    try {
      const t = await getTranscript(selectedVideo.number, p, 50);
      setTranscript(t);
    } catch (e) { console.error(e); }
    finally { setTLoading(false); }
  };

  const filteredVideos = courseData?.videos?.filter(v =>
    !searchQ || v.title.toLowerCase().includes(searchQ.toLowerCase()) || v.number.includes(searchQ)
  ) || [];

  return (
    <>
      <div className="page-header">
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <BookOpen size={22} style={{ color: 'var(--accent)' }} />
          Course Explorer
        </h1>
        {courseData && (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
            {courseData.total_videos} lectures · {courseData.total_duration_formatted} · {courseData.total_chunks.toLocaleString()} transcript segments
          </p>
        )}
      </div>

      <div className="page-body" style={{ display: 'grid', gridTemplateColumns: selectedVideo ? '1fr 1.5fr' : '1fr', gap: '1.5rem' }}>
       
        <div>
          <input
            type="text"
            className="form-input"
            placeholder="Search videos…"
            value={searchQ}
            onChange={e => setSearchQ(e.target.value)}
            style={{ marginBottom: '1rem' }}
          />

          {loading && <LoadingSpinner text="Loading course…" />}
          {error && <ErrorBanner message={error} onRetry={load} />}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {filteredVideos.map(v => (
              <VideoCard
                key={v.number}
                video={v}
                onSelect={selectVideo}
                selected={selectedVideo?.number === v.number}
              />
            ))}
          </div>

          {!loading && filteredVideos.length === 0 && (
            <div className="empty-state">
              <Search size={30} />
              <p>No videos match your search.</p>
            </div>
          )}
        </div>

    
        {selectedVideo && (
          <div>
            <div className="card" style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3>{selectedVideo.number}: {selectedVideo.title}</h3>
                <button onClick={() => setSelectedVideo(null)} className="btn btn-ghost btn-sm">✕</button>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                {selectedVideo.duration_formatted} · {selectedVideo.chunk_count} segments
              </div>
            </div>

            {tLoading ? (
              <LoadingSpinner text="Loading transcript…" />
            ) : transcript ? (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
                  {transcript.chunks.map((chunk, i) => {
                    const m = Math.floor(chunk.start / 60), s = Math.floor(chunk.start % 60);
                    const ts = `${m}:${String(s).padStart(2, '0')}`;
                    return (
                      <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
                        <span style={{ minWidth: 48, fontSize: '0.75rem', color: 'var(--accent-light)', fontFamily: 'monospace', paddingTop: '0.1rem' }}>
                          {chunk.youtube_link ? (
                            <a href={chunk.youtube_link} target="_blank" rel="noopener noreferrer" style={{ color: '#ff4444' }}>{ts}</a>
                          ) : ts}
                        </span>
                        <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-secondary)', flex: 1 }}>{chunk.text}</p>
                      </div>
                    );
                  })}
                </div>


                {transcript.total_pages > 1 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', justifyContent: 'center' }}>
                    <button
                      className="btn btn-secondary btn-sm"
                      disabled={tPage <= 1}
                      onClick={() => changeTPage(tPage - 1)}
                    >
                      <ChevronLeft size={14} /> Prev
                    </button>
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                      Page {transcript.page} of {transcript.total_pages}
                    </span>
                    <button
                      className="btn btn-secondary btn-sm"
                      disabled={tPage >= transcript.total_pages}
                      onClick={() => changeTPage(tPage + 1)}
                    >
                      Next <ChevronRight size={14} />
                    </button>
                  </div>
                )}
              </>
            ) : null}
          </div>
        )}
      </div>
    </>
  );
}

