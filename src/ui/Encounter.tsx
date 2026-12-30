import { useState } from 'react'
import { Activity, Archive, Brain, Check, CheckCircle2, ChevronRight, Eye, History, LockKeyhole, MoonStar, Send, X } from 'lucide-react'
import { clues, keys, people, type Clue, type Person } from '../game/story'
import { bondText, listen, mindHint, mindStatus, preparations, prepare, type Preparation, type Run } from '../game/state'
import { sound } from '../game/sound'
import { choices, opening, speak, type Say } from '../game/dialogue'
import { Dialog, Divider, IconButton, InkButton, Seal } from './Ink'

type EncounterProps = { run: Run; change: (s: Run) => void; onClose: () => void }

export function Inspection({ run, id, change, onClose }: EncounterProps & { id: Clue }) {
  const item=clues[id]
  const actions=keys(preparations).filter(a=>preparations[a].clue===id)
  const done=actions.find(a=>run.flags[a])
  const available=run.rewrite?[]:actions.filter(a=>!run.flags[a]&&!(a==='hidden'&&run.flags.delivered))
  function act(action:Preparation){
    sound(action==='hidden'||action==='delivered'?'paper':'jade')
    change(prepare(run,action))
  }
  return <section className="inspection" role="dialog" aria-label={item.name}>
    <div className="glass-sheet">
      <header className="sheet-heading"><span className="kicker"><Eye size={16}/>{item.spot}</span>
        <IconButton label="关闭查验" onClick={onClose} className="close"><X/></IconButton>
      </header>
      <h2>{item.name}</h2>
      <p className="look">{item.look}</p>
      <blockquote className="observation"><span><CheckCircle2 size={16}/>已记入命簿</span>{item.fact}</blockquote>
      {done?<p className="jade">{preparations[done].event}</p>:<p className="lead">{item.lead}</p>}
      {available.length>0&&<div className="action-stack">
        {available.map(a=><button className="action" key={a} onClick={()=>act(a)}>{preparations[a].label}<ChevronRight size={18}/></button>)}
      </div>}
      <button onClick={onClose} className="text-link return-link">收起，继续探索<ChevronRight size={17}/></button>
    </div>
  </section>
}

