import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import SplitText from './components/reactbits/SplitText/SplitText';
import AnimatedContent from './components/reactbits/AnimatedContent/AnimatedContent';
import ProjectVisual from './components/ProjectVisual';
import 'lenis/dist/lenis.css';
import './App.css';
import './AppLusion.css';

gsap.registerPlugin(ScrollTrigger);
const HeroSculpture = lazy(() => import('./components/HeroSculpture'));

const github = 'https://github.com/nfactor-ez';
const linkedin = 'https://www.linkedin.com/in/sarthak-chaddha-8953b5289/';

const projects = [
  {
    id: 'sentinel', title: 'SentinelMesh', type: 'AI security',
    description: 'An adversarial AI safety prototype that inspects prompts before they reach a model.',
    tech: 'React · FastAPI · ML', url: `${github}/sentinelmesh`
  },
  {
    id: 'minic', title: 'MiniC', type: 'Compiler engineering',
    description: 'A small C style language with LLVM IR, custom optimization, JIT execution, and native output.',
    tech: 'Python · LLVM · C++', url: `${github}/LLVM-Based-Compiler`
  },
  {
    id: 'brief', title: 'BriefReady', type: 'Product thinking',
    description: 'Turns a rough client request into a traceable, editable brief with open questions and deliverables.',
    tech: 'JavaScript · UX · Product', url: `${github}/briefready`
  },
  {
    id: 'neural', title: 'CNN × CUDA', type: 'AI experiments',
    description: 'A PyTorch image classifier and a CUDA-accelerated neural network built to explore learning on GPUs.',
    tech: 'PyTorch · CUDA · cuBLAS', url: `${github}/rugved_taskphase_sarthak/tree/main/final_taskphase`
  }
];

function ProjectTile({ project }) {
  return (
    <article className="studio-project">
      <a href={project.url} target="_blank" rel="noopener noreferrer" aria-label={`View ${project.title} on GitHub`}>
        <div className={`studio-project-art studio-project-${project.id}`}>
          <ProjectVisual id={project.id} />
          <span className="studio-project-open" aria-hidden="true">↗</span>
        </div>
        <div className="studio-project-caption">
          <h3>{project.title}</h3>
          <p>{project.description}</p>
          <small>{project.tech}</small>
        </div>
      </a>
    </article>
  );
}

