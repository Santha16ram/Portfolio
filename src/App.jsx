import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowDown,   ArrowUp, ArrowUpRight, Award, BadgeCheck, ChevronRight,
  Code2, Database, GraduationCap, Mail, Menu, Phone,
  Send, Terminal, Trophy, X,
} from 'lucide-react'
import { profile } from './data/profile'
import { socialLinks } from './data/socialLinks'
import { skillCategories } from './data/skills'
import { projects } from './data/projects'
import { achievements } from './data/achievements'
import { education } from './data/education'
import { certifications } from './data/certifications'
import './App.css'

const navItems = [
  ['Home', 'home'], ['About', 'about'], ['Skills', 'skills'],
  ['Projects', 'projects'], ['Achievements', 'achievements'],
  ['Education', 'education'], ['Certifications', 'certifications'], ['Contact', 'contact'],
]

const viewport = { once: false, amount: 0.16, margin: '-8% 0px -8%' }

function Reveal({ children, className = '', delay = 0 }) {
  const reduced = useReducedMotion()
  if (reduced) return <div className={className}>{children}</div>
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 35, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 1, y: -20, scale: 0.98 }}
      viewport={viewport}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

function SectionHeading({ number, title }) {
  return (
    <Reveal className="section-heading">
      <span className="section-label">{number} /</span>
      <h2>{title}</h2>
    </Reveal>
  )
}

