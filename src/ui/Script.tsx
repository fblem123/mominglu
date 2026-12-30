import { useState } from 'react'
import { Check, ChevronRight, Feather, History, LockKeyhole, Undo2 } from 'lucide-react'
import { deviation, type Run } from '../game/state'
import { endings, fates, keys, origins, plans, verdicts, type Plan, type Verdict } from '../game/story'
import { atRisk, planCheck, readIntent, resolve, rewrite, verdictCheck } from '../game/rewrite'
import { sound } from '../game/sound'
import { rewind, type Save } from '../game/library'
import { Dialog, Divider, InkButton, Seal } from './Ink'
import { Condition } from './Book'
import { EndingDetails } from './Library'

export function Desk({ run, close, commit }: {run:Run;close:()=>void;commit:(s:Run)=>void}) {
  const after=!!run.rewrite
  const [script,setScript]=useState('')
  const [first,chooseFirst]=useState<Plan>(()=>keys(plans).find(p=>p!=='wait'&&p!=='drink'&&planCheck(run,p).allowed)??'switch')
  const [last,chooseLast]=useState<Verdict>('save')
  const [manual,setManual]=useState(false)
  const selected=after?last:first
  const outcome=after?verdictCheck(run,last):planCheck(run,first)
  const value=after?verdicts[last]:plans[first]
  const suggestions=readIntent(script,after)
  const needsChoice=!!script.trim()&&!suggestions&&!manual
  const options=after?keys(verdicts).map(id=>({
    id,name:verdicts[id].name,check:verdictCheck(run,id),choose:()=>chooseLast(id),
  })):keys(plans).map(id=>({
    id,name:plans[id].name,check:planCheck(run,id),choose:()=>chooseFirst(id),
  }))
  const original=after?run.rewrite!.script:origins[run.origin].fragment
  function enter(line:string){
    setScript(line)
    setManual(false)
    if(after){
      const v=readIntent(line,true)
      if(v)chooseLast(v)
    }else{
      const p=readIntent(line,false)
      if(p)chooseFirst(p)
    }
  }
  function write(){
    if(!outcome.allowed||needsChoice)return
    const s=after?resolve(run,last,script):rewrite(run,first,script)
    if(s!==run){sound('ink');commit(s)}
  }

  return <Dialog title={after?'天明定案':'朱砂执笔'} kicker={after?'第二笔 · 归处':'第一笔 · 举盏'} className="desk" onClose={close}>
    <div className="writer-header">
      <span>{fates[run.fate].name}　·　偏离 {deviation(run)}%</span>
      <span>{after?'天亮后封卷':'二更后仍可探索'}</span>
    </div>
    <div className="parchment edit-sheet">
      <p className="crossed">{original}</p>
      <textarea placeholder={after?'亲笔续写结局，或选用下方行动…':'亲笔改写下一幕，或选用下方行动…'} value={script}
        maxLength={240} onChange={e=>enter(e.currentTarget.value)} aria-label="手写剧本" rows={2}/>
      <span className="count">{script.length} / 240</span>
    </div>
    <div className="strategy-grid">
      {options.map(o=><button className="strategy" aria-pressed={selected===o.id&&!needsChoice} key={o.id}
        onClick={()=>{sound('select');o.choose();setManual(true)}}>
        {o.check.allowed?selected===o.id&&!needsChoice?<Check size={16}/>:<Feather size={15}/>:<LockKeyhole size={15}/>}{o.name}
      </button>)}
    </div>
    {needsChoice?<p className="danger">没能辨明笔意。请在上方点选与文字相符的行动，命簿会保留你的原句。</p>
      :<div className="ruling" aria-live="polite">
        <h4>{script.trim()?(manual?'指定行动':'识别为'):'将要写下'} · {value.name}</h4>
        <p>{value.line}</p>
        {!after&&<p className="muted">{plans[first].brief}</p>}
        {outcome.tests.length>0&&<ul className="conditions">{outcome.tests.map(([name,met])=><Condition key={name} yes={met}>{name}</Condition>)}</ul>}
        {outcome.usedInk&&<p className="jade">执笔逆命 · 朱砂可以补足上述准备，仍可落笔。</p>}
        {!outcome.allowed&&<p className="danger">条件未齐。可先回到现场，或换一种行动。</p>}
        {after&&last==='seal'&&atRisk(run)&&<p className="danger">仍有人身中剧毒。此刻封笔将无法救回性命。</p>}
        {!after&&first==='drink'&&run.flags.swap&&<p className="jade">你先前已换成清茶。即使代饮，也不会中毒。</p>}
      </div>}
    <div className="row spread desk-bottom">
      <button className="text-link" onClick={close}>继续调查</button>
      <InkButton className="compact" disabled={!outcome.allowed||needsChoice} onClick={write}>
        {after?'落笔定局':'落笔改写'}
      </InkButton>
    </div>
  </Dialog>
}

export function Bell({ run, proceed }: { run:Run; proceed:()=>void }){
  const s=run.rewrite!
  return <div className="moment" role="dialog" aria-label="二更已至">
    <div className="moment-page">
      <Divider>二更已至</Divider>
      <h2>{s.scene}</h2>
      <p>{s.consequence}</p>
      <p className={atRisk(run)?'danger':'gold'}>{atRisk(run)?'天亮前找到春桃，问她要一瓶解毒丹。':s.danger?'你手中的解毒丹终于派上了用场。':'你仍可在天亮前调查，或执笔定案。'}</p>
      <button className="text-link" onClick={proceed}>继续探索<ChevronRight size={18}/></button>
    </div>
  </div>
}

export function End({save,load,exit}: {save:Save;load:(s:Save)=>void;exit:()=>void}){
  const end=save.run.resolution!.ending
  const [details,setDetails]=useState(false)
  return <section className="end-scene">
    <div className="end-open">
      <div className="end-top"><Seal>终</Seal><span>玉盏夜宴　·　结局{['一','二','三','四','五','六'][keys(endings).indexOf(end)]}</span></div>
      <h2>{endings[end].name}</h2>
      <Divider/>
      <p className="ending-motto">{endings[end].motto}</p>
      <p>{endings[end].text}</p>
      <div className="end-reason"><h4>此局因果</h4><p>{save.run.resolution!.reason}</p><p className="jade">{save.run.resolution!.lead}</p></div>
      <button className="text-link" onClick={()=>setDetails(true)}><History size={17}/>对照原文与改写</button>
      <div className="end-actions">
        {save.beforeBell&&<InkButton onClick={()=>load(rewind(save,'beforeBell'))}>回到二更前</InkButton>}
        {save.beforeDawn&&<InkButton secondary onClick={()=>load(rewind(save,'beforeDawn'))}>重选结局</InkButton>}
      </div>
      <button className="text-link" onClick={exit}><Undo2 size={16}/>返回封面</button>
    </div>
    {details&&<Dialog title={endings[end].name} onClose={()=>setDetails(false)}>
      <EndingDetails run={save.run}/>
    </Dialog>}
  </section>
}
