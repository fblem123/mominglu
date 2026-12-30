import banquet from '../art/banquet.webp'
import gallery from '../art/gallery.webp'
import dock from '../art/dock.webp'
import { type RefObject, type PointerEvent, useCallback, useEffect, useRef, useState } from 'react'
import {
  Activity, BookOpen, Check, ChevronDown, Compass, Eye, Feather, Footprints, Gem, MapPin, MessageCircle,
  Mouse, ScrollText, Settings as Cog, UserRound,
} from 'lucide-react'
import { type Save, type Settings, snapshot } from '../game/library'
import { type Area, type Target, areas, clues, isPerson, keys, origins, people, targetName } from '../game/story'
import { discover, mindStatus, riftReady, roomOf, type Run } from '../game/state'
import { atRisk } from '../game/rewrite'
import { sound } from '../game/sound'
import type { World } from '../world/World'
import { Atlas, Book } from './Book'
import { Dialogue, Inspection } from './Encounter'
import { Divider, IconButton, Lotus, Seal } from './Ink'
import { Bell, Desk, End } from './Script'
import './game.css'

export interface GameProps {
  save: Save
  world: RefObject<World | null>
  settings: Settings
  changeSettings: (s: Partial<Settings>) => void
  paused: boolean
  openSettings: () => void
  openGuide: () => void
  openShelf: () => void
  change: (s: Save) => void
  load: (s: Save) => void
  exit: () => void
}
type Overlay='atlas'|'book'|'desk'|'fate'|'bell'
const ids=[...keys(people),...keys(clues)]
function Joystick({ world }:Pick<GameProps,'world'>) {
  const knob=useRef<HTMLSpanElement>(null)
  const active=useRef<number|undefined>(undefined)
  const update=(e:PointerEvent<HTMLDivElement>)=>{
    if(e.pointerId!==active.current)return
    const area=e.currentTarget.getBoundingClientRect()
    const dx=e.clientX-area.left-area.width/2,dy=e.clientY-area.top-area.height/2
    const norm=Math.max(30,Math.hypot(dx,dy))
    const x=dx/norm,y=dy/norm
    knob.current!.style.transform='translate('+x*29+'px,'+y*29+'px)'
    world.current?.joystick(x,-y)
  }
  const release=()=>{
    world.current?.joystick(0,0)
    active.current=undefined
    knob.current!.style.transform=''
  }
  return <div className="joystick" aria-label="移动摇杆" onPointerDown={e=>{
    active.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);update(e)
  }} onPointerMove={update} onLostPointerCapture={release} onPointerUp={release} onPointerCancel={release}>
    <span ref={knob}><Footprints size={19}/></span>
  </div>
}

// The stills are captured from the same 3D scene. Keep all story actions available
// even in browsers that block WebGL or lose the rendering context mid-chapter.
function Still({area,run,interact,retry}: {area:Area;run:Run;interact:(t:Target)=>void;retry:()=>void}){
  return <div className="still" style={{backgroundImage:'url('+({banquet,gallery,dock})[area]+')'}}>
    <div className="still-content">
      <p>兼容模式 · 当前浏览器无法渲染 3D <button className="text-link" onClick={retry}>重试</button></p>
      <div>{ids.filter(id=>roomOf(run,id)===area).map(id=><button className="scene-button" key={id} onClick={()=>interact(id)}>
        {isPerson(id)?<MessageCircle size={16}/>:<Gem size={16}/>}{targetName(id)}
      </button>)}</div>
    </div>
  </div>
}

function objective(s:Run) {
  if(s.rewrite) {
    if(atRisk(s))return '去东廊向春桃求药，赶在天亮前救人。'
    if(s.flags.witness||s.flags.caught)return '人证已在。拿到密信与账页，便能重翻旧案。'
    return '举盏之夜已经改变。继续寻找人证，或落笔定案。'
  }
  if(s.fate==='ink'&&riftReady(s)&&!s.flags.rift)return '命簿上出现了一道裂缝。打开「命格」，尝试破妄。'
  if(s.flags.swap||s.flags.protect||s.flags.delivered||s.flags.light||s.flags.boat)return '你已经改变了现场。可以继续搜证，或执笔改写二更。'
  if(s.clues.includes('cup'))return '将白玉盏出示给阿梨，或对照青瓷酒壶。'
  if(s.clues.includes('jade')&&!s.flags.contradiction)return '留意人物的说法，拿出与之相悖的证物。'
  return '查验长案上的白玉盏，阻止阿梨在二更遇害。'
}

