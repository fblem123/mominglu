import { useCallback, useEffect, useRef, useState } from 'react'
import { type Fate, type Origin } from './game/story'
import { newRun } from './game/state'
import {
  addSave, loadSettings, loadShelf, optionsKey, readLocal, shelfKey, snapshot, writeLocal,
  type Save, type Settings, type Shelf,
} from './game/library'
import { sound, unlockSound, volume } from './game/sound'
import { Title } from './ui/Title'
import { Archive, Guide, Options } from './ui/Library'
import { Game } from './ui/Game'
import type { World } from './world/World'

const preload = () => { void import('./world/World').catch(() => {}) }

type Panel = 'settings' | 'guide' | 'saves' | 'gallery'
export function App() {
  const [shelf, setShelf] = useState(() => loadShelf(readLocal(shelfKey)))
  const [settings, setSettings] = useState(() => loadSettings(readLocal(optionsKey)))
  const [game, setGame] = useState(0)
  const [panel, setPanel] = useState<Panel>()
  const [previous, setPrevious] = useState<Panel>()
  const [failed, setFailed] = useState(false)
  const world = useRef<World | null>(null)
  const current = shelf.auto
  const muted = settings.muted || settings.volume === 0
  const update = useCallback((value: Shelf) => {
    setShelf(value)
    setFailed(!writeLocal(shelfKey, value))
  }, [])
  const savePosition = useCallback(() => {
    if (world.current && current && !current.run.resolution) {
      update({ ...shelf, auto: { ...current, position: world.current.position() } })
    }
  }, [current, shelf, update])

  useEffect(() => {
    volume(muted ? 0 : settings.volume)
    document.addEventListener('pointerdown', unlockSound, true)
    document.addEventListener('keydown', unlockSound, true)
    return () => {
      document.removeEventListener('pointerdown', unlockSound, true)
      document.removeEventListener('keydown', unlockSound, true)
    }
  }, [muted, settings.volume])
  useEffect(() => {
    window.addEventListener('pagehide', savePosition)
    return () => window.removeEventListener('pagehide', savePosition)
  }, [savePosition])

  function changeSettings(changes: Partial<Settings>) {
    const next = { ...settings, ...changes }
    setSettings(next)
    if (!writeLocal(optionsKey, next)) setFailed(true)
    volume(next.muted ? 0 : next.volume)
    if (!next.muted && (settings.muted || !settings.volume)) { unlockSound(); sound('jade') }
  }

  function show(id: Panel) {
    setPrevious(panel)
    setPanel(id)
    sound('paper')
  }
  function hide() { setPanel(previous); setPrevious(undefined) }
  function closeAll() { setPanel(undefined); setPrevious(undefined) }
  function load(save: Save) {
    closeAll()
    update(addSave(shelf, save))
    setGame(g => g + 1)
    sound('bell')
  }
  function exit() {
    savePosition()
    closeAll()
    setGame(0)
  }
  function start(fate: Fate, origin: Origin) { load(snapshot(undefined, newRun(fate, origin))) }
  function storeSlot(slot: number) {
    if (!current) return
    const slots = [...shelf.slots]
    slots[slot] = { ...current, time: Date.now(), position: world.current?.position() ?? current.position }
    update({ ...shelf, slots })
    sound('jade')
  }

  return <div className={'app' + (settings.motion ? '' : ' no-motion') + (settings.large ? ' large' : '')}>
    {game && current ? <Game key={game} save={current} world={world} settings={settings} changeSettings={changeSettings}
      paused={!!panel} openSettings={() => show('settings')} openGuide={() => show('guide')} openShelf={() => show('saves')}
      change={s => update(addSave(shelf, s))} load={load} exit={exit}/>
    : <Title hasSave={!!current} motion={settings.motion} muted={muted} preload={preload} start={start}
      resume={() => current && load(current)} openSettings={() => show('settings')} openGuide={() => show('guide')}
      openShelf={() => show(current ? 'saves' : 'gallery')} onSound={() => changeSettings({ muted: !muted, volume: settings.volume || 0.55 })}/>}
    {panel === 'settings' && <Options settings={settings} set={changeSettings} onClose={hide} guide={() => show('guide')}
      inGame={!!game} exit={exit} save={() => show('saves')}/>}
    {panel === 'guide' && <Guide onClose={hide}/>}
    {(panel === 'saves' || panel === 'gallery') && <Archive initial={panel} inGame={!!game} shelf={shelf} onClose={hide} load={load} storeSlot={storeSlot}/>}
    {failed && <div role="alert" className="storage-warning">当前浏览器无法保存进度，离开页面后可能丢失。<button onClick={() => setFailed(false)}>知道了</button></div>}
  </div>
}
