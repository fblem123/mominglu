import { useState } from 'react'
import { Activity, BookOpen, Check, ChevronRight, Compass, Feather, Footprints, Gem, History, Landmark, LockKeyhole, MessageCircle, Waves } from 'lucide-react'
import { areas, clues, fates, isPerson, keys, origins, people, plans, targetName, type Area, type Target } from '../game/story'
import { bondText, deviation, fragments, mindHint, mindStatus, openRift, riftReady, roomOf, type Run } from '../game/state'
import { sound } from '../game/sound'
import { Dialog, Divider, FateMark, InkButton, Tabs } from './Ink'

type Section='source'|'facts'|'people'|'changes'|'fate'
type BookProps={
  run:Run; initial:Section; close:()=>void; focus:(id:Target)=>void; write:()=>void; history:()=>void; change:(s:Run)=>void
}
export function Book({run,initial,close,focus,write,history,change}:BookProps){
  const [tab,setTab]=useState(initial)
  const [info,setInfo]=useState<'known'|'suggested'>('known')
  const origin=origins[run.origin]
  const mind=mindStatus(run)
  return <Dialog title="命簿" kicker={'沈清辞　·　'+fates[run.fate].name} onClose={close} className="book">
    <Tabs value={tab} items={{source:'原文',facts:'查证',people:'人物',changes:'改写',fate:'命格'}} onChange={t=>{setTab(t);sound('paper')}}/>
    <div className="pages" key={tab}>
      {tab==='source'&&<>
        <div className="page-heading"><h3><BookOpen size={20}/>{origin.source}</h3><span>卷一 · 玉盏夜宴</span></div>
        <div className="parchment">
          <blockquote className={run.rewrite?'crossed':''}>{origin.fragment}</blockquote>
          {run.rewrite?<p className="vermilion">朱批　{run.rewrite.script}</p>:<p>{origin.unknown}</p>}
        </div>
        <Divider/>
        <h4>墨雾残章</h4>
        {fragments(run).map((f,i)=><div key={i} className="fragment">
          <h4 className={f.known?'jade':'gold'}>{f.title}<small>{f.known?'已证实':f.foreseen?'先知记忆':'墨雾未散'}</small></h4>
          {f.known||f.foreseen?<p>{f.text}</p>:<div className="fog-text"><LockKeyhole size={15}/><span>查验相关线索，补全此页</span></div>}
        </div>)}
      </>}
      {tab==='facts'&&<>
        <div className="page-heading"><h3>证物 {run.clues.length} / {keys(clues).length}</h3>
          <button className="text-link" onClick={()=>setInfo(info==='known'?'suggested':'known')}>{info==='known'?'看待验证':'看已证实'}<ChevronRight size={16}/></button>
        </div>
        <p className="muted">{info==='known'?'已证实的事实，可点选重看现场。':'待验证的推测，需要实物或口供印证。'}</p>
        {!run.clues.length&&<button className="fact" onClick={()=>focus('cup')}>
          <b>从长案上的白玉盏开始</b><p>你记得她是在二更举杯的。不妨先看看杯子。</p>
        </button>}
        {run.clues.map(c=><button className="fact" key={c} onClick={()=>focus(c)}>
          <b>{clues[c].name}<small>{areas[clues[c].area].short} · {clues[c].spot}</small></b>
          <p>{info==='known'?clues[c].fact:clues[c].lead}</p>
        </button>)}
      </>}
      {tab==='people'&&keys(people).map(id=>{
        const npc=people[id],b=run.bonds[id],heard=run.mind?.who===id
        return <div className="portrait-entry" key={id}>
          <div className="portrait-row">
            <span className="character-initial" style={{color:npc.color}}>{npc.name[0]}</span>
            <div><h3>{npc.name}<small>{npc.title}</small></h3>
              <p className="muted">{bondText(b)}　信任 {b.trust}　戒心 {b.caution}</p></div>
            <button className="text-link" onClick={()=>focus(id)}><MessageCircle size={16}/>交谈</button>
          </div>
          <p>{npc.bio}</p>
          {b.chat.length>0&&<blockquote>「{b.chat.at(-1)?.reply}」</blockquote>}
          {heard&&<p className="jade">心声 · {run.mind?.line}</p>}
        </div>
      })}
      {tab==='changes'&&<>
        <div className="page-heading"><h3>剧情偏离度</h3><span>{deviation(run)}%</span></div>
        <div className="meter"><i style={{width:deviation(run)+'%'}}/></div>
        {run.rewrite?<div className="fragment">
          <h4>二更 · {plans[run.rewrite.plan].name}</h4>
          <p className="gold">{run.rewrite.script}</p>
          <p>{run.rewrite.consequence}</p>
          {run.rewrite.usedInk&&<p className="jade">执笔逆命已抵去一项未做的准备。</p>}
        </div>:<p>二更未到。可以继续探查、结交人物，或在执笔台预览改写所需的准备。</p>}
        <h4>这一夜的足迹</h4>
        {run.events.length?<ol className="timeline">
          {run.events.slice().reverse().map((line,i)=><li key={i}>{line}</li>)}
        </ol>:<p className="muted">你才刚入局，命簿上还没有新的墨迹。</p>}
      </>}
      {tab==='fate'&&<>
        <div className="fate-feature"><FateMark fate={run.fate} size={98}/>
          <div><h3>{fates[run.fate].name}</h3><p>{fates[run.fate].description}</p></div>
        </div>
        <div className="fragment">
          <h4 className={mind==='asleep'?'gold':'jade'}><Activity size={19}/>听心 · {mind==='spent'?'已用':mind==='ready'?'剩余一次':'未解锁'}</h4>
          <p>{mindHint(run)}</p>
          {run.fate==='heart'&&<ul className="conditions">
            <Condition yes={run.clues.includes('jade')}>查验水榭的裂纹灵犀玉</Condition>
            <Condition yes={!!run.flags.contradiction}>通过出示证物，识破一次言行破绽</Condition>
          </ul>}
          {run.fate==='ink'&&<ul className="conditions">
            <Condition yes={run.clues.filter(c=>clues[c].core).length>=3}>关键证物 {run.clues.filter(c=>clues[c].core).length} / 3 件</Condition>
            <Condition yes={deviation(run)>=55}>剧情偏离 {deviation(run)}% / 55%</Condition>
            <Condition yes={!!run.flags.rift}>撕开原著裂缝</Condition>
          </ul>}
          {riftReady(run)&&!run.flags.rift&&<InkButton onClick={()=>{change(openRift(run));sound('heart')}}>撕开原著</InkButton>}
          {run.mind&&<p className="jade">「{run.mind.line}」</p>}
        </div>
        <p className="muted">心声不能充作证据。不使用听心，也能走到每一种结局。</p>
      </>}
    </div>
    <div className="book-foot"><button className="text-link" onClick={history}><History size={17}/>存档与回溯</button>
      <button className="text-link" onClick={write}><Feather size={17}/>{run.rewrite?'天明定案':'执笔改写'}</button></div>
  </Dialog>
}

