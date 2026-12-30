import { useState } from 'react'
import { BookMarked, Check, ChevronRight, History, LockKeyhole, Maximize, Minimize, Save as SaveIcon } from 'lucide-react'
import { areas, endings, fates, keys, origins, type Ending } from '../game/story'
import type { Save, Settings, Shelf } from '../game/library'
import type { Run } from '../game/state'
import { Dialog, Divider, InkButton, Lotus, Tabs } from './Ink'

export function Prompt({ title, message, confirm, onClose, onConfirm }: {
  title: string; message: string; confirm: string; onClose: () => void; onConfirm: () => void
}) {
  return <Dialog title={title} onClose={onClose} className="small-dialog">
    <p>{message}</p>
    <div className="row spread"><button className="text-link" onClick={onClose}>取消</button>
      <InkButton className="compact" onClick={onConfirm}>{confirm}</InkButton></div>
  </Dialog>
}

function Toggle({ active, change, label }: { active: boolean; change: (v: boolean) => void; label: string }) {
  return <button className="toggle" role="switch" aria-label={label} aria-checked={active} onClick={() => change(!active)}><span/></button>
}

export function Options({ settings, set, onClose, inGame, guide, exit, save }: {
  settings: Settings; set: (s: Partial<Settings>) => void; onClose: () => void; inGame: boolean
  guide: () => void; exit: () => void; save: () => void
}) {
  const [full, setFull] = useState(!!document.fullscreenElement)
  const [failed, setFailed] = useState(false)
  async function toggleFull() {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen()
      else await document.exitFullscreen()
      setFull(!!document.fullscreenElement)
    } catch { setFailed(true) }
  }
  return <Dialog title="设置" onClose={onClose} className="settings">
    <div className="setting-row"><span>环境与音效</span>
      <input aria-label="音量" type="range" min={0} max={100} step={1} value={Math.round(settings.volume * 100)}
        onChange={e => set({ volume: Number(e.currentTarget.value) / 100, muted: false })}/>
      <Toggle label="声音" active={!settings.muted && !!settings.volume} change={v => set({ muted: !v, volume: settings.volume || 0.55 })}/>
    </div>
    <div className="setting-row"><span>画面精度</span>
      <Tabs value={settings.quality} items={{ low: '流畅', auto: '自动', high: '精细' }} onChange={quality => set({ quality })}/>
    </div>
    {([['markers', '场景标记'], ['third', '第三人称视角'], ['motion', '运镜与飘花'], ['large', '放大正文']] as const).map(([id, label]) =>
      <div className="setting-row" key={id}>{label}<Toggle label={label} active={settings[id]} change={val => set({ [id]: val })}/></div>)}
    {document.fullscreenEnabled && <div className="setting-row">全屏显示
      <button className="text-link" onClick={toggleFull}>{full ? <Minimize size={18}/> : <Maximize size={18}/>}{full ? '退出全屏' : '进入全屏'}</button></div>}
    {failed && <p className="muted">当前窗口不允许全屏显示。</p>}
    <div className="row spread"><button className="text-link" onClick={guide}>游玩指引</button>
      {inGame && <><button className="text-link" onClick={save}>存档与回溯</button>
        <button className="text-link" onClick={exit}>返回封面</button></>}
    </div>
  </Dialog>
}

export function Guide({ onClose }: { onClose: () => void }) {
  const [tab, change] = useState<'how' | 'story'>('how')
  return <Dialog title="游玩指引" onClose={onClose} className="guide">
    <Tabs items={{ how: '操作', story: '改命之道' }} value={tab} onChange={change}/>
    {tab === 'how' ? <>
      <h3>环顾与行走</h3>
      <p>按住画面拖动环顾，点击地面行走，也可用左下角摇杆。点击人物、证物或上方标记，就能靠近交谈或查验。</p>
      <div className="keymap">{[
        ['W A S D', '行走'], ['方向键', '环顾'], ['E', '与焦点互动'], ['V', '切换视角'], ['M', '场景导览'],
        ['B', '查看命簿'], ['R', '执笔改写'], ['Esc', '收起或设置'],
      ].map(([key, label]) => <div key={key}><kbd>{key}</kbd>{label}</div>)}</div>
      <h3>找不到线索时</h3>
      <p>点场景名打开导览，选择地点或人物可直接前往。水榭最适合从中间的白玉盏开始。</p>
      <p className="muted">{keys(areas).map(id => areas[id].name).join('　·　')}</p>
    </> : <>
      <h3>一、先辨真伪</h3><p>你是被冤的沈清辞。二更前任意探索，时间只随落笔推进。查到的事实会补全原文。拿证物对质，比一味追问更有用。</p>
      <h3>二、听心有缘</h3><p>灵犀命格须找到裂纹灵犀玉，再凭实物识破谎言。执笔命格可挑战破妄。先知命格不能听心。所有结局都能靠证物与行动达成。</p>
      <h3>三、两次落笔</h3><p>先改写二更举盏，再决定天明后的去向。你可以自己写台词和剧本，系统会按本地剧情规则识别意图。落笔前可手动选择对应行动。</p>
      <h3>四、回身再选</h3><p>进度自动保存在当前浏览器。可另存三份手动存档，或在结局处回到两次落笔前。清除网站数据会移除本机进度。</p>
    </>}
  </Dialog>
}

