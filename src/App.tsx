import './App.css'
import InteractiveDots from './InteractiveDots'
import Gallery from './gallery/Gallery'

const projectPages = {
  'neon-runner': {
    category: 'Game Development · 2024',
    title: 'Neon Runner',
    description: 'Race through a glowing futuristic city, master precise movement and beat your highest score.',
    meta: 'Engine: Unity · Platform: PC',
    preview: 'project-preview-purple',
    overview: 'Neon Runner is a fast arcade experience focused on responsive movement, dramatic lighting and replayable score-chasing gameplay.',
    features: ['Responsive movement system', 'Procedural obstacle runs', 'Online-ready high score flow'],
    role: 'Game Design · Programming · Visual Direction',
  },
  taskflow: {
    category: 'Web Application · 2025',
    title: 'TaskFlow',
    description: 'A streamlined productivity platform designed to help creative teams plan, focus and ship.',
    meta: 'Stack: React · TypeScript',
    preview: 'project-preview-blue',
    overview: 'TaskFlow gives small teams a clear view of priorities, deadlines and progress without adding unnecessary complexity.',
    features: ['Drag-and-drop task boards', 'Team progress dashboard', 'Responsive workspace layout'],
    role: 'UI Design · Frontend Development',
  },
  'studio-os': {
    category: 'Digital Product · 2026',
    title: 'Studio OS',
    description: 'A flexible digital workspace concept bringing projects, notes and creative workflows together.',
    meta: 'Role: Product Design · Development',
    preview: 'project-preview-orange',
    overview: 'Studio OS is a unified workspace concept for independent creators who want their ideas, projects and daily process in one place.',
    features: ['Modular project workspace', 'Quick capture notes', 'Focused dark-mode interface'],
    role: 'Product Strategy · UX · Development',
  },
} as const

function ProjectPage({ project }: { project: keyof typeof projectPages }) {
  const details = projectPages[project]

  return (
    <main className="project-page black-screen">
      <InteractiveDots />
      <div className="project-page-inner">
        <a className="project-back-link" href="/">← Back to home</a>
        <div className="project-showcase">
          <div className="project-showcase-left">
            <div className={`project-page-preview ${details.preview}`} aria-hidden="true" />
            <div className="project-page-content">
              <span>{details.category}</span>
              <h1>{details.title}</h1>
              <p>{details.description}</p>
              <small>{details.meta}</small>
              <a className="project-page-hire-button" href="mailto:isharaashanpro@gmail.com">Hire Me</a>
            </div>
          </div>
          <aside className="project-highlight">
            <span className="project-highlight-label">Project Highlights</span>
            <div>
              <h2>Overview</h2>
              <p>{details.overview}</p>
            </div>
            <div>
              <h2>Key Features</h2>
              <ul>
                {details.features.map((feature) => <li key={feature}>{feature}</li>)}
              </ul>
            </div>
            <div>
              <h2>My Role</h2>
              <p>{details.role}</p>
            </div>
            <a className="project-highlight-button" href="mailto:isharaashanpro@gmail.com">Discuss a similar project →</a>
          </aside>
        </div>
      </div>
    </main>
  )
}

