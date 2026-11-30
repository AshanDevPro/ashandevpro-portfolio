import './App.css'

const gameServices = [
  { number: '01', title: 'Unity Development', description: 'Our primary platform for polished 2D and 3D games with clean code, strong performance, and thoughtful user experience.', items: ['Gameplay mechanics, controllers, and AI', 'Menus, HUDs, UI, and complete game flows', 'Optimization, debugging, testing, and networking', 'Publishing preparation and platform integrations'], tags: ['Mobile', 'PC', 'WebGL'] },
  { number: '02', title: 'Godot Development', description: 'New development and improvements for existing Godot projects across 2D and 3D.', items: ['GDScript and C# functionality', 'Custom gameplay systems and mechanics', 'User interfaces and game flows', 'Debugging and technical improvements'], tags: ['2D', '3D', 'GDScript'] },
  { number: '03', title: 'HTML5 & Browser Games', description: 'Interactive experiences users can access directly through modern web browsers.', items: ['Lightweight HTML5 games', 'Unity WebGL experiences', 'Interactive game websites', 'Web platform and system integrations'], tags: ['HTML5', 'WebGL', 'Web'] },
  { number: '04', title: 'AR & VR Experiences', description: 'Immersive applications developed around the requirements of the target platform and hardware.', items: ['Interactive AR prototypes', 'VR gameplay systems', 'Training and simulation experiences', 'Platform-focused technical development'], tags: ['AR', 'VR', 'Simulation'] },
  { number: '05', title: 'Custom Game Systems', description: 'Supporting technology designed to improve functionality, production workflows, and player experience.', items: ['Progression, achievements, and save data', 'Economies, rewards, shops, and inventories', 'Analytics and backend integrations', 'AI behavior, editor tools, and utilities'], tags: ['Systems', 'Backend', 'Tools'] },
  { number: '06', title: 'Monetization & Growth', description: 'Player-conscious monetization and live-game support based on the game, audience, platform, and business goals.', items: ['Rewarded and interstitial advertising', 'In-app purchases and virtual currencies', 'Monetization SDK and shop integration', 'Analytics, engagement tracking, and updates'], tags: ['IAP', 'Ads', 'Analytics'] },
]

const lifecycle = [
  ['Planning & Consultation', 'Align the idea, audience, requirements, budget, and project scope.'],
  ['Prototyping & Development', 'Build a playable core and expand features through clear milestones.'],
  ['Design & Integration', 'Bring assets, animation, audio, UI, and gameplay into one cohesive experience.'],
  ['Testing & Optimization', 'Fix issues, improve performance, and prepare reliable platform builds.'],
  ['Publishing & Launch', 'Support technical builds, SDK integrations, platform requirements, and release.'],
  ['Maintenance & Updates', 'Continue with bug fixes, compatibility updates, optimization, and new features.'],
]

const reasons = [
  ['5+ years', 'Continuous Unity game-development experience since 2021.'],
  ['Transparent', 'Open communication about progress, challenges, milestones, and decisions.'],
  ['Collaborative', 'Frequent reviews and feedback keep the product aligned with your vision.'],
  ['Practical', 'Realistic schedules, clearly defined requirements, and early risk communication.'],
  ['Quality-led', 'Maintainable code, technical stability, smooth performance, and thoughtful UX.'],
  ['Long-term', 'Optional maintenance and development support beyond the initial launch.'],
  ['Flexible', 'Tools, engines, and technologies selected around the project—not the other way around.'],
]

const process = [
  ['Discover', 'Understand the idea, users, platform, goals, and requirements.'],
  ['Plan', 'Define the approach, scope, milestones, and deliverables.'],
  ['Build', 'Develop gameplay, interfaces, software systems, and integrations.'],
  ['Review', 'Share progress, collect feedback, test, and improve.'],
  ['Deliver', 'Finalize the product, prepare builds, and support launch.'],
  ['Support', 'Maintain, optimize, update, and continue development.'],
]

const highlights = [
  ['projects', '10+', 'Projects Completed'],
  ['games', '5+', 'Game Experiences'],
  ['code', '5+', 'Years of Development'],
  ['people', 'Open to', 'Collaborations & Opportunities'],
]

function HighlightIcon({ name }: { name: string }) {
  if (name === 'projects') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 8 4-8 4-8-4 8-4Zm-8 9 8 4 8-4M4 17l8 4 8-4" /></svg>
  if (name === 'games') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8h10a4 4 0 0 1 3.8 5.2l-1.2 3.6a2 2 0 0 1-3.2.9L14.2 16H9.8l-2.2 1.7a2 2 0 0 1-3.2-.9l-1.2-3.6A4 4 0 0 1 7 8Z" /><path d="M8 11v4m-2-2h4m6-1h.01m2 2h.01" /></svg>
  if (name === 'code') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5-6 7 6 7m8-14 6 7-6 7M14 3l-4 18" /></svg>
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>
}