function App() {
  const [diving, setDiving] = useState(false);
  const journeyRef = useRef(null);
  const sceneRef = useRef(null);
  const storyRef = useRef(null);
  const ribbonRef = useRef(null);
  const lenisRef = useRef(null);
  const diveWorldRef = useRef(null);

  useEffect(() => {
    const onKey = event => { if (event.key === 'Escape') setDiving(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = diving ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [diving]);

  useEffect(() => {
    if (!diving) return undefined;
    const world = diveWorldRef.current;
    world.scrollTop = 0;
    sceneRef.current?.style.setProperty('--dive-scale', '1');
    const timer = window.setTimeout(() => world.scrollTo({ top: world.clientHeight, behavior: 'smooth' }), 1100);
    return () => window.clearTimeout(timer);
  }, [diving]);

  useEffect(() => {
    const lenis = new Lenis({ autoRaf: false, anchors: true, lerp: 0.11, smoothWheel: true, wheelMultiplier: 0.9 });
    lenisRef.current = lenis;
    const tick = time => lenis.raf(time * 1000);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    ScrollTrigger.refresh();
    return () => {
      gsap.ticker.remove(tick);
      lenis.off('scroll', ScrollTrigger.update);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const context = gsap.context(() => {
      gsap.fromTo(sceneRef.current,
        { scale: 1, borderRadius: 26 },
        { scale: 1.085, borderRadius: 8, ease: 'none', scrollTrigger: {
          trigger: journeyRef.current, start: 'top 28%', end: 'bottom bottom', scrub: 1.15, invalidateOnRefresh: true
        }}
      );

      const ribbon = ribbonRef.current;
      const length = ribbon.getTotalLength();
      gsap.set(ribbon, { strokeDasharray: length, strokeDashoffset: length });
      gsap.to(ribbon, { strokeDashoffset: 0, ease: 'none', scrollTrigger: {
        trigger: storyRef.current, start: 'top 80%', end: 'bottom 20%', scrub: 1.1, invalidateOnRefresh: true
      }});

      gsap.utils.toArray('.studio-project').forEach((card, index) => {
        gsap.fromTo(card, { y: 78, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, ease: 'power3.out', delay: index % 2 * .12,
          scrollTrigger: { trigger: card, start: 'top 88%', once: true }
        });
      });
      gsap.utils.toArray('.studio-experience-card, .studio-leadership').forEach((card, index) => {
        gsap.fromTo(card, { y: 90, autoAlpha: 0, rotateX: 5 }, {
          y: 0, autoAlpha: 1, rotateX: 0, duration: 1.25, ease: 'power3.out', delay: index * .08,
          scrollTrigger: { trigger: card, start: 'top 87%', once: true }
        });
      });
      gsap.fromTo('.studio-contact-inner', { y: 80, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.2, ease: 'power3.out',
        scrollTrigger: { trigger: '.studio-contact', start: 'top 75%', once: true }
      });
    });
    return () => context.revert();
  }, []);

  const backToTop = event => {
    event.preventDefault();
    lenisRef.current?.scrollTo(0, { duration: 1.2, force: true });
  };

  const leaveDiveTo = section => {
    setDiving(false);
    window.setTimeout(() => {
      lenisRef.current?.scrollTo(`#${section}`, { offset: -80, duration: 1.5, force: true });
      window.history.replaceState(null, '', `#${section}`);
    }, 100);
  };

  const onDiveScroll = event => {
    const world = event.currentTarget;
    const progress = Math.min(1, world.scrollTop / Math.max(1, world.clientHeight));
    sceneRef.current?.style.setProperty('--dive-scale', (1 + progress * .18).toFixed(3));
  };

  return (
    <div className="studio-site">
      <header className="studio-header">
        <a href="#home" onClick={backToTop} className="studio-brand" aria-label="Sarthak Chaddha, back to top"><span className="studio-brand-symbol" aria-hidden="true"><i /><i /><i /></span></a>
        <nav aria-label="Main navigation">
          <a href="#work">Work</a><a href="#experience">Experience</a><a href="#contact">Contact</a>
        </nav>
        <a href={github} target="_blank" rel="noopener noreferrer" className="studio-header-link">GitHub <span>↗</span></a>
      </header>

      <main>
        <section className="studio-intro" id="home" aria-label="Introduction">
          <div className="studio-intro-copy">
            <h1><SplitText text="Sarthak Chaddha" tag="span" splitType="chars" effect="rise" trigger="load" delay={35} duration={1.1} textAlign="left" /></h1>
            <p>Engineer building intelligent systems<br />and expressive web experiences.</p>
          </div>
          <div className="studio-scene-journey" ref={journeyRef}>
            <div className={`studio-scene${diving ? ' studio-scene-diving' : ''}`} ref={sceneRef}>
              <div className="studio-scene-glow" aria-hidden="true" />
              <Suspense fallback={<div className="hero-sculpture sculpture-fallback" aria-hidden="true" />}><HeroSculpture diving={diving} onDive={() => setDiving(true)} /></Suspense>
              <div className="studio-scene-crosses" aria-hidden="true"><span>+</span><span>+</span><span>+</span><span>+</span></div>
              {!diving && <button className="studio-dive-trigger" type="button" onClick={() => setDiving(true)}><span>Dive in</span><span aria-hidden="true">↘</span></button>}
            </div>
          </div>
        </section>

        {diving && <>
          <div className="studio-dive-ui"><button type="button" onClick={() => setDiving(false)} aria-label="Exit immersive view">Exit <span aria-hidden="true">×</span></button></div>
          <div className="studio-dive-world" ref={diveWorldRef} onScroll={onDiveScroll} data-lenis-prevent role="dialog" aria-modal="true" aria-label="Explore Sarthak's portfolio">
            <div className="studio-dive-phase studio-dive-phase-entry"><div><h2>Ideas take<br /><em>shape.</em></h2></div><button type="button" onClick={() => diveWorldRef.current?.scrollTo({ top: diveWorldRef.current.clientHeight, behavior: 'smooth' })}>Go deeper <span aria-hidden="true">↓</span></button></div>
            <div className="studio-dive-phase studio-dive-phase-map"><div className="studio-dive-intro"><h2>Pick a<br /><em>direction.</em></h2></div>
              <div className="studio-dive-paths">
                <button type="button" onClick={() => leaveDiveTo('work')}><strong>Selected work <span aria-hidden="true">↗</span></strong></button>
                <button type="button" onClick={() => leaveDiveTo('experience')}><strong>Experience <span aria-hidden="true">↗</span></strong></button>
                <button type="button" onClick={() => leaveDiveTo('contact')}><strong>Get in touch <span aria-hidden="true">↗</span></strong></button>
              </div>
            </div>
          </div>
        </>}

        <section className="studio-story" id="about" ref={storyRef}>
          <svg className="studio-ribbon" viewBox="0 0 1440 1450" preserveAspectRatio="none" aria-hidden="true">
            <path ref={ribbonRef} d="M 1430 -90 C 1150 120, 250 30, 165 360 C 80 685, 1120 320, 1255 730 C 1390 1140, 460 920, -80 1410" />
          </svg>
          <div className="studio-story-head">
            <AnimatedContent distance={70} blur={5} duration={1.1}><h2>Curiosity,<br /><em>made tangible.</em></h2></AnimatedContent>
          </div>
          <div className="studio-story-bottom">
            <div className="studio-portrait"><img src="/sarthak-portrait.png" alt="Portrait of Sarthak Chaddha" loading="lazy" decoding="async" /></div>
            <AnimatedContent distance={55} blur={4} duration={1.1} className="studio-story-copy">
              <p>I’m a Computer &amp; Communication Engineering student at MIT Manipal. I move between AI, compilers, product tools, and the web—following ideas until they work in the real world.</p>
              <a href="#work" className="studio-pill">Explore the work <span>↗</span></a>
            </AnimatedContent>
          </div>
        </section>

        <section className="studio-work" id="work">
          <div className="studio-work-heading"><h2>Selected work</h2><p>Four explorations across intelligence, systems, and products.</p></div>
          <div className="studio-project-grid">{projects.map(project => <ProjectTile key={project.id} project={project} />)}</div>
          <a className="studio-more" href={`${github}?tab=repositories`} target="_blank" rel="noopener noreferrer">More on GitHub <span>↗</span></a>
        </section>

        <section className="studio-experience" id="experience" aria-labelledby="experience-title">
          <div className="studio-experience-heading"><h2 id="experience-title">Built in<br /><em>the real world.</em></h2><div className="studio-experience-aside"><p>Internships where ideas became tools people use.</p><a className="studio-pill studio-resume-link" href="/Sarthak-Chaddha-Resume.pdf" target="_blank" rel="noopener noreferrer" aria-label="View Sarthak Chaddha's résumé PDF in a new tab">View résumé <span aria-hidden="true">↗</span></a></div><svg className="studio-experience-stream" viewBox="0 0 800 540" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="experience-flow" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#dce3ff" /><stop offset=".48" stopColor="#8fa3ff" /><stop offset="1" stopColor="#435ef6" /></linearGradient></defs><path d="M 785 -70 C 510 35 340 13 460 145 S 810 235 550 375 S 310 485 715 615" stroke="url(#experience-flow)" strokeWidth="72" fill="none" strokeLinecap="round" /><path d="M 785 -70 C 510 35 340 13 460 145 S 810 235 550 375 S 310 485 715 615" stroke="#fff" strokeOpacity=".45" strokeWidth="8" fill="none" strokeLinecap="round" /></svg></div>
          <div className="studio-experience-list">
            <article className="studio-experience-card">
              <div className="studio-experience-meta"><time>Oct 2026 — Present</time></div>
              <div className="studio-experience-content"><div><h3>Web &amp; Technology<br />Executive Intern</h3><p className="studio-experience-company">EPC Group</p><p className="studio-experience-detail">Building internal tools, CRM workflows, landing pages, and analytics dashboards across React, Node.js, and AWS.</p></div><div className="studio-experience-graphic dashboard-graphic" aria-hidden="true"><div className="dashboard-window"><div className="dashboard-top"><i /><i /><i /></div><div className="dashboard-feature"><span /><span /><span /></div><div className="dashboard-chart"><i /><i /><i /><i /><i /><i /><i /></div><div className="dashboard-footer"><span /><span /><span /></div></div></div></div>
              <div className="studio-experience-stack"><span>React.js</span><span>Node.js</span><span>AWS EC2 / S3</span><span>CRM automation</span></div>
            </article>
            <article className="studio-experience-card">
              <div className="studio-experience-meta"><time>May — Jul 2026</time></div>
              <div className="studio-experience-content"><div><h3>Software Engineer<br />Intern</h3><p className="studio-experience-company">KP Labs Education Pvt. Ltd.</p><p className="studio-experience-detail">Built Go APIs for Docker challenge sessions and live terminal streaming, with JWT authentication and PostgreSQL.</p></div><div className="studio-experience-graphic terminal-graphic" aria-hidden="true"><div className="terminal-window"><div className="terminal-top"><i /><i /><i /></div><div className="terminal-line"><b>›</b><span /><span /></div><div className="terminal-line"><b>›</b><span /><span /></div><div className="terminal-line"><b>›</b><span /><span /></div><div className="terminal-cursor" /></div></div></div>
              <div className="studio-experience-stack"><span>Go</span><span>Docker</span><span>PostgreSQL</span><span>WebSockets</span></div>
            </article>
          </div>
          <article className="studio-leadership">
            <div className="studio-leadership-swirls" aria-hidden="true"><i /><i /><i /></div>
            <div className="studio-leadership-top"><time>2026 — Present</time></div>
            <div className="studio-leadership-body"><div><h3><a href="https://ecellmit.in/" target="_blank" rel="noopener noreferrer">Technical<br />Head.<span aria-hidden="true">↗</span></a></h3><p>E-Cell MIT Manipal</p></div><div className="studio-leadership-detail"><strong>14 people. One technical vision.</strong><p>Leading the technical team, the official website, and the infrastructure behind E-Cell’s digital presence.</p></div></div>
          </article>
        </section>

        <section className="studio-skills" aria-label="What I build">
          <h2>One curiosity.<br /><em>Many tools.</em></h2>
          <div className="studio-skills-list"><span>AI &amp; ML</span><span>Systems &amp; compilers</span><span>Web experiences</span></div>
        </section>

        <section className="studio-contact" id="contact">
          <div className="studio-contact-inner">
            <h2>Let’s make<br /><em>something real.</em></h2>
            <div className="studio-contact-links"><a href="mailto:sarthakchaddha1096@gmail.com" aria-label="Email Sarthak at sarthakchaddha1096@gmail.com">Email <span>↗</span></a><a href="tel:+916306453524">+91 6306453524 <span>↗</span></a><a href={linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <span>↗</span></a><a href={github} target="_blank" rel="noopener noreferrer">GitHub <span>↗</span></a><a href="/Sarthak-Chaddha-Resume.pdf" target="_blank" rel="noopener noreferrer">View résumé <span>↗</span></a></div>
          </div>
        </section>
      </main>
      <footer className="studio-footer"><span>© 2026 Sarthak Chaddha</span><a href="#home" onClick={backToTop}>Back to top ↑</a></footer>
    </div>
  );
}

export default App;