export function Condition({yes,children}:{yes:boolean;children:React.ReactNode}){
  return <li className={yes?'met':''}>{yes?<Check size={16}/>:<i/>}{children}</li>
}

export function Atlas({run,current,go,focus,close}:{
  run:Run;current:Area;go:(a:Area)=>void;focus:(id:Target)=>void;close:()=>void
}) {
  const [area,choose]=useState(current)
  const guests=keys(people).filter(id=>roomOf(run,id)===area)
  const items=keys(clues).filter(id=>clues[id].area===area)
  const names={dock:Waves,banquet:Landmark,gallery:Compass}
  return <Dialog title="夜宴导览" onClose={close} className="atlas" kicker={'所在 · '+areas[current].name}>
    <div className="routes">
      {keys(names).map(id=>{
        const Icon=names[id]
        return <button key={id} aria-pressed={area===id} onClick={()=>choose(id)}>
          <Icon size={27}/><span>{areas[id].name}</span>{id===current&&<i/>}
        </button>
      })}
    </div>
    <p className="muted">{areas[area].hint}</p>
    {([guests,items] as Target[][]).map((set,index)=><div className="area-targets" key={index}>
      <h4>{index===0?'书中人':'可查验 · '+items.filter(c=>run.clues.includes(c)).length+' / '+items.length}</h4>
      <div className="evidence-list">
        {set.map(id=><button key={id} className="action" onClick={()=>focus(id)}>
          {isPerson(id)?<MessageCircle size={17}/>:run.clues.includes(id)?<Check size={16} className="jade"/>:<Gem size={16}/>}
          <span>{targetName(id)}<small>{isPerson(id)?people[id].title:clues[id].spot}</small></span>
          <ChevronRight size={16}/>
        </button>)}
      </div>
    </div>)}
    <div className="center"><InkButton onClick={()=>go(area)}><Footprints size={16}/>{area===current?'回到原位':'前往'+areas[area].short}</InkButton></div>
  </Dialog>
}