function App() {
  return (
    <main>
      <div className="highlight-bar">
        <p><span>●</span> Website under maintenance</p>
        <a href="#contact">Have a project? Let’s talk <span>↗</span></a>
      </div>
      <nav className="nav" aria-label="Main navigation">
        <a className="logo" href="#top" aria-label="Ashan Dev home">
          <img src="/logoblack.png" alt="Ashan Dev" onError={(event) => { event.currentTarget.src = '/logo.png' }} />
        </a>
        <div className="nav-links">
          <a href="#top">Home</a><a href="#projects">Projects</a><a href="#skills">Skills</a>
          <a className="nav-cta" href="#contact">Contact <span>↗</span></a>
        </div>
      </nav>

      <section className="hero" id="top">
        <div className="hero-glow hero-glow-one" /><div className="hero-glow hero-glow-two" />
        <div className="eyebrow"><span className="status-dot" /> Game development studio · AI solutions · Digital innovation</div>
        <h1>Turning creative ideas into <em>interactive experiences.</em></h1>
        <div className="hero-bottom">
          <div>
            <p>We build engaging games, interactive applications, and intelligent digital solutions—from early concepts to launch and long-term support.</p>
            <p className="hero-trust">With over five years of game development experience, we combine technical expertise, creativity, teamwork, and transparent communication around every client’s goals.</p>
            <div className="hero-actions"><a className="button button-primary" href="#contact">Build with us <span>↗</span></a><a className="button button-secondary" href="#projects">Explore projects</a></div>
          </div>
          <div className="hero-stat"><strong>Games first.</strong><span>Innovation always.</span></div>
        </div>
        <div className="metrics-bar" aria-label="Studio highlights">
          <div className="metrics-title"><span>3</span><strong>Highlights</strong></div>
          {highlights.map(([icon, value, label]) => <div className="metric" key={label}><HighlightIcon name={icon} /><div><strong>{value}</strong><span>{label}</span></div></div>)}
        </div>
        <div className="tech-strip" id="skills" aria-label="Skills and technologies">{['Unity', 'Godot', 'Mobile', 'PC', 'WebGL', 'HTML5', 'AR / VR', 'AI'].map((tech) => <span key={tech}>{tech}</span>)}</div>
      </section>

      <section className="intro section" id="about">
        <div className="section-kicker"><span>01</span> About Ashan Dev</div>
        <div className="intro-grid">
          <h2>More than game development.</h2>
          <div className="body-copy">
            <p>Ashan Dev is a game development-focused digital agency led by Ishara Ashan. We help individuals, creators, startups, and businesses turn ideas into functional digital products.</p>
            <p>Our core expertise is Unity, supported by experience with Godot, browser games, mobile and PC platforms, immersive AR/VR, and AI-powered applications.</p>
            <p>We collaborate across development, design, and problem-solving to deliver complete projects. Testing, optimization, maintenance, monetization planning, updates, and technical support remain important well beyond the final build.</p>
            <blockquote>Build with purpose. Communicate transparently. Support beyond launch.</blockquote>
          </div>
        </div>
      </section>

      <section className="services section" id="projects">
        <div className="section-heading">
          <div><div className="section-kicker light"><span>02</span> What we build</div><h2>Game development services</h2></div>
          <p>Complete technical and creative support for games across platforms.</p>
        </div>
        <div className="service-grid">
          {gameServices.map((service) => <article className="service-card" key={service.number}><span className="service-number">{service.number}</span><h3>{service.title}</h3><p>{service.description}</p><ul className="service-list">{service.items.map((item) => <li key={item}>{item}</li>)}</ul><div className="tags">{service.tags.map((tag) => <span key={tag}>{tag}</span>)}</div></article>)}
        </div>
        <p className="service-note">Monetization and audience growth cannot be guaranteed. Careful implementation, analytics, and continuous improvement help clients make better-informed decisions while protecting the player experience.</p>
      </section>

      <section className="lifecycle section">
        <div className="section-kicker"><span>03</span> Complete support</div>
        <div className="lifecycle-layout">
          <div className="sticky-copy"><h2>From your first idea to post-launch success.</h2><p>We support the full development lifecycle, keeping creative goals and technical decisions aligned at every stage.</p></div>
          <div className="lifecycle-list">{lifecycle.map(([title, description], index) => <article key={title}><span>{String(index + 1).padStart(2, '0')}</span><div><h3>{title}</h3><p>{description}</p></div></article>)}</div>
        </div>
      </section>

      <section className="founder section">
        <div className="founder-card">
          <div className="section-kicker"><span>04</span> Founder & team</div><h2>Hello, I’m Ishara Ashan.</h2>
          <p>I’m the founder of Ashan Dev, a Unity game developer, and a technology enthusiast passionate about creating interactive experiences and solving real problems through software.</p>
          <p>Since beginning with Unity in 2021, I’ve expanded across gameplay programming, 2D and 3D development, user interfaces, optimization, cross-platform development, Godot, AR/VR, and AI.</p>
          <p>My goal is to build a reliable, sustainable studio where clients can share ideas confidently, collaborate throughout development, and receive continued support after launch. I value honest communication, responsibility, continuous learning, long-term partnerships, and work that creates real value.</p>
          <blockquote>Game development is not simply about writing code. It is about bringing ideas to life and building technology people enjoy using.</blockquote>
          <p className="founder-signoff">Founder & Game Developer — Ashan Dev</p>
        </div>
        <div className="team-card">
          <span className="card-label">How we work</span><h3>Creative minds. Technical skills. One shared vision.</h3>
          <p>Quality games bring together gameplay design, visuals, animation, engineering, testing, optimization, and careful planning. Our collaborative approach combines these skills around the larger vision behind every project.</p>
          <p>Whether we are building an independent game, developing a prototype, improving an existing project, or preparing a product for release, we aim to work as a dependable development partner—not simply complete assigned tasks.</p>
          <ul><li>Clear responsibilities</li><li>Consistent communication</li><li>Practical workflows</li><li>Quality throughout production</li></ul>
        </div>
      </section>

      <section className="ai-section section">
        <div className="ai-orbit" aria-hidden="true"><span>AI</span></div>
        <div><div className="section-kicker"><span>05</span> Beyond games</div><h2>AI solutions for real-world problems.</h2><p>Technology should do more than look impressive. We create useful systems that simplify processes, improve productivity, and open new opportunities.</p><div className="ai-services">{['AI-powered features & integrations', 'Custom web apps & interactive tools', 'Workflow automation', 'Business process software', 'Training & simulations', 'Proof-of-concept prototypes', 'Custom software for specific needs'].map((item) => <span key={item}>{item}</span>)}</div><p className="ai-approach">Our approach begins by understanding the real problem before choosing the right technology to solve it.</p></div>
      </section>

      <section className="why section">
        <div className="section-heading dark-text"><div><div className="section-kicker"><span>06</span> Why Ashan Dev</div><h2>A dependable development partner.</h2></div><p>Every project deserves careful thinking, reliable engineering, and a partnership built on trust.</p></div>
        <div className="reason-grid">{reasons.map(([title, description], index) => <article key={title}><span>0{index + 1}</span><h3>{title}</h3><p>{description}</p></article>)}</div>
      </section>

      <section className="mission section">
        <article><span>Our mission</span><p>To transform creative ideas into engaging games and useful digital solutions through reliable development, technical innovation, transparent collaboration, and long-term partnerships.</p></article>
        <article><span>Our vision</span><p>To become a trusted international game and technology studio recognized for creative experiences, dependable engineering, intelligent solutions, and lasting client value.</p></article>
      </section>

      <section className="process section" id="process">
        <div className="section-kicker"><span>07</span> Development process</div><h2>Clear from discovery to support.</h2>
        <div className="process-grid">{process.map(([title, description], index) => <article key={title}><div className="process-number">{String(index + 1).padStart(2, '0')}</div><h3>{title}</h3><p>{description}</p></article>)}</div>
      </section>

      <footer id="contact">
        <p className="footer-kicker">Have a game idea?</p><h2>Let’s bring it <em>to life.</em></h2>
        <p className="footer-copy">Whether you’re an independent creator, startup, business, or established studio, we’re ready to collaborate—from original game concepts and existing-project improvements to technical integrations and ongoing support.</p>
        <a className="footer-cta" href="mailto:hello@example.com">Start a conversation <span>↗</span></a>
        <div className="footer-bottom"><div><img src="/logoblack.png" alt="Ashan Dev" /><p>Founded and led by Ishara Ashan<br />Developing games since 2021</p></div><div className="footer-links"><a href="#top">Home</a><a href="#projects">Projects</a><a href="#skills">Skills</a><a href="#contact">Contact</a></div><p>© 2026 Ashan Dev</p></div>
      </footer>
    </main>
  )
}

export default App
