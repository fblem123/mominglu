import { useEffect, useRef, useState } from 'react'
import { BookOpen, CircleHelp, History, Settings, Volume2, VolumeX } from 'lucide-react'
import { Back, Divider, FateMark, IconButton, InkButton, Lotus, Seal, Tabs } from './Ink'
import { fates, keys, origins, type Fate, type Origin } from '../game/story'
import { sound } from '../game/sound'

function DriftingPetals() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const g = canvas.getContext('2d')
    if (!g) return
    let raf = 0, t = 0
    const lights = Array.from({ length: 74 }, (_, i) => ({
      x: Math.random(), y: Math.random(), speed: 0.02 + Math.random() * 0.06,
      radius: Math.random() * 1.35 + 0.35, petal: i < 14,
    }))
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio, 1.5)
      canvas.width = canvas.clientWidth * ratio
      canvas.height = canvas.clientHeight * ratio
      g.scale(ratio, ratio)
    }
    const frame = (ms: number) => {
      raf = requestAnimationFrame(frame)
      if (ms - t < 32) return
      const step = Math.min((ms - t) / 1000, 0.09)
      const phase = ms / 1200
      t = ms
      const w = canvas.clientWidth, h = canvas.clientHeight
      g.clearRect(0, 0, w, h)
      lights.forEach((light, i) => {
        const petal = light.petal
        light.y += step * light.speed * (petal ? 1.1 : -0.34)
        light.x -= step * light.speed * 0.42
        if (light.x < -0.02) light.x = 1.02
        if (light.y < -0.02) light.y = 1.02
        if (light.y > 1.02) light.y = -0.02
        const x = light.x * w + Math.sin(phase * 0.8 + i) * (petal ? 21 : 14)
        const y = light.y * h
        g.save()
        g.translate(x, y)
        if (petal) {
          g.rotate(Math.sin(i + phase * 1.1) * 1.75 + 1.1)
          g.scale(light.radius * 0.8, Math.cos(i + phase) * light.radius)
          g.globalAlpha = 0.72
          g.fillStyle = i % 2 ? '#e26656' : '#f29a97'
          g.beginPath()
          g.moveTo(-7, 0)
          g.bezierCurveTo(-2, -1, -1, -6, 6, -3)
          g.quadraticCurveTo(7, -1, 4, 0)
          g.bezierCurveTo(6, 2, 3, 5, -7, 0)
          g.fill()
        } else {
          g.globalAlpha = 0.45 + 0.42 * Math.sin(phase * 2 + i)
          g.shadowColor = '#ffb544'
          g.shadowBlur = 5
          g.fillStyle = '#ffe7a4'
          g.beginPath()
          g.arc(0, 0, light.radius, 0, Math.PI * 2)
          g.fill()
        }
        g.restore()
      })
    }
    resize()
    raf = requestAnimationFrame(frame)
    window.addEventListener('resize', resize)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [])
  return <canvas ref={ref} className="petals" aria-hidden="true"/>
}

export function Title({ hasSave, motion, muted, onSound, openSettings, openGuide, openShelf, resume, start, preload }: {
  hasSave: boolean; motion: boolean; muted: boolean; onSound: () => void; openSettings: () => void
  openGuide: () => void; openShelf: () => void; resume: () => void
  start: (f: Fate, o: Origin) => void; preload: () => void
}) {
  const [choosing, setChoosing] = useState(false)
  const [origin, setOrigin] = useState<Origin>('book')
  const [fate, setFate] = useState<Fate>('heart')
  const choose = () => { setChoosing(true); preload(); sound('paper') }
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) setChoosing(false)
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [])
  return <main className={'title-page' + (choosing ? ' choosing' : '')}>
    <div className="cover"/>
    {motion && <DriftingPetals/>}
    <div className="utilities">
      <IconButton label={muted ? '开启声音' : '关闭声音'} onClick={onSound}>{muted ? <VolumeX/> : <Volume2/>}</IconButton>
      <IconButton label="设置" onClick={openSettings}><Settings/></IconButton>
    </div>
    {!choosing ? <section className="title-menu">
      <div className="wordmark">
        <h1 className="wordmark-title">墨命录</h1>
        <Seal>穿书</Seal>
      </div>
      <Divider><span className="motto">一念入书<i/>落笔改命</span></Divider>
      <div className="title-actions">
        <InkButton onPointerEnter={preload} onClick={hasSave ? resume : choose}>{hasSave ? '继续前缘' : '入书赴宴'}</InkButton>
        <InkButton secondary onClick={hasSave ? choose : openShelf}>{hasSave ? '重启新章' : '命途图鉴'}</InkButton>
        {hasSave && <button className="text-link" onClick={openShelf}><History size={17}/>存档与图鉴</button>}
      </div>
    </section> : <>
      <Back onClick={() => setChoosing(false)}/>
      <section className="fate-page">
        <Divider><Lotus size={30}/></Divider>
        <h2>择定命格</h2>
        <Tabs items={{ book: '穿书', travel: '穿越' }} value={origin} onChange={v => { setOrigin(v); sound('paper') }}/>
        <p className="opening-lines">{origins[origin].intro}</p>
        <div className="fates">
          {keys(fates).map((f, i) => <button className={'fate-card ' + f} aria-pressed={fate === f}
            onClick={() => { setFate(f); sound('jade') }} key={f}>
            <span className="fate-index">{['壹', '贰', '叁'][i]}</span>
            <FateMark fate={f}/>
            <div>
              <h3>{fates[f].name}</h3>
              <span className="small-caps">{fates[f].title}</span>
              <p>{fates[f].description}</p>
            </div>
            <span className="fate-dot"/>
          </button>)}
        </div>
        <div className="begin"><InkButton onClick={() => start(fate, origin)}>{origin === 'book' ? '翻开命簿' : '重返昨夜'}</InkButton></div>
        {hasSave && <p className="muted overwrite-note">进入新章将替换自动存档，手动存档和图鉴保留。</p>}
      </section>
    </>}
    {!choosing && <div className="bottom-bar">
      <div className="chapter-stamp"><BookOpen size={20}/>卷一<span/>玉盏夜宴</div>
      <button onClick={openGuide} className="glass-link"><CircleHelp size={18}/>游玩指引</button>
    </div>}
  </main>
}