export function Game({save,world,settings,changeSettings,paused,openSettings,openGuide,openShelf,change,load,exit}:GameProps) {
  const {run}=save
  const [area,setArea]=useState<Area>('banquet')
  const [overlay,setOverlay]=useState<Overlay>()
  const [focus,setFocus]=useState<Target>()
  const [status,setStatus]=useState<'loading'|'active'|'still'>('loading')
  const [attempt,retry]=useState(0)
  const [intro,setIntro]=useState(!run.events.length&&!run.rewrite)
  const [toast,setToast]=useState('')
  const [bellReady,setBellReady]=useState(false)
  const canvas=useRef<HTMLCanvasElement>(null)
  const labels=useRef<HTMLDivElement>(null)
  const timer=useRef<number|undefined>(undefined)
  const moved=useRef(false)
  const showHud=!focus&&!overlay&&!run.resolution&&status!=='loading'
  const locked=paused||!!overlay&&overlay!=='bell'||!!run.resolution
  const notice=useCallback((s:string)=>{
    clearTimeout(timer.current)
    setToast(s)
    timer.current=window.setTimeout(()=>setToast(''),2700)
  },[])
  function update(s:Run) {
    if(s===run)return
    change(snapshot(save,s,world.current?.position()??save.position))
    if(mindStatus(s)==='ready'&&mindStatus(run)==='asleep'&&!focus)notice('灵犀共振 · 已解锁一次听心')
  }
  function toggleCamera() {
    if(status==='still'){notice('3D 视角不可用，请重试渲染');return}
    changeSettings({third:!settings.third})
    notice(settings.third?'第一人称':'第三人称')
    sound('select')
  }
  function travel(id:Area){
    setFocus(undefined);setOverlay(undefined);setIntro(false)
    if(world.current)world.current.travel(id)
    else setArea(id)
    sound('paper')
  }
  function interact(id:Target){
    if(run.resolution)return
    if(roomOf(run,id)!==area)travel(roomOf(run,id))
    setOverlay(undefined)
    setFocus(id);setToast('');setIntro(false)
    if(!isPerson(id)){
      update(discover(run,id))
      sound('jade')
    } else {
      sound('talk')
      world.current?.say(id,people[id].hello)
    }
  }
  function commit(s:Run) {
    update(s)
    setIntro(false)
    setFocus(undefined)
    if(s.resolution) {setOverlay(undefined);sound('bell')}
    else {
      setBellReady(false)
      setOverlay('bell')
      if(!world.current)setArea(s.rewrite?.plan==='boat'?'dock':s.flags.caught?'gallery':'banquet')
    }
  }
  function open(panel: Overlay) {
    setToast('')
    setOverlay(panel)
    sound('paper')
  }
  const close=()=>{setOverlay(undefined);setFocus(undefined)}
  const latest=useRef({interact,run,settings,locked,focus,save})
  latest.current={interact,run,settings,locked,focus,save}

  useEffect(()=>{
    const controller=new AbortController()
    const initial=latest.current
    const {signal}=controller
    const unavailable=()=>{
      if(signal.aborted)return
      controller.abort()
      world.current?.destroy()
      world.current=null
      setStatus('still')
    }
    import('../world/World').then(({createWorld})=>{
      if(signal.aborted)return
      const props=latest.current
      return createWorld(canvas.current!,labels.current!,props.run,props.settings,props.save.position,signal,{
        interact:id=>latest.current.interact(id),area:setArea,notice,
        moved:()=>{if(!moved.current){setIntro(false);moved.current=true}},
        lost:unavailable,
      })
    }).then(w=>{
      if(!w)return
      if(signal.aborted){w.destroy();return}
      world.current=w
      const props=latest.current
      if(props.run!==initial.run||props.settings!==initial.settings)w.sync(props.run,props.settings)
      w.pause(props.locked)
      if(props.focus)w.show(props.focus)
      setStatus('active')
    }).catch(error=>{
      if(!signal.aborted){
        console.warn('3D 水榭无法启动，已切换为兼容模式。',error)
        unavailable()
      }
    })
    return ()=>{
      clearTimeout(timer.current)
      controller.abort()
      world.current?.destroy()
      world.current=null
    }
  },[attempt,world,notice])

  useEffect(()=>world.current?.sync(run,settings),[run,settings,world])
  useEffect(()=>world.current?.show(focus??null),[focus,world])
  useEffect(()=>world.current?.pause(locked),[locked,world])
  useEffect(()=>{
    if(overlay!=='bell')return
    sound('bell')
    const timer=window.setTimeout(()=>setBellReady(true),settings.motion?850:0)
    return ()=>clearTimeout(timer)
  },[overlay,settings.motion])
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{
      if(paused||e.ctrlKey||e.altKey||e.metaKey||e.repeat||run.resolution||document.querySelector('dialog[open]'))return
      if(e.code==='Escape'){
        if(overlay==='bell'&&!bellReady)return
        if(overlay||focus)close()
        else if(status!=='loading')openSettings()
        return
      }
      if(!showHud||e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement)return
      switch(e.code){
        case 'KeyE':world.current?.use();break
        case 'KeyV':toggleCamera();break
        case 'KeyB':open('book');break
        case 'KeyM':open('atlas');break
        case 'KeyR':open('desk');break
        default:return
      }
      e.preventDefault()
    }
    window.addEventListener('keydown',key)
    return ()=>window.removeEventListener('keydown',key)
  })
  const skill=mindStatus(run)
  const copy=origins[run.origin]
  return <main className={'game'+(run.rewrite?' second-act':'')+(focus?' focused':'')+(status==='still'?' compatibility':'')}>
    <canvas key={attempt} ref={canvas} className="world" aria-label="玉盏夜宴 · 拖动环顾，点击地面行走"/>
    {status==='still'&&<Still run={run} area={area} interact={interact} retry={()=>{setStatus('loading');retry(v=>v+1)}}/>}
    <div className="world-vignette"/>
    <div ref={labels} className="markers" style={{visibility:showHud&&status==='active'?'visible':'hidden'}}>
      {ids.map(id=>{
        const person=isPerson(id)
        const done=!person&&run.clues.includes(id)
        return <button className={'pin '+(person?'npc':'item')+(done?' noted':'')} key={id} data-pin={id}
          onClick={()=>interact(id)} aria-label={person?'与'+people[id].name+'交谈':'查验'+clues[id].name}>
          {person?<span className="npc-label"><MessageCircle size={15}/>{people[id].name}</span>
            :<><span className="pin-diamond">{done?<Check size={11}/>:<i/>}</span>
              <span className="pin-label">{done?'重看':'查验'}{clues[id].name}<kbd>E</kbd></span></>}
        </button>
      })}
    </div>
    {status==='loading'&&!run.resolution&&<div className="loading">
      <Divider><Lotus size={38}/></Divider>
      <h2>玉盏夜宴</h2><p>{copy.fragment}</p><span>正在入局</span>
    </div>}
    {showHud&&<>
      <header className="hud">
        <button className="location" onClick={()=>open('atlas')} aria-label={'夜宴导览，当前位于'+areas[area].name}>
          <Seal>壹</Seal>
          <div><h1>玉盏夜宴</h1><span><MapPin size={14}/>{areas[area].name} · {run.rewrite?'二更后':'二更前'}<ChevronDown size={14}/></span></div>
        </button>
        <div className="hud-right">
          {(skill==='ready'||(riftReady(run)&&!run.flags.rift))&&<button className="scene-button mind-hud" onClick={()=>open('fate')}>
            <Activity size={18}/>{skill==='ready'?'听心 · 1':'破妄'}</button>}
          <button className="scene-button book-button" onClick={()=>open('book')}><BookOpen size={21}/>命簿</button>
          {status==='active'&&<IconButton label={settings.third?'切换第一人称':'切换第三人称'} onClick={toggleCamera}>
            {settings.third?<Eye/>:<UserRound/>}</IconButton>}
          <IconButton label="设置" onClick={openSettings}><Cog/></IconButton>
        </div>
      </header>
      <div className="ground-hint">
        <div className="remember">
          <button onClick={()=>open(intro?'book':'atlas')} className="utterance">
            <span>{intro?<ScrollText size={17}/>:<Compass size={17}/>}
              {intro?copy.source:run.rewrite?'天明之前':'今夜所求'}</span>
            <p>{intro?'“'+copy.fragment+'”':objective(run)}</p>
          </button>
          <button className="controls-hint" onClick={openGuide} aria-label="游玩指引">
            <span><kbd>W A S D</kbd> 移动</span><span><Mouse size={16}/>拖动环顾</span><span><kbd>E</kbd>互动</span>
          </button>
        </div>
        <div className="pen-area">
          <button className="quill" onClick={()=>open('desk')}><Feather size={20}/>{run.rewrite?'天明定案':'执笔改写'}</button>
          <button className="map-link" onClick={()=>open('atlas')}><Compass size={16}/>夜宴导览</button>
        </div>
      </div>
      {status==='active'&&<Joystick world={world}/>}
    </>}
    {toast&&<div className="toast" role="status">{toast}</div>}
    {focus&&(isPerson(focus)?<Dialogue id={focus} run={run} change={update} onClose={close} animate={line=>world.current?.say(focus,line)}/>
      :<Inspection id={focus} run={run} change={update} onClose={close}/>)}
    {overlay==='atlas'&&<Atlas run={run} current={area} go={travel} focus={interact} close={close}/>}
    {(overlay==='book'||overlay==='fate')&&<Book run={run} initial={overlay==='book'?'source':'fate'} close={close}
      focus={interact} change={update} write={()=>open('desk')} history={()=>{close();openShelf()}}/>}
    {overlay==='desk'&&<Desk run={run} close={close} commit={commit}/>}
    {overlay==='bell'&&bellReady&&<Bell run={run} proceed={close}/>}
    {run.resolution&&<End save={save} load={load} exit={exit}/>}
  </main>
}