function Navbar() {
  const [open, setOpen] = useState(false)
  const [visible, setVisible] = useState(true)
  const [active, setActive] = useState('home')
  const timer = useRef(null)

  const showTemporarily = () => {
    setVisible(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setVisible(false), 2500)
  }

  useEffect(() => {
    showTemporarily()
    const events = ['mousemove', 'scroll', 'touchstart', 'keydown']
    events.forEach((event) => window.addEventListener(event, showTemporarily, { passive: true }))
    const observer = new IntersectionObserver((entries) => {
      const visibleEntry = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
      if (visibleEntry) setActive(visibleEntry.target.id)
    }, { rootMargin: '-30% 0px -55%', threshold: [0.05, 0.2] })
    navItems.forEach(([, id]) => {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    })
    return () => {
      clearTimeout(timer.current)
      events.forEach((event) => window.removeEventListener(event, showTemporarily))
      observer.disconnect()
    }
  }, [])

  const goTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setOpen(false)
  }

  return (
    <header
      className={`navbar ${visible ? 'nav-visible' : 'nav-hidden'} ${open ? 'menu-open' : ''}`}
      onMouseEnter={() => { clearTimeout(timer.current); setVisible(true) }}
      onMouseLeave={showTemporarily}
      onFocus={() => { clearTimeout(timer.current); setVisible(true) }}
    >
      <button className="nav-brand" onClick={() => goTo('home')} aria-label="Back to home">
        <span>SANTHARAM</span><i />
      </button>
      <nav className="desktop-nav" aria-label="Main navigation">
        {navItems.map(([label, id]) => (
          <button key={id} className={active === id ? 'nav-item active' : 'nav-item'} onClick={() => goTo(id)}>
            {label}<span />
          </button>
        ))}
      </nav>
      <button className="nav-menu" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle navigation">
        {open ? <X size={19} /> : <Menu size={19} />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.nav className="mobile-nav" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            {navItems.map(([label, id]) => (
              <button key={id} className={active === id ? 'active' : ''} onClick={() => goTo(id)}>{label}</button>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

function Cursor() {
  const dot = useRef(null)
  const ring = useRef(null)
  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return undefined
    const move = (event) => {
      if (dot.current) dot.current.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`
      if (ring.current) ring.current.animate(
        { transform: `translate(${event.clientX}px, ${event.clientY}px)` },
        { duration: 280, fill: 'forwards' },
      )
    }
    const enter = () => ring.current?.classList.add('cursor-expanded')
    const leave = () => ring.current?.classList.remove('cursor-expanded')
    window.addEventListener('pointermove', move)
    document.querySelectorAll('a, button, [tabindex="0"]').forEach((element) => {
      element.addEventListener('mouseenter', enter)
      element.addEventListener('mouseleave', leave)
    })
    return () => {
      window.removeEventListener('pointermove', move)
      document.querySelectorAll('a, button, [tabindex="0"]').forEach((element) => {
        element.removeEventListener('mouseenter', enter)
        element.removeEventListener('mouseleave', leave)
      })
    }
  }, [])
  return <><div ref={dot} className="cursor-dot" /><div ref={ring} className="cursor-ring" /></>
}

function ScrollProgress() {
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const update = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight
      setProgress(height > 0 ? (window.scrollY / height) * 100 : 0)
    }
    window.addEventListener('scroll', update, { passive: true })
    update()
    return () => window.removeEventListener('scroll', update)
  }, [])
  return <div className="scroll-progress"><span style={{ width: `${progress}%` }} /></div>
}

function HeroVisual() {
  const visual = useRef(null)
  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return undefined
    const move = (event) => {
      if (!visual.current) return
      const rect = visual.current.getBoundingClientRect()
      const x = (event.clientX - rect.left - rect.width / 2) / rect.width
      const y = (event.clientY - rect.top - rect.height / 2) / rect.height
      visual.current.style.setProperty('--mx', `${x * 12}px`)
      visual.current.style.setProperty('--my', `${y * 12}px`)
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [])
  return (
    <div className="hero-orbit" ref={visual} aria-hidden="true">
      <div className="orbit-shell orbit-a"><i /></div>
      <div className="orbit-shell orbit-b"><i /></div>
      <div className="orbit-core"><Terminal size={38} /></div>
      <div className="orbit-label label-a"><span>PYTHON</span><b>AI</b></div>
      <div className="orbit-label label-b"><span>JAVA</span><b>SYS</b></div>
      <div className="orbit-label label-c"><span>DSA</span><b>∞</b></div>
    </div>
  )
}

function Hero() {
  const reduce = useReducedMotion()
  const goTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  const text = (
    <>
      Engineering<br />Ideas Into<br /><em>Reality.</em>
    </>
  )
  return (
    <section id="home" className="hero-section">
      <div className="hero-noise" />
      <div className="hero-grid" />
      <motion.div className="hero-copy" initial="hidden" animate="visible" transition={{ staggerChildren: reduce ? 0 : 0.11 }}>
        <motion.span className="hero-kicker" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <i /> HELLO, WORLD. I'M SANTHARAM.
        </motion.span>
        <motion.h1 initial={{ opacity: 0, y: 38 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75 }}>
          {text}
        </motion.h1>
        <motion.p className="hero-role" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          Computer Science Undergraduate | Aspiring Software Engineer
        </motion.p>
        <motion.p className="hero-description" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          Building intelligent applications, exploring software engineering, and solving problems one algorithm at a time.
        </motion.p>
        <motion.div className="hero-actions" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <button className="primary-button" onClick={() => goTo('projects')}>Explore My Work <ArrowUpRight size={17} /></button>
          <button className="secondary-button" onClick={() => goTo('contact')}>Let&apos;s Connect</button>
        </motion.div>
        <motion.div className="hero-stats" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
          <div><strong>1000+</strong><span>LeetCode Problems</span></div>
          <div><strong>1750+</strong><span>LeetCode Max Rating</span></div>
          <div><strong>9.1</strong><span>CGPA</span></div>
        </motion.div>
      </motion.div>
      <HeroVisual />
      <button className="scroll-cue" onClick={() => goTo('about')} aria-label="Scroll to about"><span>SCROLL</span><ArrowDown size={15} /></button>
    </section>
  )
}

function About() {
  return (
    <section id="about" className="section about-section">
      <SectionHeading number="01" title={<>Not just writing code.<br />Building things that matter.</>} />
      <div className="about-layout">
        <Reveal className="about-editorial">
          <p>I&apos;m {profile.name.split(' ')[0]}, a Computer Science undergraduate specializing in Artificial Intelligence and Machine Learning.</p>
          <p>My interests span software engineering, machine learning, backend development, and competitive programming.</p>
          <p>I enjoy understanding problems at their core, designing solutions, and transforming ideas into functional applications.</p>
          <blockquote>I believe consistency, experimentation, and building real projects are the best ways to become a better engineer.</blockquote>
        </Reveal>
        <Reveal className="about-panels" delay={0.08}>
          {[
            ['Current education', profile.degree],
            ['Institution', profile.college],
            ['CGPA', profile.cgpa],
            ['Career interest', 'Software Engineering'],
            ['Current interests', profile.interests],
          ].map(([label, value]) => (
            <div className="about-panel" key={label}><span>{label}</span><strong>{value}</strong></div>
          ))}
        </Reveal>
      </div>
    </section>
  )
}

function Skills() {
  return (
    <section id="skills" className="section skills-section">
      <SectionHeading number="02" title="Tools of my trade." />
      <div className="skills-grid">
        {skillCategories.map(([category, items], index) => (
          <Reveal className="skill-card" key={category} delay={index * 0.05}>
            <div className="skill-card-head"><span>{String(index + 1).padStart(2, '0')}</span><h3>{category}</h3></div>
            <div className="skill-items">
              {items.map((item) => <span key={item}><Code2 size={14} />{item}</span>)}
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function ProjectVisual({ type }) {
  if (type === 'water') return (
    <div className="project-art water-art">
      <div className="flow-lines">{Array.from({ length: 5 }).map((_, i) => <i key={i} style={{ '--i': i }} />)}</div>
      <div className="tank"><span>H₂O</span><b>FLOW</b></div>
    </div>
  )
  if (type === 'sentiment') return (
    <div className="project-art sentiment-art">
      <div className="sentiment-bars">{[62, 84, 48, 76, 92, 68].map((height, i) => <i key={i} style={{ height: `${height}%`, '--i': i }} />)}</div>
      <div className="sentiment-score">86%<span>ACCURACY</span></div>
    </div>
  )
  if (type === 'library') return (
    <div className="project-art library-art">
      <div className="library-node node-main"><Database size={22} /></div>
      {[0, 1, 2, 3].map((i) => <i className={`library-node node-${i}`} key={i} />)}
      <span className="library-lines" />
    </div>
  )
  return (
    <div className="project-art board-art">
      {[0, 1, 2].map((column) => (
        <div className="board-column" key={column}><i /><i /><i /></div>
      ))}
    </div>
  )
}

function ProjectModal({ project, close }) {
  useEffect(() => {
    if (!project) return undefined
    const key = (event) => event.key === 'Escape' && close()
    document.addEventListener('keydown', key)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', key)
      document.body.style.overflow = ''
    }
  }, [project, close])
  if (!project) return null
  return (
    <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={close}>
      <motion.div
        className="project-modal"
        role="dialog"
        aria-modal="true"
        aria-label={`${project.name} case study`}
        initial={{ opacity: 0, y: 30, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.98 }}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button className="modal-close" onClick={close} aria-label="Close project details"><X size={19} /></button>
        <span className="modal-number">PROJECT / {project.number}</span>
        <h2>{project.fullTitle}</h2>
        <p className="modal-lead">{project.description}</p>
        <div className="modal-columns">
          <div><h3>Problem</h3><p>{project.problem}</p></div>
          <div><h3>Technical implementation</h3><p>{project.implementation}</p></div>
        </div>
        <div className="modal-tech"><h3>Technology</h3><div>{project.technologies.map((item) => <span key={item}>{item}</span>)}</div></div>
        <div className="modal-features"><h3>Implemented features</h3><ul>{project.features.map((feature) => <li key={feature}><ChevronRight size={14} />{feature}</li>)}</ul></div>
        {project.highlights && <div className="modal-highlights">{project.highlights.map((item) => <span key={item}>{item}</span>)}</div>}
        {project.impact && <blockquote className="modal-impact">{project.impact}</blockquote>}
        <div className="modal-links">
          {project.github ? <a href={project.github} target="_blank" rel="noreferrer" className="secondary-button"><Code2 size={16} />GitHub</a> : <span className="link-placeholder">GitHub link placeholder</span>}
          {project.live ? <a href={project.live} target="_blank" rel="noreferrer" className="primary-button">Live demo <ArrowUpRight size={16} /></a> : <span className="link-placeholder">No live app available</span>}
        </div>
      </motion.div>
    </motion.div>
  )
}

function Projects() {
  const [selected, setSelected] = useState(null)
  return (
    <section id="projects" className="section projects-section">
      <SectionHeading number="03" title="Things I've built." />
      <div className="projects-grid">
        {projects.map((project, index) => (
          <Reveal className={`project-card project-card-${index + 1}`} key={project.name} delay={(index % 2) * 0.08}>
            <button className="project-card-button" onClick={() => setSelected(project)} aria-label={`Open ${project.name} project case study`}>
              <ProjectVisual type={project.visual} />
              <div className="project-card-content">
                <div className="project-card-meta"><span>{project.number}</span><span>{project.category}</span></div>
                <h3>{project.name}</h3>
                <p>{project.description}</p>
                <div className="project-tags">{project.technologies.slice(0, 4).map((item) => <span key={item}>{item}</span>)}</div>
                <span className="project-arrow">View case study <ArrowUpRight size={17} /></span>
              </div>
            </button>
          </Reveal>
        ))}
      </div>
      <AnimatePresence>{selected && <ProjectModal project={selected} close={() => setSelected(null)} />}</AnimatePresence>
    </section>
  )
}

function StatCounter({ stat }) {
  const ref = useRef(null)
  const [value, setValue] = useState(0)
  useEffect(() => {
    const node = ref.current
    if (!node) return undefined
    let started = false
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || started) return
      started = true
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reduce) { setValue(stat.numeric); return }
      const start = performance.now()
      const duration = 900
      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1)
        setValue(Math.round(stat.numeric * (1 - Math.pow(1 - progress, 3))))
        if (progress < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }, { threshold: 0.5 })
    observer.observe(node)
    return () => observer.disconnect()
  }, [stat.numeric])
  const prefix = stat.value.endsWith('+') ? '+' : ''
  return <span ref={ref}>{value}{prefix}</span>
}

function Achievements() {
  return (
    <section id="achievements" className="section achievements-section">
      <SectionHeading number="04" title="Consistency creates results." />
      <div className="achievement-dashboard">
        <Reveal className="stats-panel">
          <div className="dashboard-head"><span>CODING / PERFORMANCE</span><i /></div>
          <div className="stats-grid">
            {achievements.stats.map((stat) => (
              <div className="stat-item" key={`${stat.platform}-${stat.label}`}>
                <span className="stat-platform">{stat.platform}</span>
                <strong><StatCounter stat={stat} /></strong>
                <p>{stat.label}</p>
              </div>
            ))}
          </div>
          <div className="profile-links">
            {[['LeetCode', socialLinks.leetcode], ['CodeChef', socialLinks.codechef], ['GitHub', socialLinks.github]].map(([label, url]) => (
              url ? <a key={label} href={url} target="_blank" rel="noreferrer">{label}<ArrowUpRight size={15} /></a> :
              <span key={label}>{label}<small>Link placeholder</small></span>
            ))}
          </div>
        </Reveal>
        <div className="competition-grid">
          {achievements.competition.map((item, index) => (
            <Reveal className="competition-card" key={item.title} delay={index * 0.06}>
              <div className="competition-rank"><Trophy size={18} /><span>{item.rank}</span></div>
              <h3>{item.title}</h3>
              <p>{item.result}</p>
              <i />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function Education() {
  return (
    <section id="education" className="section education-section">
      <SectionHeading number="05" title="Where my journey is taking shape." />
      <div className="education-timeline">
        {education.map((item, index) => (
          <Reveal className="education-entry" key={`${item.institution}-${item.degree}`} delay={index * 0.08}>
            <span className="timeline-index">{String(index + 1).padStart(2, '0')}</span>
            <div className="timeline-marker"><i /></div>
            <div className="timeline-content">
              <span className="timeline-period">{item.period}</span>
              <h3>{item.institution}</h3>
              <p>{item.degree}</p>
              <strong>{item.result}</strong>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function Certifications() {
  return (
    <section id="certifications" className="section certifications-section">
      <SectionHeading number="06" title="Learning beyond the classroom." />
      <div className="certifications-grid">
        {certifications.map((item, index) => (
          <Reveal className="certificate-card" key={`${item.provider}-${item.title}`} delay={index * 0.05}>
            <div className="certificate-top"><BadgeCheck size={21} /><span>{item.year}</span></div>
            <span className="certificate-provider">{item.provider}</span>
            <h3>{item.title}</h3>
            {item.achievement && <p>{item.achievement}</p>}
            <div className="certificate-seal">S</div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('')
  const update = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
  }
  const submit = (event) => {
    event.preventDefault()
    const next = {}
    if (!form.name.trim()) next.name = 'Please enter your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Please enter a valid email.'
    if (!form.subject.trim()) next.subject = 'Please enter a subject.'
    if (!form.message.trim()) next.message = 'Please enter a message.'
    setErrors(next)
    if (Object.keys(next).length) return
    const mailto = `mailto:${profile.email}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(`Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`)}`
    setStatus('Opening your email application. This website has not sent the message.')
    window.location.assign(mailto)
  }
  const contactProfiles = [
    { label: 'LinkedIn', url: socialLinks.linkedin, icon: ArrowUpRight },
    { label: 'GitHub', url: socialLinks.github, icon: Code2 },
    { label: 'LeetCode', url: socialLinks.leetcode, icon: Code2 },
    { label: 'CodeChef', url: socialLinks.codechef, icon: Award },
  ]
  return (
    <section id="contact" className="section contact-section">
      <SectionHeading number="07" title={<>Let&apos;s build something<br />worth talking about.</>} />
      <div className="contact-layout">
        <Reveal className="contact-copy">
          <p>I&apos;m always interested in connecting with people who enjoy technology, solving challenging problems, and creating meaningful software.</p>
          <div className="contact-details">
            <a className="contact-email" href={`mailto:${profile.email}`}><span><Mail size={18} /></span><div><small>Email me</small><strong>{profile.email}</strong></div><ArrowUpRight size={16} /></a>
            <a href={`tel:${profile.phone.replace(/\s/g, '')}`}><span><Phone size={18} /></span><div><small>Phone</small><strong>{profile.phone}</strong></div></a>
            {contactProfiles.map(({ label, url, icon: Icon }) => (
              url && <a key={label} href={url} target="_blank" rel="noreferrer"><span><Icon size={18} /></span><div><small>{label}</small><strong>Open {label} profile</strong></div><ArrowUpRight className="contact-link-arrow" size={16} /></a>
            ))}
          </div>
        </Reveal>
        <Reveal className="contact-form-wrap" delay={0.08}>
          <form className="contact-form" onSubmit={submit} noValidate>
            <div className="form-row">
              <label><span>Name</span><input name="name" value={form.name} onChange={update} placeholder="Your name" aria-invalid={Boolean(errors.name)} />{errors.name && <small>{errors.name}</small>}</label>
              <label><span>Email</span><input name="email" type="email" value={form.email} onChange={update} placeholder="you@example.com" aria-invalid={Boolean(errors.email)} />{errors.email && <small>{errors.email}</small>}</label>
            </div>
            <label><span>Subject</span><input name="subject" value={form.subject} onChange={update} placeholder="What would you like to discuss?" aria-invalid={Boolean(errors.subject)} />{errors.subject && <small>{errors.subject}</small>}</label>
            <label><span>Message</span><textarea name="message" value={form.message} onChange={update} rows="5" placeholder="Tell me about your idea..." aria-invalid={Boolean(errors.message)} />{errors.message && <small>{errors.message}</small>}</label>
            <button className="primary-button" type="submit">Send message <Send size={16} /></button>
            {status && <p className="form-status" role="status">{status}</p>}
          </form>
        </Reveal>
      </div>
    </section>
  )
}

function Footer() {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const update = () => setVisible(window.scrollY > 700)
    window.addEventListener('scroll', update, { passive: true })
    update()
    return () => window.removeEventListener('scroll', update)
  }, [])
  return (
    <footer className="footer">
      <div className="footer-line" />
      <div><span className="footer-name">SANTHARAM S</span><p>Building. Learning. Improving.</p></div>
      <p className="footer-copy">© {new Date().getFullYear()} Santharam S</p>
      <AnimatePresence>
        {visible && (
          <motion.button
            className="back-to-top"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            aria-label="Back to top"
          ><ArrowUp size={18} /></motion.button>
        )}
      </AnimatePresence>
    </footer>
  )
}

export default function App() {
  return (
    <div className="site-shell">
      <Cursor />
      <ScrollProgress />
      <Navbar />
      <main>
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Achievements />
        <Education />
        <Certifications />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