export function EndingDetails({ run }: { run: Run }) {
  const result = run.resolution!
  const ending = endings[result.ending]
  return <div className="ending-detail">
    <Divider><Lotus/></Divider>
    <p className="ending-motto">{ending.motto}</p>
    <p>{ending.text}</p>
    <div className="end-record">
      <h4>{origins[run.origin].source}</h4>
      <p className="old-line">{origins[run.origin].fragment}</p>
      <h4>你的落笔</h4>
      <p>{run.rewrite?.script}</p><p>{result.script}</p>
      <h4>因果</h4>
      <p>{result.reason}</p>
      <p className="jade">{result.lead}</p>
    </div>
  </div>
}

export function Archive({ shelf, onClose, inGame, load, storeSlot, initial }: {
  shelf: Shelf; onClose: () => void; inGame: boolean; load: (s: Save) => void
  storeSlot: (slot: number) => void; initial: 'saves' | 'gallery'
}) {
  const [tab, change] = useState(initial)
  const [entry, setEntry] = useState<Ending>()
  const [confirm, setConfirm] = useState<{ slot: number } | { save: Save }>()
  const [saved, setSaved] = useState(-1)
  function save(i: number) { storeSlot(i); setSaved(i); setConfirm(undefined) }
  if (entry) return <Dialog title={endings[entry].name} onClose={() => setEntry(undefined)} back>
    <EndingDetails run={shelf.endings[entry]!.run}/>
    <button className="text-link" onClick={() => setConfirm({ save: shelf.endings[entry]! })}><History size={17}/>回到此结局，选择分歧</button>
    {confirm && 'save' in confirm && <ConfirmLoad onCancel={() => setConfirm(undefined)} onConfirm={() => load(confirm.save)}/>}
  </Dialog>
  return <Dialog title="前尘录" onClose={onClose} className="archive">
    <Tabs value={tab} items={{ saves: '存档', gallery: '命途图鉴' }} onChange={change}/>
    {tab === 'gallery' ? <>
      <p className="muted">玉盏夜宴　·　已收录 {keys(shelf.endings).length} / {keys(endings).length} 种结局</p>
      <div className="end-grid">
        {keys(endings).map((id, index) => <button key={id} disabled={!shelf.endings[id]} onClick={() => setEntry(id)}>
          <span className="end-no">其{['一','二','三','四','五','六'][index]}</span>
          {shelf.endings[id] ? <><Lotus/><h3>{endings[id].name}</h3></> : <><LockKeyhole size={22}/><span>未揭晓</span></>}
        </button>)}
      </div>
      <p className="muted">走完一次夜宴，可在这里重读结局，回到落笔前重新选择。</p>
    </> : <>
      {[shelf.auto, ...shelf.slots].map((s, i) => <div key={i} className="slot">
        <BookMarked size={24}/>
        <div className="slot-info"><h4>{!i ? '自动存档' : '存档 ' + ['','壹','贰','叁'][i]}</h4>
          {s ? <>
            <p>{fates[s.run.fate].name} · {s.run.resolution ? endings[s.run.resolution.ending].name : s.run.rewrite ? '二更后' : '二更前'} · {s.run.clues.length} 件证物</p>
            <small>{new Date(s.time).toLocaleString('zh-CN', { hour12: false })}</small>
          </> : <p className="muted">尚未落笔</p>}
        </div>
        <div className="slot-buttons">
          {inGame && i > 0 && <button className="text-link" onClick={() => s ? setConfirm({ slot: i - 1 }) : save(i - 1)}>
            {saved === i - 1 ? <Check size={16}/> : <SaveIcon size={16}/>}保存
          </button>}
          {s && <button className="text-link" onClick={() => !i ? load(s) : setConfirm({ save: s })}>读取<ChevronRight size={16}/></button>}
        </div>
      </div>)}
      <p className="muted">存档仅保存在当前浏览器。进入夜宴后可手动留存三个分支。</p>
    </>}
    {confirm && ('slot' in confirm
      ? <Prompt title="替换这份存档？" message="此手动存档将被当前进度覆盖，其余存档保留。" confirm="确认替换" onClose={() => setConfirm(undefined)} onConfirm={() => save(confirm.slot)}/>
      : <ConfirmLoad onCancel={() => setConfirm(undefined)} onConfirm={() => load(confirm.save)}/>)}
  </Dialog>
}

function ConfirmLoad({ onCancel, onConfirm }: { onCancel: () => void; onConfirm: () => void }) {
  return <Prompt title="读取这段前尘？" message="读取后将更新自动存档，其他手动存档与图鉴不会改变。" confirm="确认读取" onClose={onCancel} onConfirm={onConfirm}/>
}
