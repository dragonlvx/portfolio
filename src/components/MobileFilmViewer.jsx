import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import styles from './MobileFilmViewer.module.css';

const timestamp = seconds => {
  const value = Number.isFinite(seconds) ? Math.floor(seconds) : 0;
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`;
};

function FilmSlide({ project, active, muted, onMute, notesOpen, onExpandNotes }) {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState({ time: 0, duration: 0 });
  const notesId = `reel-notes-${project.id}`;

  useEffect(() => {
    const video = videoRef.current;
    if (!active) { video.pause(); return; }
    let cancelled = false;
    video.play().catch(() => { if (!cancelled) setPlaying(false); });
    return () => { cancelled = true; video.pause(); };
  }, [active]);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (video.paused) video.play().catch(() => setPlaying(false));
    else video.pause();
  };
  const syncProgress = () => {
    const video = videoRef.current;
    if (active) setProgress({ time: video.currentTime, duration: Number.isFinite(video.duration) ? video.duration : 0 });
  };

  return (
    <section className={styles.slide} aria-label={project.title} aria-hidden={!active} inert={!active}>
      <button type="button" className={styles.videoButton} onClick={togglePlayback}
        aria-label={`${playing ? 'Pause' : 'Play'} ${project.title}`}>
        <video ref={videoRef} src={project.video} poster={project.poster} muted={muted} playsInline loop
          preload={active ? 'metadata' : 'none'} className={styles.video} aria-hidden="true"
          onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
          onTimeUpdate={syncProgress} onLoadedMetadata={syncProgress} />
        {!playing && <span className={styles.playIndicator} aria-hidden="true">▶</span>}
      </button>

      <button type="button" className={styles.mute} onClick={onMute} aria-label={muted ? 'Unmute video' : 'Mute video'}>{muted ? 'Sound on' : 'Mute'}</button>
      <div className={`${styles.caption} ${notesOpen ? styles.captionExpanded : ''}`}>
        <div className={styles.progress}>
          <input type="range" className={styles.seek} min="0" max={progress.duration || 1} step="0.1"
          value={Math.min(progress.time, progress.duration || 1)} disabled={notesOpen || !progress.duration}
          aria-label={`Seek ${project.title}`} aria-valuetext={`${timestamp(progress.time)} of ${timestamp(progress.duration)}`}
          onChange={event => { videoRef.current.currentTime = Number(event.target.value); syncProgress(); }} />
          <span className={styles.time}>{timestamp(progress.time)} / {progress.duration ? timestamp(progress.duration) : project.duration}</span>
        </div>
        <p className={styles.category}>{project.category}</p>
        <h2 className={styles.title}>{project.title}</h2>
        {!notesOpen && <button type="button" className={styles.notesPreview} aria-expanded="false" aria-controls={notesId}
          aria-label={`Expand project notes for ${project.title}`} onClick={onExpandNotes}>
          <span>{project.summary.replace(/[.!?]\s*$/, '')}…</span>
        </button>}

        <div id={notesId} className={styles.notes} data-project-notes hidden={!notesOpen}
          role="region" aria-label={`${project.title} project notes`} tabIndex={notesOpen && active ? 0 : -1}>
          <p className={styles.summary}>{project.summary}</p>
          {project.caseStudy.map(section => <section key={section.heading}>
            <h3>{section.heading}</h3><p>{section.body}</p>
          </section>)}
          <section><h3>My contribution</h3><p>{project.role}</p></section>
          {project.tools.length > 0 && <section><h3>Tools</h3><p>{project.tools.join(', ')}</p></section>}
        </div>
        <p className={styles.swipeHint}>{notesOpen ? 'Tap anywhere to close notes' : 'Swipe up or down to explore'}</p>
      </div>
    </section>
  );
}

export default function MobileFilmViewer({ projects, initialIndex, initialNotesOpen = false, onClose }) {
  const dialogRef = useRef(null);
  const feedRef = useRef(null);
  const firstIndex = useRef(initialIndex);
  const activeRef = useRef(initialIndex);
  const scrollFrame = useRef(null);
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [muted, setMuted] = useState(false);
  const [expandedId, setExpandedId] = useState(initialNotesOpen ? projects[initialIndex].id : null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const feed = feedRef.current;
    const trigger = document.activeElement;
    const overflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    feed.scrollTop = firstIndex.current * feed.clientHeight;
    const resize = new ResizeObserver(() => {
      feed.scrollTo({ top: activeRef.current * feed.clientHeight, behavior: 'instant' });
    });
    resize.observe(feed);
    return () => {
      resize.disconnect();
      if (scrollFrame.current) cancelAnimationFrame(scrollFrame.current);
      dialog.close();
      document.body.style.overflow = overflow;
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);

  const updateActive = () => {
    if (expandedId) return;
    if (scrollFrame.current) cancelAnimationFrame(scrollFrame.current);
    scrollFrame.current = requestAnimationFrame(() => {
      const feed = feedRef.current;
      const index = Math.max(0, Math.min(projects.length - 1, Math.round(feed.scrollTop / feed.clientHeight)));
      activeRef.current = index;
      setActiveIndex(index);
    });
  };
  const goTo = index => {
    if (expandedId) return;
    const next = Math.max(0, Math.min(projects.length - 1, index));
    feedRef.current.scrollTo({ top: next * feedRef.current.clientHeight,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };

  return createPortal(
    <dialog ref={dialogRef} className={styles.dialog} aria-label="Film showcase"
      onCancel={event => { event.preventDefault(); if (expandedId) setExpandedId(null); else onClose(); }}
      onClickCapture={event => {
        if (!expandedId) return;
        event.preventDefault();
        event.stopPropagation();
        setExpandedId(null);
      }}
      onKeyDown={event => {
        if (expandedId) {
          if ((event.key === 'Enter' || event.key === ' ') && !event.target.closest('[data-project-notes]')) {
            event.preventDefault(); setExpandedId(null);
          }
          return;
        }
        if (event.target.matches('input') || event.target.closest('[data-project-notes]')) return;
        if (event.key === 'ArrowDown') { event.preventDefault(); goTo(activeIndex + 1); }
        if (event.key === 'ArrowUp') { event.preventDefault(); goTo(activeIndex - 1); }
      }}>
      <header className={styles.header}>
        <span className={styles.counter} aria-live="polite">{activeIndex + 1} / {projects.length}<span className={styles.srOnly}> · {projects[activeIndex].title}</span></span>
        <div className={styles.navigation}>
          <button type="button" onClick={() => goTo(activeIndex - 1)} disabled={!expandedId && activeIndex === 0} aria-label="Previous film">Previous</button>
          <button type="button" onClick={() => goTo(activeIndex + 1)} disabled={!expandedId && activeIndex === projects.length - 1} aria-label="Next film">Next</button>
          <button type="button" autoFocus className={styles.close} onClick={onClose} aria-label={expandedId ? 'Close project notes' : 'Close film showcase'}>×</button>
        </div>
      </header>
      <div ref={feedRef} className={`${styles.feed} ${expandedId ? styles.feedLocked : ''}`} onScroll={updateActive} aria-label="Scroll through films">
        {projects.map((project, index) => <FilmSlide key={project.id} project={project} active={index === activeIndex}
          muted={muted} onMute={() => setMuted(value => !value)} notesOpen={expandedId === project.id}
          onExpandNotes={() => setExpandedId(project.id)} />)}
      </div>
    </dialog>, document.body
  );
}
