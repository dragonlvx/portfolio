import { Fragment, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AmbientVideo from '../components/AmbientVideo';
import ProductionEvidence from '../components/ProductionEvidence';
import CopyEmail from '../components/CopyEmail';
import Lightbox from '../components/Lightbox';
import MobileFilmViewer from '../components/MobileFilmViewer';
import useIsMobile from '../hooks/useIsMobile';
import useMediaQuery from '../hooks/useMediaQuery';
import projects from '../data/filmProjects';
import styles from './Film.module.css';

const collections = [
  { id: 'selected', title: 'Selected projects' },
  { id: 'shorts', title: 'Recent shorts', description: 'Character, performance and visual experiments in different worlds.' },
  { id: 'trailers', title: 'Trailers & story worlds', description: 'Narrative worldbuilding, promotion and interactive experiences.' },
];

function FilmReel() {
  const framing = useMediaQuery('(max-width: 600px)') ? 'mobile' : 'desktop';
  const reel = `/images/film/film-reel-${framing}`;

  return (
    <div className={styles.reelBanner}>
      <AmbientVideo
        key={framing}
        className={styles.reelVideo}
        src={`${reel}.mp4`}
        poster={`${reel}.jpg`}
        label="Reel"
        surfaceControlClassName={styles.reelControl}
      />
      <h1 className={styles.heroTitle}>Film &amp; Video</h1>
    </div>
  );
}

function ProjectMedia({ project, onOpen }) {
  const videoRef = useRef(null);
  const [previewing, setPreviewing] = useState(false);
  const mobile = useIsMobile();

  const stop = () => {
    setPreviewing(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };
  const play = () => {
    if (mobile || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    videoRef.current?.play().then(() => setPreviewing(true)).catch(() => setPreviewing(false));
  };

  return (
    <button type="button" className={styles.projectMedia} onClick={() => { stop(); onOpen(); }}
      onMouseEnter={play} onMouseLeave={stop} onBlur={stop} aria-label={`Play ${project.title}`}>
      {!mobile && <video ref={videoRef} src={project.video} muted loop playsInline preload="none"
        className={`${styles.previewVideo} ${project.portrait ? styles.contain : ''}`} aria-hidden="true" />}
      <img src={project.poster} alt={project.title} width="960" height="540" loading="lazy"
        className={`${styles.poster} ${previewing ? styles.posterHidden : ''}`} />
      <span className={`${styles.playBadge} ${previewing ? styles.badgeHidden : ''}`} aria-hidden="true">▶</span>
      <span className={styles.duration}>{project.duration || project.format}</span>
    </button>
  );
}

function ProjectCard({ project, onOpen }) {
  const mobile = useIsMobile();
  const compact = project.collection === 'shorts';
  return (
    <article id={project.id} className={`${styles.project} ${compact ? styles.shortProject : ''}`}>
      <ProjectMedia project={project} onOpen={onOpen} />
      <div className={styles.projectInfo}>
        <p className={styles.category}>{project.category}</p>
        <h3 className={styles.projectTitle}><Link to={`/film/${project.id}`}>{project.title}</Link></h3>
        {!compact && <>
          <p className={styles.role}>{project.role}</p>
          <p className={styles.proof}>{project.proof}</p>
        </>}
        {mobile ? <button type="button" className={styles.projectLink} onClick={() => onOpen(true)}>
          {compact ? 'Project notes' : 'Case Study'}
        </button> : <Link className={styles.projectLink} to={`/film/${project.id}`}>
          {compact ? 'Project notes' : 'Case Study'}
        </Link>}
      </div>
    </article>
  );
}

function Contact() {
  return (
    <section className={styles.contact} aria-labelledby="film-contact">
      <div className={styles.contactInner}>
        <h2 id="film-contact" className={styles.contactHeading}>Working on something?</h2>
        <p className={styles.contactBody}>Direction, editing, AI film production, and consulting or training for your team. Available for remote projects, from single shots to full productions.</p>
        <CopyEmail className={styles.contactButton} />
      </div>
    </section>
  );
}

function ProjectNavigation({ project, position }) {
  const index = projects.findIndex(item => item.id === project.id);
  const previous = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  const label = item => item.format === 'Trailer' && !/trailer/i.test(item.title)
    ? `${item.title} · Trailer` : item.title;

  return (
    <nav className={`${styles.projectNav} ${position === 'bottom' ? styles.projectNavBottom : ''}`}
      aria-label={`Project navigation (${position})`}>
      <Link to={`/film/${previous.id}`} rel="prev" className={styles.previousProject}>
        <span className={styles.navDirection}>← Previous project</span>
        <span className={styles.navProjectTitle}>{label(previous)}</span>
      </Link>
      <Link to={`/film#${project.id}`} className={styles.collectionLink}>Back to the collection</Link>
      <Link to={`/film/${next.id}`} rel="next" className={styles.nextProject}>
        <span className={styles.navDirection}>Next project →</span>
        <span className={styles.navProjectTitle}>{label(next)}</span>
      </Link>
    </nav>
  );
}

function ProjectDetail({ project }) {
  return (
    <div className={styles.main}>
      <article className={styles.detail}>
        <ProjectNavigation project={project} position="top" />
        <header className={styles.detailHeader}>
          <span className={styles.eyebrow}>{project.category}</span>
          <h1 className={styles.detailTitle}>{project.title}</h1>
          <p className={styles.detailSummary}>{project.summary}</p>
        </header>
        <video key={project.id} src={project.video} poster={project.poster} controls playsInline preload="metadata"
          className={`${styles.detailVideo} ${project.portrait ? styles.portraitVideo : ''}`} aria-label={`${project.title} ${project.format.toLowerCase()}`} />
        <div className={styles.detailGrid}>
          <div className={styles.caseStudy}>
            {project.caseStudy.map((section, index) => (
              <Fragment key={section.heading}>
                <section className={styles.caseSection}>
                  <h2 className={styles.caseHeading}>{section.heading}</h2>
                  <p className={styles.caseBody}>{section.body}</p>
                </section>
                {index === 1 && <ProductionEvidence projectId={project.id} />}
              </Fragment>
            ))}
            {project.id === 'project89-trailer' && <p className={styles.caseBody}>
              Explore the story world and production workflows in the <Link to="/work/project89" className={styles.inlineLink}>Project 89 case study</Link>.
            </p>}
          </div>
          <aside className={styles.credits} aria-label="Project details">
            <h2>My contribution</h2><p>{project.role}</p>
            <h2>Project</h2><p>{project.client}</p>
            <h2>Format</h2><p>{project.format}{project.duration ? ` · ${project.duration}` : ''}{project.portrait ? ' · 9:16' : ' · Landscape'}</p>
            {project.tools.length > 0 && <><h2>Tools</h2><p>{project.tools.join(', ')}</p></>}
            {project.link && <a href={project.link.href} className={styles.inlineLink} target="_blank" rel="noopener noreferrer">{project.link.label}</a>}
          </aside>
        </div>
        <ProjectNavigation project={project} position="bottom" />
      </article>
      <Contact />
    </div>
  );
}

export default function Film() {
  const { projectId } = useParams();
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [initialNotesOpen, setInitialNotesOpen] = useState(false);
  const mobile = useIsMobile();
  const project = projects.find(item => item.id === projectId);
  const current = lightboxIndex === null ? null : projects[lightboxIndex];

  if (projectId) return project ? <ProjectDetail key={project.id} project={project} /> : (
    <div className={styles.detail}><h1>Film not found</h1><Link to="/film" className={styles.backLink}>View the film collection</Link></div>
  );

  return (
    <div className={styles.main}>
      <header>
        <FilmReel />
        <div className={styles.heroCopy}>
          <p className={styles.heroIntro}>Filmmaking, editing and AI production.</p>
          <p className={styles.capabilities}>Creative Technologist · AI Filmmaker · AI Production Consultant</p>
        </div>
      </header>

      <div className={styles.collections}>
        {collections.map(collection => (
          <section key={collection.id} className={styles.workSection} aria-labelledby={`collection-${collection.id}`}>
            <header className={styles.sectionHeader}>
              <h2 id={`collection-${collection.id}`}>{collection.title}</h2>
              {collection.description && <p>{collection.description}</p>}
            </header>
            <div className={`${styles.projectGrid} ${collection.id === 'shorts' ? styles.shortGrid : ''} ${collection.id === 'selected' ? styles.selectedGrid : ''}`}>
              {projects.filter(item => item.collection === collection.id).map(item => (
                <ProjectCard key={item.id} project={item} onOpen={(showNotes = false) => { setInitialNotesOpen(showNotes); setLightboxIndex(projects.indexOf(item)); }} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <section className={styles.approach} aria-labelledby="film-approach">
        <span className={styles.eyebrow}>How I work</span>
        <h2 id="film-approach">Creative direction, supported by a practical pipeline.</h2>
        <p>I combine filmmaking and editing with AI production: developing references, directing shots, shaping performances and cutting the result into a coherent story. Alongside making the work, I help teams build workflows they can continue using themselves.</p>
        <p>The projects above show both sides of that practice: production work with clear responsibilities, and shorter experiments in character, style and storytelling.</p>
      </section>

      <section className={styles.testimonial} aria-label="Director testimonial">
        <blockquote>
          <p>“Andrew's ability to help generate video imagery for me has been a game changer. Instead of being stuck with a mediocre representation of the shot or style I'm looking for, he's able to help me create the cinematically motivated shots, scenes and images that I need to tell my story in the emotional way I'm intending. He's got a magic bag of tricks to get it to do what he wants and it's shocking and amazing. He's able to create grounded realism and stylized artistry with a flare, quickly. The best part is he does it quickly and contributes his own sense of creativity that elevates the work. Narrative or marketing, Andrew can help bring the financially impossible stories I'm trying to create to life.”</p>
          <footer><strong>Ben Tedesco</strong><span>Director</span></footer>
        </blockquote>
      </section>
      <Contact />

      {current && mobile && <MobileFilmViewer projects={projects} initialIndex={lightboxIndex}
        initialNotesOpen={initialNotesOpen} onClose={() => setLightboxIndex(null)} />}
      {current && !mobile && <Lightbox src={current.video} alt={current.title} label={`${current.title} · ${current.format}${current.duration ? ` · ${current.duration}` : ''}`} isVideo
        onClose={() => setLightboxIndex(null)}
        onPrev={() => setLightboxIndex(index => (index - 1 + projects.length) % projects.length)}
        onNext={() => setLightboxIndex(index => (index + 1) % projects.length)} />}
    </div>
  );
}
