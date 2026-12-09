import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { hobbies } from './data/hobbyData'

export function Collapse({ open, children }) {
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          style={{ overflow: 'hidden' }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// 去個資後的網址為 '****'，視同沒有連結
export const hasUrl = (u) => Boolean(u) && u !== '****'

function Hiking() {
  const { intro, records } = hobbies.hiking
  return (
    <section className="card" id="hobby-hiking">
      <h2>⛰️ 登山</h2>
      <p className="bio">{intro}</p>
      <h3 className="sub-head">台灣百岳 <span className="muted small">{hobbies.taiwanBaiyue.length} 座</span></h3>
      <div className="pool-chips">
        {hobbies.taiwanBaiyue.map((m) => <span key={m.name} className="pool">{m.name}</span>)}
      </div>
      <h3 className="sub-head">台灣小百岳 <span className="muted small">{hobbies.taiwanXiaobaiyue.length} 座</span></h3>
      <div className="pool-chips">
        {hobbies.taiwanXiaobaiyue.map((name) => <span key={name} className="pool">{name}</span>)}
      </div>
      <h3 className="sub-head">日本百名山 <span className="muted small">{records.length} 座</span></h3>
      <div className="pool-chips">
        {records.map((r) => <span key={r.name} className="pool">{r.name}</span>)}
      </div>
    </section>
  )
}

function Freediving() {
  const { intro, records } = hobbies.freediving
  const byArea = new Map()
  for (const r of records) {
    if (!byArea.has(r.location)) byArea.set(r.location, [])
    byArea.get(r.location).push(r.name)
  }
  return (
    <section className="card" id="hobby-freediving">
      <h2>🤿 自由浮潛 <span className="muted small">{records.length} 個浮潛點</span></h2>
      {intro && <p className="bio">{intro}</p>}
      <div className="pool-regions">
        {[...byArea].map(([area, spots]) => (
          <div key={area}>
            <div className="row-head"><strong>{area}</strong><span className="period">{spots.length}</span></div>
            <div className="pool-chips">{spots.map((s) => <span key={s} className="pool">{s}</span>)}</div>
          </div>
        ))}
      </div>
    </section>
  )
}

function ToyokoInn() {
  const { intro, hotels } = hobbies.toyokoInn
  return (
    <section className="card" id="hobby-toyoko">
      <h2>🏨 東橫INN <span className="muted small">{hotels.length} 間</span></h2>
      <p className="bio">{intro}</p>
      <div className="pool-chips">
        {hotels.map((h) => <span key={h} className="pool">{h.replace('東橫INN ', '')}</span>)}
      </div>
    </section>
  )
}

function Running() {
  const { intro, link, records } = hobbies.running
  const byYear = new Map()
  for (const r of records) {
    const y = r.date.slice(0, 4)
    if (!byYear.has(y)) byYear.set(y, [])
    byYear.get(y).push(r)
  }
  const years = [...byYear.keys()].reverse()
  const [openYear, setOpenYear] = useState(years[0])
  const halfPB = records
    .filter((r) => r.distance === '半馬' && r.time)
    .reduce((best, r) => (!best || r.time < best.time ? r : best), null)
  return (
    <section className="card" id="hobby-running">
      <h2>🏃 路跑</h2>
      <p className="bio">{intro}{hasUrl(link?.href) && <> <a href={link.href} target="_blank" rel="noopener noreferrer">{link.label} ↗</a></>}</p>
      {halfPB && (
        <p className="pb-line">
          <span className="pb">PB</span> 半馬 <strong>{halfPB.time}</strong>
          <span className="muted small"> · {halfPB.date} {halfPB.name}</span>
        </p>
      )}
      {years.map((y) => {
        const list = byYear.get(y)
        const open = openYear === y
        return (
          <div key={y} className={`row${open ? ' row-open' : ''}`} onClick={() => setOpenYear(open ? null : y)}>
            <div className="row-head">
              <strong>{y}</strong>
              <span className="period">{list.length} 場</span>
            </div>
            <Collapse open={open}>
              <table className="record-table">
                <tbody>
                  {[...list].reverse().map((r) => (
                    <tr key={r.date + r.name}>
                      <td className="period">{r.date.slice(5)}</td>
                      <td>{r.name}</td>
                      <td>{r.distance ? <span className={`dist${r.distance === '全馬' ? ' dist-full' : ''}`}>{r.distance}</span> : <span className="muted">—</span>}</td>
                      <td className="period">{r.time}{r === halfPB && <span className="pb">PB</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Collapse>
          </div>
        )
      })}
    </section>
  )
}

const isClosed = (name) => name.endsWith('(關閉)')
const taiwanPoolCount = hobbies.swimming.taiwan.reduce((n, r) => n + r.pools.length, 0)

function Fold({ title, count, children }) {
  const [open, setOpen] = useState(false)
  return (
    <div className={`row fold${open ? ' row-open' : ''}`}>
      <button type="button" className="row-head fold-head" onClick={() => setOpen(!open)} aria-expanded={open}>
        <strong>{title}</strong>
        <span className="period">{count} {open ? '▲' : '▼'}</span>
      </button>
      <Collapse open={open}>
        <div className="fold-body">{children}</div>
      </Collapse>
    </div>
  )
}

function PlaceList({ items }) {
  return (
    <ul className="place-list">
      {items.map((p) => <li key={p.name}>{p.name} <span className="muted small">{p.location}</span></li>)}
    </ul>
  )
}

function Swimming() {
  const { intro, taiwan, japanPools, openWater, otherCountries } = hobbies.swimming
  const closed = taiwan.reduce((n, r) => n + r.pools.filter(isClosed).length, 0)
  const others = otherCountries.map((c) => ({ name: c.name, location: c.country }))
  return (
    <section className="card" id="hobby-swimming">
      <h2>🏊 游泳</h2>
      <p className="bio">{intro}</p>
      <h3 className="sub-head">台灣游泳池 <span className="muted small">共 {taiwanPoolCount} 座，其中 {closed} 座已關閉</span></h3>
      <div className="pool-regions">
        {taiwan.map((r) => (
          <Fold key={r.region} title={r.region} count={r.pools.length}>
            <div className="pool-chips">
              {r.pools.map((p) => (
                <span key={p} className={`pool${isClosed(p) ? ' pool-closed' : ''}`}>{p.replace('(關閉)', '')}</span>
              ))}
            </div>
          </Fold>
        ))}
      </div>
      <h3 className="sub-head">海外</h3>
      <div className="pool-regions">
        <Fold title="🇯🇵 日本游泳池" count={japanPools.length}><PlaceList items={japanPools} /></Fold>
        <Fold title="🌊 日本戶外水域" count={openWater.length}><PlaceList items={openWater} /></Fold>
        <Fold title="🌏 其他國家" count={others.length}><PlaceList items={others} /></Fold>
      </div>
    </section>
  )
}

const LEVELS = [
  { level: 5, label: '住居', note: '居住過' },
  { level: 4, label: '宿泊', note: '住宿過' },
  { level: 3, label: '訪問', note: '遊玩過' },
  { level: 2, label: '接地', note: '休息、換車等' },
  { level: 1, label: '通過', note: '路過' },
  { level: 0, label: '沒去過', note: '' },
]

// 方格地圖座標 [縣名, 欄, 列, 跨欄, 跨列]，依日本地理位置簡化排列
const TILES = [
  ['北海道', 13, 1, 2, 2], ['青森', 13, 3], ['秋田', 12, 4], ['岩手', 13, 4], ['山形', 12, 5], ['宮城', 13, 5],
  ['新潟', 11, 6], ['福島', 12, 6, 2],
  ['石川', 8, 7], ['富山', 9, 7], ['長野', 10, 7, 1, 2], ['群馬', 11, 7], ['栃木', 12, 7], ['茨城', 13, 7],
  ['福井', 8, 8], ['岐阜', 9, 8], ['埼玉', 11, 8], ['東京', 12, 8], ['千葉', 13, 8],
  ['山口', 2, 9], ['島根', 3, 9], ['鳥取', 4, 9], ['兵庫', 5, 9], ['京都', 6, 9], ['滋賀', 7, 9],
  ['愛知', 8, 9], ['静岡', 9, 9], ['山梨', 10, 9], ['神奈川', 11, 9],
  ['佐賀', 1, 10], ['福岡', 2, 10], ['広島', 3, 10], ['岡山', 4, 10], ['大阪', 5, 10], ['奈良', 6, 10], ['三重', 7, 10],
  ['長崎', 1, 11], ['熊本', 2, 11], ['大分', 3, 11], ['愛媛', 4, 11], ['香川', 5, 11], ['和歌山', 6, 11],
  ['鹿児島', 2, 12], ['宮崎', 3, 12], ['高知', 4, 12], ['徳島', 5, 12],
  ['沖縄', 1, 14],
]

const prefLevel = (name) => hobbies.travel.prefectures[name] ?? 0
const prefScore = TILES.reduce((n, [name]) => n + prefLevel(name), 0)

function Travel() {
  const { intro } = hobbies.travel
  const [selected, setSelected] = useState(null)
  const info = selected && LEVELS.find((l) => l.level === prefLevel(selected))
  return (
    <section className="card" id="hobby-travel">
      <h2>🗾 旅遊 <span className="muted small">制縣等級 {prefScore}</span></h2>
      <p className="bio">{intro}</p>
      <div className="pref-map" onMouseLeave={() => setSelected(null)}>
          {TILES.map(([name, col, row, w = 1, h = 1]) => (
            <button
              key={name}
              type="button"
              className={`pref lv-${prefLevel(name)}${selected === name ? ' pref-active' : ''}`}
              style={{ gridColumn: `${col} / span ${w}`, gridRow: `${row} / span ${h}` }}
              onMouseEnter={() => setSelected(name)}
              onFocus={() => setSelected(name)}
              onClick={() => setSelected(name)}
              aria-label={`${name}：等級 ${prefLevel(name)}`}
            >
              {name}
            </button>
          ))}
        {/* 圖例放在地圖右下角的空白（太平洋）區域 */}
        <div className="travel-side">
          <p className="pref-info">
            {info ? <><strong>{selected}</strong> · {info.label} <span className="muted small">等級 {info.level}</span></> : <span className="muted small">滑過或點選縣市查看等級</span>}
          </p>
          <ul className="legend">
            {LEVELS.map((l) => {
              const n = TILES.filter(([name]) => prefLevel(name) === l.level).length
              return (
                <li key={l.level}>
                  <span className={`swatch lv-${l.level}`} />
                  {l.label}{l.note && <span className="muted small">（{l.note}）</span>}
                  <span className="period">{l.level} 分 · {n} 縣</span>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}

const SECTIONS = [
  ['hobby-hiking', '⛰️ 登山'],
  ['hobby-swimming', '🏊 游泳'],
  ['hobby-running', '🏃 路跑'],
  ['hobby-freediving', '🤿 自由浮潛'],
  ['hobby-travel', '🗾 旅遊'],
  ['hobby-toyoko', '🏨 東橫INN'],
]

// 路由用 hash（#/hobby），所以不用 href="#id"，改用 scrollIntoView
function SectionNav() {
  const hasFreediving = hobbies.freediving.intro || hobbies.freediving.records.length > 0
  return (
    <nav className="tabs section-nav">
      {SECTIONS.filter(([id]) => id !== 'hobby-freediving' || hasFreediving).map(([id, label]) => (
        <button key={id} type="button" className="tab" onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })}>
          {label}
        </button>
      ))}
    </nav>
  )
}

export function HobbyPage() {
  const runs = hobbies.running.records
  const count = (d) => runs.filter((r) => r.distance === d).length
  // 半馬與超半馬（全馬另計，parseFloat('全馬') 為 NaN → 0 不計入）
  const km = (d) => (d === '半馬' ? 21.0975 : parseFloat(d) || 0)
  const halfOrLonger = runs.filter((r) => km(r.distance) >= 21.0975).length
  const { japanPools, openWater, otherCountries } = hobbies.swimming
  const stats = [
    { label: '路跑場次', value: runs.length },
    { label: '半馬以上', value: halfOrLonger },
    { label: '全馬', value: count('全馬') },
    { label: "年跑齡", value: new Date().getFullYear() - Number(runs[0].date.slice(0, 4)) },
    { label: '台灣百岳', value: hobbies.taiwanBaiyue.length },
    { label: '日本登山', value: hobbies.hiking.records.length },
    { label: '游泳地點', value: taiwanPoolCount + japanPools.length + openWater.length + otherCountries.length },
    { label: '制縣等級', value: prefScore },
    { label: '東橫INN', value: hobbies.toyokoInn.hotels.length },
  ]
  return (
    <>
      <div className="totals">
        {hobbies.totals.map((t) => (
          <div key={t.label} className="stat total">
            <div className="total-icon" aria-hidden="true">{t.icon}</div>
            <div className="stat-value">{t.km.toLocaleString()} <span className="unit">km</span></div>
            <div className="muted small">{t.label}累積里程</div>
          </div>
        ))}
        <div className="stat total">
          <div className="total-icon" aria-hidden="true">⛰️</div>
          <div className="stat-value">{hobbies.taiwanXiaobaiyue.length} <span className="unit">座</span></div>
          <div className="muted small">台灣小百岳</div>
        </div>
        <div className="stat total">
          <div className="total-icon" aria-hidden="true">🌏</div>
          <div className="stat-value">{hobbies.travel.countries} <span className="unit">國</span></div>
          <div className="muted small">旅遊國家</div>
        </div>
      </div>
      <div className="stats">
        {stats.map((s) => (
          <div key={s.label} className="stat"><div className="stat-value">{s.value}</div><div className="muted small">{s.label}</div></div>
        ))}
      </div>
      <SectionNav />
      <div className="layout">
        <div className="col">
          <Hiking />
          <Swimming />
        </div>
        <div className="col">
          <Running />
        </div>
      </div>
      {(hobbies.freediving.intro || hobbies.freediving.records.length > 0) && (
        <div className="hobby-full">
          <Freediving />
        </div>
      )}
      <div className="hobby-full layout layout-travel">
        <Travel />
        <ToyokoInn />
      </div>
    </>
  )
}