type Mode='show'|'mind'|'record'
export function Dialogue({ run, id, change, onClose, animate }: EncounterProps & { id: Person; animate: (s:string)=>void }) {
  const npc=people[id],bond=run.bonds[id]
  const [overlay,setOverlay]=useState<Mode>()
  const [text,setText]=useState('')
  const [reading,setReading]=useState(false)
  const [current,setCurrent]=useState(()=>opening(run,id))
  const [last,setLast]=useState('')
  const [feedback,setFeedback]=useState('')
  const [typing,setTyping]=useState(false)
  const mind=mindStatus(run)
  const collapsed=id==='ali'&&run.rewrite?.danger==='ali'&&!run.flags.remedy
  const thought=run.mind?.who===id?run.mind.line:undefined
  function respond(what:Say) {
    const next=speak(run,id,what)
    if(run===next)return
    const relationship=next.bonds[id]
    const statement=relationship.chat.at(-1)!
    const info=[]
    if(mindStatus(next)==='ready'&&mind!=='ready'){
      info.push('灵犀共振 · 听心已解锁')
      sound('heart')
    }else{
      if(!run.flags.contradiction&&next.flags.contradiction)info.push('识破破绽')
      if(!run.flags.remedy&&next.flags.remedy)info.push('取得解毒丹')
      if(!run.flags.witness&&next.flags.witness)info.push('证人已就绪')
      if(!run.flags.guard&&next.flags.guard)info.push('夜巡已布防')
      if(!run.flags.boat&&next.flags.boat)info.push('西渡已有接应')
      if(!run.flags.protect&&next.flags.protect)info.push('护人之约')
      if(relationship.trust!==bond.trust)info.push('信任 '+(relationship.trust>bond.trust?'+':'')+(relationship.trust-bond.trust))
      if(relationship.caution!==bond.caution)info.push('戒心 '+(relationship.caution>bond.caution?'+':'')+(relationship.caution-bond.caution))
      sound('talk')
    }
    setText('')
    setTyping(false)
    setCurrent(statement.reply)
    setLast(statement.you)
    setFeedback(info.join('　'))
    setOverlay(undefined)
    change(next)
    animate(statement.reply)
  }

  function hear(believe:boolean) {
    const s=listen(run,id,believe)
    if(s!==run){
      change(s);setReading(true);sound('heart')
      setFeedback(believe?'你选择了相信　信任增加':'你保留了怀疑')
    }
    setOverlay(undefined)
  }
  function open(o:Mode){setOverlay(o);sound('paper')}
  return <div className={'encounter'+(reading?' listening':'')} style={{'--actor':npc.color} as React.CSSProperties}>
    <div className="talk-tools">
      <button className="scene-button" onClick={()=>open('record')}><History size={17}/>对话记录</button>
      <button className="scene-button" onClick={onClose}>离开<X size={18}/></button>
    </div>
    {reading&&thought&&<button className="thought" onClick={()=>setReading(false)} aria-label="收起心声">
      <span><Activity size={19}/>{npc.name}的心声<X size={17}/></span>
      <q>{thought}</q>
    </button>}
    <section className="dialogue" role="dialog" aria-label={'与'+npc.name+'对话'}>
      <div className="speech">
        <header>
          <h2>{npc.name}</h2>
          <span className="npc-title">{npc.title}</span>
          <span className="relation">{bondText(bond)} · 信任 {bond.trust}</span>
        </header>
        {last&&<p className="said" title={last}>你说　{last}</p>}
        <p className="line" key={current} aria-live="polite">{current}</p>
        {feedback&&<div className="feedback">{feedback}</div>}
        {!collapsed&&<div className="talk-submit">
          <button type="button" className="text-link" onClick={()=>open('show')}><Archive size={17}/>出示证物</button>
          <button type="button" className={'text-link heart-button '+mind} onClick={()=>{
            if(thought)setReading(!reading);else open('mind')
          }}>
            {mind==='asleep'?<LockKeyhole size={16}/>:<Activity size={18}/>}
            {thought?'回听心声':mind==='spent'?'听心已用':mind==='ready'?'听心 · 1':'听心'}
          </button>
          <button className="text-link free-toggle" onClick={()=>setTyping(!typing)}><Send size={16}/>{typing?'收起':'自由说话'}</button>
        </div>}
      </div>
      {!collapsed?<div className="replies">
        {!typing&&choices(run,id).map((option,i)=>
          <button key={option.ask} className={'answer'+(option.done?' visited':'')} onClick={()=>respond({topic:i})}>
            <span className="choice-num">{option.done?<Check size={15}/>:['一','二','三'][i]}</span>
            {option.ask}<ChevronRight size={16}/>
          </button>)}
        <form className={'free-talk'+(typing?' typing':'')} onSubmit={e=>{e.preventDefault();respond({text})}}>
          <input key={typing?'editing':'rest'} autoFocus={typing} placeholder={'对'+npc.name+'说些什么…'} aria-label="自由输入台词" maxLength={120} value={text}
            onChange={e=>setText(e.currentTarget.value)}/>
          <button aria-label="说出这句话" type="submit" disabled={!text.trim()}><Send size={18}/></button>
        </form>
      </div>:<div className="replies"><p>她已无力应答。去东廊找春桃，或许还有一线生机。</p>
        <InkButton onClick={onClose}>去找解药</InkButton></div>}
    </section>
    {overlay==='show'&&<Dialog title="出示证物" onClose={()=>setOverlay(undefined)} kicker={'请'+npc.name+'辨认'}>
      {run.clues.length?<div className="evidence-list">
        {run.clues.map(c=><button className="action" key={c} onClick={()=>respond({evidence:c})}>
          <span>{clues[c].name}<small>{clues[c].spot}</small></span>
          {run.interactions.includes(id+'/show/'+c)?<Check size={18}/>:<ChevronRight size={18}/>}
        </button>)}
      </div>:<p>你还没有查验过证物。回到水榭长案前，先看一眼白玉盏。</p>}
    </Dialog>}
    {overlay==='mind'&&<Dialog title={mind==='asleep'?'心门未启':mind==='spent'?'机缘已尽':'听见心声'} onClose={()=>setOverlay(undefined)} className="small-dialog">
      <Divider><MoonStar size={28}/></Divider>
      <p>{mindHint(run)}</p>
      {mind==='ready'&&<>
        <p>本卷还可听心 <b className="jade">1 次</b>。你愿意先相信{npc.name}吗？信任会拉近你们的关系。无论选择哪一种，都会消耗本次机会。</p>
        <div className="action-stack"><button className="action" onClick={()=>hear(true)}><Brain size={18}/>相信并听心<ChevronRight size={17}/></button>
          <button className="action" onClick={()=>hear(false)}>存疑并听心<ChevronRight size={17}/></button></div>
      </>}
    </Dialog>}
    {overlay==='record'&&<Dialog title="对话记录" onClose={()=>setOverlay(undefined)} kicker={npc.title+' · '+npc.name}>
      <p className="muted">{npc.bio}</p>
      {bond.chat.length?bond.chat.slice().reverse().map((msg,i)=><div key={i} className="transcript">
        <p className="gold"><Seal>{msg.after?'后':'前'}</Seal>你　{msg.you}</p>
        <p>{npc.name}　{msg.reply}</p>
      </div>):<p>{current}</p>}
    </Dialog>}
  </div>
}
