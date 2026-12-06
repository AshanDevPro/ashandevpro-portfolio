import './App.css'

function App() {
  return (
    <main className="black-screen" id="top" aria-label="Ashan Dev website">
      <div className="page-frame">
        <header className="top-bar">
          <img className="top-logo" src="/logo.png" alt="Ashan Dev" />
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
          <div className="latest-projects">
            <h2 className="hero-subheadline">Latest Projects</h2>
            <div className="project-grid">
              <article className="project-card">
                <div className="project-preview project-preview-purple" aria-hidden="true" />
                <div className="project-card-content">
                  <span>Game Development</span>
                  <h3>Neon Runner</h3>
                  <p>A fast-paced arcade game built around timing, speed and precision.</p>
                </div>
              </article>
              <article className="project-card">
                <div className="project-preview project-preview-blue" aria-hidden="true" />
                <div className="project-card-content">
                  <span>Web Application</span>
                  <h3>TaskFlow</h3>
                  <p>A focused productivity dashboard for organizing work with clarity.</p>
                </div>
              </article>
              <article className="project-card">
                <div className="project-preview project-preview-orange" aria-hidden="true" />
                <div className="project-card-content">
                  <span>Digital Product</span>
                  <h3>Studio OS</h3>
                  <p>A flexible workspace concept for creative teams and digital makers.</p>
                </div>
              </article>
            </div>
          </div>
        </section>
        <footer className="site-footer">
          Ashan Dev © 2026. All rights reserved.
        </footer>
      </div>
    </main>
  )
}

export default App
