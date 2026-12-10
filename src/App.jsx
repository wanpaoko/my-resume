import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { resumeData } from './data/resumeData'
import { Collapse, HobbyPage, hasUrl } from './Hobby'

const { personal, experience, skills, projects, companyProjects, sideProjects, education, contact } = resumeData
const experienceById = new Map(experience.map((e) => [e.id, e]))
sideProjects.sort((a, b) => b.year.localeCompare(a.year))

const ROLE_COLORS = {
  RD: '#3b4a6b',
  QA: '#4f6b4a',
  Ops: '#a0702a',
  Backend: '#2f4b63',
  Research: '#9a4a5e',
  'Data Engineer': '#3e6f78',
  Automation: '#5e4b6b',
}

function RoleBadges({ roles }) {
  return (
    <div className="roles">
      {roles.map((r) => (
        <span key={r} className="role" style={{ '--role-color': ROLE_COLORS[r] ?? '#7a736a' }}>{r}</span>
      ))}
    </div>
  )
}

function useHashRoute() {
  const [route, setRoute] = useState(() => window.location.hash.slice(1) || '/')
  useEffect(() => {
    const onChange = () => {
      setRoute(window.location.hash.slice(1) || '/')
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}

function Tag({ text, active, onSelect }) {
  return (
    <button
      type="button"
      className={`tag${active ? ' tag-active' : ''}`}
      onClick={(e) => { e.stopPropagation(); onSelect(text) }}
    >
      {text}
    </button>
  )
}

function Header() {
  const links = [
    { label: 'GitHub', href: personal.github },
    { label: 'LinkedIn', href: personal.linkedin },
    { label: 'Blog', href: personal.blog },
    { label: personal.website, href: personal.website },
  ].filter((l) => l.label && hasUrl(l.href))

  return (
    <header className="header">
      <div>
        <h1>{personal.nameEn}</h1>
        <p className="title">{personal.title}</p>
        <p className="muted">{personal.subtitle}</p>
      </div>
      <div className="header-side">
        <span className="badge">{contact.availability}</span>
        <div className="links">
          {links.map((l) => (
            <a key={l.href} href={l.href} target={l.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">
              {l.label}
            </a>
          ))}
        </div>
        <span className="muted small">📍 {personal.location}</span>
      </div>
    </header>
  )
}

function Nav({ route }) {
  const items = [
    { href: '#/', label: '履歷總覽', active: route === '/' },
    { href: '#/company', label: `某公司專案（${companyProjects.length}）`, active: route.startsWith('/company') },
    { href: '#/side', label: `Side Projects（${sideProjects.length}）`, active: route.startsWith('/side') },
    { href: '#/hobby', label: '興趣', active: route === '/hobby' },
  ]
  return (
    <nav className="tabs nav">
      {items.map((it) => (
        <a key={it.href} href={it.href} className={`tab${it.active ? ' tab-active' : ''}`}>{it.label}</a>
      ))}
    </nav>
  )
}

function CompanyProjectList() {
  return (
    <section className="card">
      <h2>某公司專案</h2>
      <p className="muted small">2008 年至今於某公司參與的產品與平台，依任職時期排列。點擊卡片查看詳細介紹。</p>
      {experience.map((job) => {
        const list = companyProjects.filter((p) => p.experienceId === job.id)
        if (list.length === 0) return null
        return (
          <div key={job.id} className="company-group">
            <div className="row-head">
              <strong>{job.role}</strong>
              <span className="period">{job.period}</span>
            </div>
            <div className="project-grid">
              {list.map((p) => (
                <a key={p.slug} href={`#/company/${p.slug}`} className="project project-link" style={{ '--project-color': p.color }}>
                  <strong>{p.name}</strong>
                  <RoleBadges roles={p.roles} />
                  <p className="desc">{p.summary}</p>
                </a>
              ))}
            </div>
          </div>
        )
      })}
    </section>
  )
}

function SideProjectList() {
  return (
    <section className="card">
      <h2>Side Projects</h2>
      <p className="muted small">工作之外自己動手做的專案，原始碼都放在 GitHub。點擊卡片查看詳細介紹。</p>
      <div className="project-grid company-group">
        {sideProjects.map((p) => (
          <a key={p.slug} href={`#/side/${p.slug}`} className="project project-link" style={{ '--project-color': p.color }}>
            <strong>{p.name}</strong> <span className="muted small">{p.year}</span>
            <p className="desc">{p.summary}</p>
          </a>
        ))}
      </div>
    </section>
  )
}

function ProjectDetail({ items, slug, base, backLabel, workLabel, children }) {
  const index = items.findIndex((p) => p.slug === slug)
  if (index === -1) {
    return (
      <section className="card">
        <h2>找不到這個專案</h2>
        <a href={`#${base}`}>← 回到專案列表</a>
      </section>
    )
  }
  const p = items[index]
  const prev = items[index - 1]
  const next = items[index + 1]
  return (
    <section className="card detail" style={{ '--project-color': p.color }}>
      <a href={`#${base}`} className="small">← {backLabel}</a>
      <h2 className="detail-title">{p.name}</h2>
      {children(p)}
      <p className="bio detail-summary">{p.summary}</p>
      {p.flow?.length > 0 && (
        <ol className="flow" aria-label="運作流程">
          {p.flow.map((s) => (
            <li key={s.title} className="flow-step" style={{ '--project-color': p.color }}>
              <div className="flow-icon" aria-hidden="true">{s.icon}</div>
              <strong>{s.title}</strong>
              <span className="muted small">{s.desc}</span>
            </li>
          ))}
        </ol>
      )}
      {p.flowNotes && (
        <p className="flow-notes small">
          <strong>{p.flowNotes.title}</strong>
          {p.flowNotes.items.map((n) => <span key={n} className="tag">{n}</span>)}
        </p>
      )}
      <h3>{workLabel}</h3>
      <ul>{p.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
      {p.performance?.length > 0 && (
        <>
          <h3>表現</h3>
          <ul>{p.performance.map((h) => <li key={h}>{h}</li>)}</ul>
        </>
      )}
      <h3>技術與領域</h3>
      <div className="tags">{p.tags.map((t) => <span key={t} className="tag">{t}</span>)}</div>
      <div className="pager">
        {prev ? <a href={`#${base}/${prev.slug}`}>← {prev.name}</a> : <span />}
        {next ? <a href={`#${base}/${next.slug}`}>{next.name} →</a> : <span />}
      </div>
    </section>
  )
}

function companyMeta(p) {
  const job = experienceById.get(p.experienceId)
  return (
    <>
      <RoleBadges roles={p.roles} />
      <p className="muted small">{job.company} · {job.role} · {job.period}</p>
    </>
  )
}

function sideMeta(p) {
  return (
    <div className="links small">
      <span className="muted">{p.year}</span>
      {hasUrl(p.github) && <a href={p.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>}
      {hasUrl(p.demo) && <a href={p.demo} target="_blank" rel="noopener noreferrer">Demo ↗</a>}
    </div>
  )
}

function About() {
  const [open, setOpen] = useState(false)
  const [first, ...rest] = personal.bio.split('\n\n')
  return (
    <section className="card">
      <h2>關於我</h2>
      <p className="bio">{first}</p>
      <Collapse open={open}>
        {rest.map((p) => <p key={p} className="bio">{p}</p>)}
      </Collapse>
      <button type="button" className="link-btn" onClick={() => setOpen(!open)}>
        {open ? '收合 ▲' : '閱讀更多 ▼'}
      </button>
    </section>
  )
}

function Skills() {
  const [active, setActive] = useState(0)
  const category = skills.categories[active]
  return (
    <section className="card">
      <h2>技能專長</h2>
      <div className="tabs">
        {skills.categories.map((c, i) => (
          <button
            key={c.name}
            type="button"
            className={`tab${i === active ? ' tab-active' : ''}`}
            onClick={() => setActive(i)}
          >
            {c.icon} {c.name}
          </button>
        ))}
      </div>
      <div key={category.name}>
        {category.items.map((s) => (
          <div key={s.name} className="skill">
            <div className="skill-row"><span>{s.name}</span><span className="muted">{s.level}%</span></div>
            <div className="bar">
              <motion.div
                className="bar-fill"
                initial={{ width: 0 }}
                animate={{ width: `${s.level}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function Education() {
  const [openId, setOpenId] = useState(null)
  return (
    <section className="card">
      <h2>學歷</h2>
      {education.map((e) => (
        <div
          key={e.id}
          className={`row${openId === e.id ? ' row-open' : ''}`}
          onClick={() => setOpenId(openId === e.id ? null : e.id)}
        >
          <div className="row-head">
            <div>
              <strong>{e.school}</strong>
              <div className="muted small">{e.degree}</div>
            </div>
            <span className="period">{e.period}</span>
          </div>
          <Collapse open={openId === e.id}>
            <p className="desc">{e.description}</p>
            <ul>{e.achievements.map((a) => <li key={a}>{a}</li>)}</ul>
          </Collapse>
        </div>
      ))}
    </section>
  )
}

function Experience({ filter, onTag }) {
  const [openId, setOpenId] = useState(experience[0].id)
  return (
    <section className="card">
      <h2>工作經歷</h2>
      <div className="timeline">
        {experience.map((job) => {
          const open = openId === job.id
          const dimmed = filter && !job.tags.includes(filter)
          return (
            <div
              key={job.id}
              className={`row tl-item${open ? ' row-open' : ''}${dimmed ? ' dimmed' : ''}`}
              onClick={() => setOpenId(open ? null : job.id)}
            >
              <div className="row-head">
                <div>
                  <strong>{job.role}</strong>
                  <div className="muted small">{job.company}</div>
                </div>
                <span className="period">{job.period}</span>
              </div>
              <Collapse open={open}>
                <p className="desc">{job.description}</p>
                <ul>{job.achievements.map((a) => <li key={a}>{a}</li>)}</ul>
                <div className="tags">
                  {job.tags.map((t) => <Tag key={t} text={t} active={filter === t} onSelect={onTag} />)}
                </div>
              </Collapse>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function Projects({ filter, onTag }) {
  const [openId, setOpenId] = useState(null)
  return (
    <section className="card">
      <h2>代表專案</h2>
      <div className="project-grid">
        {projects.map((p) => {
          const open = openId === p.id
          const dimmed = filter && !p.tags.includes(filter)
          return (
            <div
              key={p.id}
              className={`project${open ? ' row-open' : ''}${dimmed ? ' dimmed' : ''}`}
              style={{ '--project-color': p.color }}
              onClick={() => setOpenId(open ? null : p.id)}
            >
              <strong>{p.name}</strong>
              <Collapse open={open}>
                <p className="desc">{p.description}</p>
                {(hasUrl(p.github) || hasUrl(p.demo)) && (
                  <div className="links">
                    {hasUrl(p.github) && <a href={p.github} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>Code</a>}
                    {hasUrl(p.demo) && <a href={p.demo} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>Demo ↗</a>}
                  </div>
                )}
              </Collapse>
              <div className="tags">
                {p.tags.map((t) => <Tag key={t} text={t} active={filter === t} onSelect={onTag} />)}
              </div>
            </div>
          )
        })}
      </div>
      <a href="#/company" className="small more-link">查看全部 {companyProjects.length} 個 某公司專案 →</a>
    </section>
  )
}

export default function App() {
  const route = useHashRoute()
  const [filter, setFilter] = useState(null)
  const toggleFilter = (t) => setFilter((cur) => (cur === t ? null : t))

  let content
  if (route === '/company') {
    content = <CompanyProjectList />
  } else if (route.startsWith('/company/')) {
    content = (
      <ProjectDetail items={companyProjects} slug={route.slice('/company/'.length)} base="/company" backLabel="所有 某公司專案" workLabel="我的工作">
        {companyMeta}
      </ProjectDetail>
    )
  } else if (route === '/side') {
    content = <SideProjectList />
  } else if (route === '/hobby') {
    content = <HobbyPage />
  } else if (route.startsWith('/side/')) {
    content = (
      <ProjectDetail items={sideProjects} slug={route.slice('/side/'.length)} base="/side" backLabel="所有 Side Projects" workLabel="功能特色">
        {sideMeta}
      </ProjectDetail>
    )
  } else {
    content = (
      <>
        {filter && (
          <div className="filter-bar">
            篩選標籤：<strong>{filter}</strong>
            <button type="button" className="link-btn" onClick={() => setFilter(null)}>清除 ✕</button>
          </div>
        )}
        <div className="layout">
          <aside className="col">
            <About />
            <Skills />
            <Education />
          </aside>
          <div className="col">
            <Experience filter={filter} onTag={toggleFilter} />
            <Projects filter={filter} onTag={toggleFilter} />
          </div>
        </div>
      </>
    )
  }

  return (
    <main className="page">
      <Header />
      <Nav route={route} />
      {content}
      <footer className="muted small">© {new Date().getFullYear()} {personal.nameEn} · 點擊各項目展開詳情，點擊標籤可篩選</footer>
    </main>
  )
}
