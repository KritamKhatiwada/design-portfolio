import { useEffect, useState } from 'react'
import captions from './captions.json'

// Every image in src/photos is picked up at build time, in filename order.
const files = import.meta.glob('./photos/*.{jpg,jpeg,png,webp,gif,avif,JPG,JPEG,PNG,WEBP}', {
  eager: true, query: '?url', import: 'default',
})
const photos = Object.entries(files)
  .map(([path, src]) => ({ name: path.split('/').pop(), src }))
  .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))

// Text given -> photo left, text right. Otherwise photos fill both sides.
function buildSpreads() {
  const out = []
  for (let i = 0; i < photos.length; ) {
    const p = photos[i], n = photos[i + 1]
    const left = { type: 'img', src: p.src }
    if (captions[p.name]) { out.push({ l: left, r: { type: 'text', text: captions[p.name] } }); i += 1 }
    else if (n && !captions[n.name]) { out.push({ l: left, r: { type: 'img', src: n.src } }); i += 2 }
    else { out.push({ l: left, r: null }); i += 1 }
  }
  return out.length ? out : [{ l: null, r: null }]
}
const spreads = buildSpreads()
const N = spreads.length

function Page({ c, side, empty }) {
  return (
    <div className={`page ${side}`}>
      {c?.type === 'img' && <img src={c.src} alt="" draggable={false} />}
      {c?.type === 'text' && <div className="t">{c.text}</div>}
      {!c && empty && <div className="e">PUT PHOTOS IN src/photos</div>}
    </div>
  )
}

export default function App() {
  const [s, setS] = useState(0)
  const go = d => setS(v => Math.max(0, Math.min(N - 1, v + d)))

  useEffect(() => {
    const k = e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])

  return (
    <div className="stage">
      <button className="arrow l" disabled={s === 0} onClick={() => go(-1)} aria-label="Previous">‹</button>
      <div className="book">
        <div className="board" />
        <div className="base l"><Page c={spreads[0].l} side="l" empty={!photos.length} /></div>
        <div className="base r"><Page c={spreads[N - 1].r} side="r" /></div>
        {spreads.slice(0, -1).map((sp, k) => {
          const flipped = k < s
          return (
            <div key={k} className={'leaf' + (flipped ? ' f' : '')} style={{ zIndex: flipped ? k + 1 : N - k }}>
              <div className="face"><Page c={sp.r} side="r" /></div>
              <div className="face b"><Page c={spreads[k + 1].l} side="l" /></div>
            </div>
          )
        })}
        <div className="gutter" />
      </div>
      <button className="arrow r" disabled={s >= N - 1} onClick={() => go(1)} aria-label="Next">›</button>
      <div className="count">{s + 1} / {N}</div>
    </div>
  )
}
