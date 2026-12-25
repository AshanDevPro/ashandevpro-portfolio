import './App.css'
import InteractiveDots from './InteractiveDots'
import type { SiteContent } from './content/types'
import Gallery from './gallery/Gallery'
import DemoSection from './site/DemoSection'
import LatestProjects from './site/LatestProjects'
import PlayPage from './site/PlayPage'
import ProjectPage from './site/ProjectPage'

function HomePage({ content }: { content: SiteContent }) {
  const { site, projects, categories, demos } = content
  const { notice, hero, focusAreas, stats, availability, brands, contact } = site

  return (
    <main className="black-screen" id="top" aria-label="Ashan Dev website">
      <InteractiveDots />
      <div className="page-frame">
        <header className="top-bar">
          {notice.enabled && (
            <div className="site-notice" role="status">
              <strong>{notice.title}</strong>
              <span>{notice.text}</span>
            </div>
          )}
          <img className="top-logo" src="/logo.png" alt="Ashan Dev" />
          <nav className="top-nav" aria-label="Main">
            <a className="top-nav-link" href="#gallery">My Gallery</a>
            <a className="top-hire-button" href="#contact">Hire Me</a>
          </nav>
        </header>
        <section className="hero-section" aria-labelledby="hero-title">
          <h1 id="hero-title">{hero.title}</h1>
          <p>{hero.text}</p>
          <div className="hero-actions">
            <a className="hero-button" href="#gallery">Explore My Work</a>
            <a className="hero-button hero-button-secondary" href="#contact">Hire Me</a>
          </div>
          <div className="focus-stats" aria-label="Focus areas and developer statistics">
            <div className="focus-areas">
              <h2>My Focus Areas</h2>
              <ul>
                {focusAreas.map((area) => (
                  <li key={area.label}><span aria-hidden="true">{area.icon}</span> {area.label}</li>
                ))}
              </ul>
            </div>
            <div className="stats-row">
              {stats.map((stat) => (
                <div className="stat-item" key={stat.value + stat.label}>
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              ))}
              {availability.enabled && (
                <div className="stat-item stat-available">
                  <strong><i aria-hidden="true" />{availability.title}</strong>
                  <span>{availability.text}</span>
                </div>
              )}
            </div>
          </div>
          <LatestProjects projects={projects.filter((project) => project.latest)} />
          <DemoSection demos={demos} projects={projects} />
          <Gallery projects={projects} categories={categories} demos={demos} />
          {brands.length > 0 && (
            <section className="brands-section" aria-labelledby="brands-title">
              <h2 className="hero-subheadline" id="brands-title">My Other Brands</h2>
              <div className="brands-grid">
                {brands.map((brand) => (
                  <article className="brand-card" key={brand.name}>
                    {brand.logo ? <img className="brand-logo" src={brand.logo} alt={`${brand.name} logo`} /> : <span className="brand-logo" />}
                    <div>
                      <h3>{brand.name}</h3>
                      <p>{brand.description}</p>
                    </div>
                    {brand.location && <span className="brand-location">{brand.location}</span>}
                  </article>
                ))}
              </div>
            </section>
          )}
          <section className="contact-section" id="contact" aria-labelledby="contact-title">
            <h2 className="hero-subheadline" id="contact-title">{contact.title}</h2>
            <p>{contact.text}</p>
            <div className="contact-grid">
              {contact.items.map((item) => {
                const details = (
                  <>
                    <span className="contact-icon" data-icon={item.icon} aria-hidden="true">{item.icon}</span>
                    <span>{item.label}</span>
                    <strong>{item.value}</strong>
                  </>
                )
                const key = item.label + item.value
                if (!item.href) return <div className="contact-card contact-card-static" key={key}>{details}</div>
                const newTab = item.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {}
                return <a className="contact-card" key={key} href={item.href} {...newTab}>{details}</a>
              })}
            </div>
          </section>
        </section>
        <footer className="site-footer">{site.footer}</footer>
      </div>
    </main>
  )
}

function App({ content }: { content: SiteContent }) {
  const [section, id] = window.location.pathname.split('/').filter(Boolean)

  if (section === 'projects') {
    const project = content.projects.find((item) => item.id === id)
    if (project) {
      const demo = content.demos.find((item) => item.projectId === project.id)
      return <ProjectPage project={project} demo={demo} email={content.site.contact.email} />
    }
  }
  if (section === 'play') {
    const demo = content.demos.find((item) => item.id === id)
    if (demo) {
      return <PlayPage demo={demo} project={content.projects.find((item) => item.id === demo.projectId)} />
    }
  }
  return <HomePage content={content} />
}

export default App
