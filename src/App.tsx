import { useState } from 'react'
import './App.css'

const capabilities = [
  { code: '01', title: 'Unity Systems', text: 'Gameplay, AI, controls, UI, optimization, and production-ready builds for mobile, PC, and WebGL.', tags: ['UNITY', 'C#', '2D / 3D'] },
  { code: '02', title: 'Browser Worlds', text: 'Fast, accessible HTML5 and WebGL experiences engineered to run directly in modern browsers.', tags: ['HTML5', 'WEBGL', 'REACT'] },
  { code: '03', title: 'Immersive Reality', text: 'Focused AR and VR prototypes for interactive products, simulation, training, and spatial play.', tags: ['AR', 'VR', 'XR'] },
  { code: '04', title: 'Intelligent Tools', text: 'AI-powered features, workflow automation, interactive utilities, and software built around a real problem.', tags: ['AI', 'TOOLS', 'AUTOMATION'] },
]

const transmissions = [
  ['DISCOVER', 'Map the idea, audience, platform, risks, and success criteria.'],
  ['PROTOTYPE', 'Build the playable core and validate the experience early.'],
  ['ENGINEER', 'Develop polished systems, interfaces, integrations, and content.'],
  ['CALIBRATE', 'Test, optimize, review, and refine across target devices.'],
  ['LAUNCH', 'Prepare reliable builds and support the release sequence.'],
]

const stack = ['UNITY', 'GODOT', 'C#', 'REACT', 'WEBGL', 'HTML5', 'MOBILE', 'AR / VR', 'AI SYSTEMS']

function SignalIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17a11 11 0 0 1 16 0M7.5 13.5a6.5 6.5 0 0 1 9 0M11 10.4a2 2 0 0 1 2 0" /><circle cx="12" cy="19" r="1" /></svg>
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  return (
    <main>
      <div className="space-noise" aria-hidden="true" />
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Ashan Dev home" onClick={closeMenu}>
          <span className="brand-mark">A</span>
          <span><strong>ASHAN</strong>DEV<small>INTERACTIVE LAB</small></span>
        </a>
        <button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="site-nav" onClick={() => setMenuOpen(!menuOpen)}>
          <span /><span /><span /><span className="sr-only">Toggle navigation</span>
        </button>
        <nav id="site-nav" className={menuOpen ? 'nav-open' : ''} aria-label="Main navigation">
          <a href="#mission" onClick={closeMenu}>Mission</a>
          <a href="#capabilities" onClick={closeMenu}>Capabilities</a>
          <a href="#protocol" onClick={closeMenu}>Protocol</a>
          <a className="nav-contact" href="#contact" onClick={closeMenu}>Open channel</a>
        </nav>
        <div className="header-status"><i /> SYSTEM ONLINE</div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="section-label"><span>ORBITAL NODE 07</span><span>COLOMBO / LK</span></div>
          <p className="hero-kicker">Independent game & digital studio</p>
          <h1>WE BUILD<br /><em>NEW WORLDS.</em></h1>
          <p className="hero-intro">Games, interactive systems, and intelligent digital products engineered from first signal to final launch.</p>
          <div className="hero-actions">
            <a className="button primary" href="#capabilities">Explore systems</a>
            <a className="button ghost" href="mailto:isharaashanpro@gmail.com">Start a mission</a>
          </div>
          <div className="hero-meta">
            <span><b>05+</b> years developing</span>
            <span><b>10+</b> projects completed</span>
            <span><b>∞</b> ideas in orbit</span>
          </div>
        </div>

        <div className="orbital-display" aria-label="Decorative orbital interface">
          <div className="orbit orbit-one"><i /></div>
          <div className="orbit orbit-two"><i /></div>
          <div className="orbit orbit-three" />
          <div className="planet"><div className="planet-grid" /><span>AD</span></div>
          <div className="target-line line-a" /><div className="target-line line-b" />
          <div className="display-note note-a"><small>CORE</small><strong>STABLE</strong></div>
          <div className="display-note note-b"><small>VECTOR</small><strong>27.4°</strong></div>
          <div className="display-coordinate">06°55'N<br />79°51'E</div>
        </div>
        <div className="scroll-cue"><span>SCROLL TO TRANSMIT</span><i /></div>
      </section>

      <section className="signal-strip" aria-label="Technology stack"><div>{[...stack, ...stack].map((item, index) => <span key={`${item}-${index}`}><i />{item}</span>)}</div></section>

      <section className="mission section" id="mission">
        <div className="section-index"><span>01</span><i /></div>
        <div className="mission-heading"><p className="eyebrow">MISSION PROFILE</p><h2>From a raw idea to an experience <em>people remember.</em></h2></div>
        <div className="mission-copy">
          <p>Ashan Dev is an independent game development and digital innovation studio led by Ishara Ashan. We partner with creators, startups, and businesses to turn ambitious concepts into functional, enjoyable products.</p>
          <p>Our core is game development. Around it, we build browser experiences, immersive prototypes, AI-powered features, and custom tools—choosing the right technology for the mission, never the other way around.</p>
          <div className="quote-module"><SignalIcon /><blockquote>Build with purpose. Communicate clearly. Support beyond launch.</blockquote></div>
        </div>
      </section>

      <section className="capabilities section" id="capabilities">
        <div className="section-head"><div><p className="eyebrow">CAPABILITY MATRIX</p><h2>Systems designed<br />for <em>play.</em></h2></div><p>Multi-platform development for interactive ideas at every stage—from rapid prototype to reliable release.</p></div>
        <div className="capability-grid">
          {capabilities.map((capability) => <article className="capability-card" key={capability.code}>
            <div className="card-top"><span>{capability.code}</span><i /></div><div className="card-glyph" aria-hidden="true"><span>{capability.code}</span></div>
            <h3>{capability.title}</h3><p>{capability.text}</p><div className="tag-row">{capability.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
          </article>)}
        </div>
      </section>

      <section className="founder section">
        <div className="founder-visual" aria-hidden="true"><div className="scan-frame"><span className="scan-line" /><strong>IA</strong><small>FOUNDER // DEVELOPER</small></div><div className="visual-data"><span>SUBJECT 001</span><span>STATUS: ACTIVE</span></div></div>
        <div className="founder-copy">
          <p className="eyebrow">PILOT PROFILE</p><h2>HELLO, I'M<br /><em>ISHARA ASHAN.</em></h2>
          <p>I’m a Unity game developer and technology builder focused on bringing interactive ideas to life. Since 2021, I’ve expanded from gameplay programming into 2D and 3D production, interfaces, optimization, cross-platform development, Godot, AR/VR, and AI.</p>
          <p>My aim is simple: create a dependable studio where clients can share bold ideas, understand the process, and receive thoughtful support after launch.</p>
          <div className="values"><span>CREATIVITY</span><span>CLARITY</span><span>RELIABILITY</span><span>CURIOSITY</span></div>
        </div>
      </section>

      <section className="protocol section" id="protocol">
        <div className="section-head"><div><p className="eyebrow">LAUNCH PROTOCOL</p><h2>One clear path.<br /><em>Five phases.</em></h2></div><p>Every engagement is adapted to the idea, but the signal stays clear: align early, share progress, test thoroughly, and deliver responsibly.</p></div>
        <div className="protocol-list">{transmissions.map(([title, copy], index) => <article key={title}><div className="protocol-index">{String(index + 1).padStart(2, '0')}</div><h3>{title}</h3><p>{copy}</p><span className="protocol-state">{index === 0 ? 'ENTRY POINT' : 'SEQUENCE'}</span></article>)}</div>
      </section>

      <section className="contact section" id="contact">
        <div className="contact-radar" aria-hidden="true"><i /><i /><i /><span /></div>
        <p className="eyebrow">COMMUNICATION CHANNEL OPEN</p><h2>HAVE AN IDEA<br />IN <em>YOUR ORBIT?</em></h2>
        <p>Tell us what you want to build. We’ll help define the path from concept to something real, playable, and ready to launch.</p>
        <a className="button primary large" href="mailto:isharaashanpro@gmail.com">Transmit project brief</a><div className="contact-code">CHANNEL // ISHARAASHANPRO@GMAIL.COM</div>
      </section>

      <footer>
        <a className="brand footer-brand" href="#top"><span className="brand-mark">A</span><span><strong>ASHAN</strong>DEV<small>INTERACTIVE LAB</small></span></a>
        <p>Game development. Interactive systems. Digital innovation.</p><div><span>© 2026 ASHAN DEV</span><span>SRI LANKA // AVAILABLE WORLDWIDE</span><a href="#top">RETURN TO ORBIT</a></div>
      </footer>
    </main>
  )
}

export default App