function App() {
  const projectSlug = window.location.pathname.split('/').filter(Boolean)[1]
  if (window.location.pathname.startsWith('/projects/') && projectSlug && projectSlug in projectPages) {
    return <ProjectPage project={projectSlug as keyof typeof projectPages} />
  }

  return (
    <main className="black-screen" id="top" aria-label="Ashan Dev website">
      <InteractiveDots />
      <div className="page-frame">
        <header className="top-bar">
          <div className="site-notice" role="status">
            <strong>Website Under Maintenance</strong>
            <span>Opening Soon</span>
          </div>
          <img className="top-logo" src="/logo.png" alt="Ashan Dev" />
          <nav className="top-nav" aria-label="Main">
            <a className="top-nav-link" href="#gallery">My Gallery</a>
            <a className="top-hire-button" href="#contact">Hire Me</a>
          </nav>
        </header>
        <section className="hero-section" aria-labelledby="hero-title">
          <h1 id="hero-title">Building Games, Software &amp; Digital Experiences.</h1>
          <p>
            I'm Ashan, an independent developer turning creative ideas into interactive games,
            powerful applications and innovative digital products.
          </p>
          <div className="hero-actions">
            <a className="hero-button" href="#projects">Explore My Work</a>
            <a className="hero-button hero-button-secondary" href="#contact">Hire Me</a>
          </div>
          <div className="focus-stats" aria-label="Focus areas and developer statistics">
            <div className="focus-areas">
              <h2>My Focus Areas</h2>
              <ul>
                <li><span aria-hidden="true">⌁</span> Game Design &amp; Development</li>
                <li><span aria-hidden="true">▱</span> Real-time 3D/2D Systems</li>
                <li><span aria-hidden="true">&lt;/&gt;</span> Full-stack Development</li>
                <li><span aria-hidden="true">✣</span> AI &amp; Interactive Experiences</li>
              </ul>
            </div>
            <div className="stats-row">
              <div className="stat-item">
                <strong>100+</strong>
                <span>Projects<br />Completed</span>
              </div>
              <div className="stat-item">
                <strong>5+</strong>
                <span>Years of<br />Experience</span>
              </div>
              <div className="stat-item">
                <strong>100%</strong>
                <span>Project<br />Success</span>
              </div>
              <div className="stat-item stat-available">
                <strong><i aria-hidden="true" />Available</strong>
                <span>For New Projects</span>
              </div>
            </div>
          </div>
          <div className="latest-projects">
            <h2 className="hero-subheadline">Latest Projects</h2>
            <div className="project-grid">
              <a className="project-card" href="/projects/neon-runner">
                <div className="project-preview project-preview-purple" aria-hidden="true" />
                <div className="project-card-content">
                  <span>Game Development</span>
                  <h3>Neon Runner</h3>
                  <p>A fast-paced arcade game built around timing, speed and precision.</p>
                </div>
              </a>
              <a className="project-card" href="/projects/taskflow">
                <div className="project-preview project-preview-blue" aria-hidden="true" />
                <div className="project-card-content">
                  <span>Web Application</span>
                  <h3>TaskFlow</h3>
                  <p>A focused productivity dashboard for organizing work with clarity.</p>
                </div>
              </a>
              <a className="project-card" href="/projects/studio-os">
                <div className="project-preview project-preview-orange" aria-hidden="true" />
                <div className="project-card-content">
                  <span>Digital Product</span>
                  <h3>Studio OS</h3>
                  <p>A flexible workspace concept for creative teams and digital makers.</p>
                </div>
              </a>
            </div>
          </div>
          <Gallery />
          <section className="brands-section" aria-labelledby="brands-title">
            <h2 className="hero-subheadline" id="brands-title">My Other Brands</h2>
            <div className="brands-grid">
              <article className="brand-card">
                <img className="brand-logo" src="/assets/brandlogos/99backstudioslogo.png" alt="99Back Studios logo" />
                <div>
                  <h3>99Back Studios</h3>
                  <p>The international publishing label for releasing games and applications to audiences worldwide.</p>
                </div>
                <span className="brand-location">International · Publishing Brand</span>
              </article>
              <article className="brand-card">
                <img className="brand-logo" src="/assets/brandlogos/gamelblklogo.png" alt="GameLab.lk logo" />
                <div>
                  <h3>GameLab.lk</h3>
                  <p>A local Sri Lankan brand for personal game development, experiments and community-focused projects.</p>
                </div>
                <span className="brand-location">Sri Lanka · Personal Brand</span>
              </article>
            </div>
          </section>
          <section className="contact-section" id="contact" aria-labelledby="contact-title">
            <h2 className="hero-subheadline" id="contact-title">Let&apos;s Work Together</h2>
            <p>Have a project in mind? Get in touch and let&apos;s build something great.</p>
            <div className="contact-grid">
              <a className="contact-card" href="mailto:ashandevofficial@gmail.com">
                <span className="contact-icon" data-icon="@" aria-hidden="true" />
                <span>Email</span>
                <strong>ashandevofficial@gmail.com</strong>
              </a>
              <a className="contact-card" href="mailto:isharaashanpro@gmail.com">
                <span className="contact-icon" data-icon="@" aria-hidden="true" />
                <span>Email</span>
                <strong>isharaashanpro@gmail.com</strong>
              </a>
              <a className="contact-card" href="https://wa.me/94772590277" target="_blank" rel="noreferrer">
                <span className="contact-icon" data-icon="WA" aria-hidden="true" />
                <span>WhatsApp</span>
                <strong>+94 77 259 0277</strong>
              </a>
              <a className="contact-card" href="tel:+94772590277">
                <span className="contact-icon" data-icon="☎" aria-hidden="true" />
                <span>Mobile</span>
                <strong>+94 77 259 0277</strong>
              </a>
              <a className="contact-card" href="https://www.fiverr.com/s/d0NdwRY" target="_blank" rel="noreferrer">
                <span className="contact-icon" data-icon="fi" aria-hidden="true" />
                <span>Fiverr</span>
                <strong>View my Fiverr profile</strong>
              </a>
              <a className="contact-card" href="https://www.fiverr.com/s/Vro4w3l" target="_blank" rel="noreferrer">
                <span className="contact-icon" data-icon="fi" aria-hidden="true" />
                <span>Fiverr Gig</span>
                <strong>Game development services</strong>
              </a>
              <div className="contact-card contact-card-static">
                <span className="contact-icon" data-icon="⌖" aria-hidden="true" />
                <span>Address</span>
                <strong>Kalutara North, Sri Lanka</strong>
              </div>
            </div>
          </section>
        </section>
        <footer className="site-footer">
          Ashan Dev © 2026. All rights reserved.
        </footer>
      </div>
    </main>
  )
}

export default App
