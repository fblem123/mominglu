import { targetArea, type Area, type Target, type Clue, type Ending, type Fate, type Origin, type Person, type Plan, type Verdict, clues, keys, people } from './story'

export type Flag = 'protect' | 'swap' | 'light' | 'delivered' | 'hidden' | 'guard' | 'boat' |
  'promise' | 'bargain' | 'witness' | 'remedy' | 'confession' | 'caught' | 'rift' | 'contradiction'
export type Statement = { you: string; reply: string; after: boolean }
export type Relationship = { trust: number; caution: number; chat: Statement[] }
export type Rewrite = {
  plan: Plan
  script: string
  usedInk: boolean
  scene: string
  consequence: string
  danger: 'ali' | 'self' | null
}
export type Resolution = { verdict: Verdict; script: string; ending: Ending; reason: string; lead: string }
export type Run = {
  origin: Origin
  fate: Fate
  clues: Clue[]
  flags: Partial<Record<Flag, true>>
  bonds: Record<Person, Relationship>
  interactions: string[]
  events: string[]
  mind?: { who: Person; line: string; believe: boolean }
  rewrite?: Rewrite
  resolution?: Resolution
}

export function newRun(fate: Fate, origin: Origin): Run {
  return {
    origin, fate, clues: [], flags: {}, interactions: [], events: [],
    bonds: Object.fromEntries(keys(people).map(id => [id, {
      trust: id === 'ali' ? 1 : 0, caution: id === 'pei' || id === 'lu' ? 1 : 0, chat: [] as Statement[],
    }])) as Run['bonds'],
  }
}

export function discover(run: Run, clue: Clue): Run {
  if (run.resolution || run.clues.includes(clue)) return run
  return { ...run, clues: [...run.clues, clue], events: [...run.events, '查验了' + clues[clue].name] }
}

export const preparations = {
  swap: { clue: 'cup', label: '换上干净的茶盏', event: '白玉盏已换下，案上换成了青瓷茶盏。' },
  light: { clue: 'lamp', label: '续芯，移灯到窗前', event: '东廊的灯移到窗边，月光照进了屏后。' },
  hidden: { clue: 'writ', label: '把白行令藏进袖中', event: '白行令已收入袖中，仍可出示给裴照。' },
  delivered: { clue: 'writ', label: '交给裴照，阻止撤防', event: '裴照收下了白行令，夜巡留在了东廊。' },
} as const
export type Preparation = keyof typeof preparations
export function prepare(run: Run, id: Preparation): Run {
  if (run.rewrite || run.flags[id] || !run.clues.includes(preparations[id].clue)) return run
  if (id === 'hidden' && run.flags.delivered) return run
  const next = structuredClone(run)
  if (id === 'delivered') delete next.flags.hidden
  next.flags[id] = true
  next.events.push(preparations[id].event)
  return next
}

export function changeBond(bond: Relationship, trust: number, caution: number) {
  bond.trust = Math.min(5, Math.max(-2, bond.trust + trust))
  bond.caution = Math.min(3, Math.max(0, bond.caution + caution))
}
export function bondText(bond: Relationship) {
  if (bond.caution >= 3 || bond.trust < 0) return '戒备'
  if (bond.trust >= 3) return '交心'
  if (bond.trust >= 2) return '信任'
  return bond.caution > 0 ? '警觉' : '初识'
}

export function deviation(run: Run) {
  const flags: Partial<Record<Flag, number>> = {
    protect: 10, swap: 16, delivered: 13, hidden: 6, light: 12, guard: 10, promise: 8, bargain: 8,
    boat: 10, witness: 8, remedy: 8, contradiction: 10, confession: 8, rift: 8,
  }
  const acts = keys(flags).reduce((sum, flag) => sum + (run.flags[flag] ? flags[flag]! : 0), 0)
  const change = run.rewrite && run.rewrite.plan !== 'wait' ? 25 : 0
  return Math.min(100, acts + run.clues.length * 3 + change + (run.resolution ? 8 : 0))
}

export function riftReady(run: Run) {
  return run.fate === 'ink' && run.clues.filter(c => clues[c].core).length >= 3 && deviation(run) >= 55
}

export function openRift(run: Run): Run {
  if (!riftReady(run) || run.flags.rift || run.resolution) return run
  return { ...run, flags: { ...run.flags, rift: true }, events: [...run.events, '撕开原著裂缝，获得了一次听心的机会。'] }
}

export function mindStatus(run: Run): 'asleep' | 'ready' | 'spent' {
  if (run.mind) return 'spent'
  if (run.fate === 'heart' && run.clues.includes('jade') && run.flags.contradiction) return 'ready'
  if (run.fate === 'ink' && run.flags.rift) return 'ready'
  return 'asleep'
}

export function listen(run: Run, who: Person, believe: boolean): Run {
  if (run.resolution || mindStatus(run) !== 'ready') return run
  const next = structuredClone(run)
  const npc = people[who]
  const line = run.bonds[who].trust >= 2 ? npc.trusted : npc.thought
  next.mind = { who, line, believe }
  if (believe) changeBond(next.bonds[who], 1, -1)
  next.events.push('听见了' + npc.name + '的心声，你选择' + (believe ? '相信。' : '存疑。'))
  return next
}

export function mindHint(run: Run): string {
  if (run.mind) return '已听过' + people[run.mind.who].name + '的心声，本卷机缘已尽。'
  if (mindStatus(run) === 'ready') return '可在对话中听心一次。念头有时模糊，不能充作证据。'
  if (run.fate === 'seer') return '此命格无法听心。两段额外的记忆已记入原文。'
  if (run.fate === 'ink') return riftReady(run) ? '已可破妄。在命格页撕开原文，获得一次听心机会。' : '集齐三件关键证物，偏离度达到 55%，可撕开原著。'
  return !run.clues.includes('jade') ? '先到水榭长案前，找回裂纹灵犀玉。' : '向人物出示与其说法相悖的证物，识破一句谎言。'
}

export function fragments(run: Run): { title: string; text: string; known: boolean; foreseen: boolean }[] {
  const has = (id: Clue) => run.clues.includes(id)
  const foresees = run.fate === 'seer'
  const memories = [
    { title: '盏中月', text: '鸩在盏沿，酒本无罪。席上备有另一只干净的盏。', known: has('cup') && has('jug'), foreseen: foresees },
    { title: '夜巡人', text: '有人伪造手令撤走夜巡。裴照当夜没有离开水榭。', known: has('writ') && has('log'), foreseen: foresees },
    { title: '灯下影', text: '东灯熄灭，内府来人趁暗毁了唯一留下的物证。', known: has('lamp') && (has('note') || has('mirror')), foreseen: false },
    { title: '假作真', text: '郡主原想借假死脱身。她没料到，有人想假戏真做。', known: !!run.flags.confession || (has('herbs') && has('token')), foreseen: false },
    { title: '三年债', text: '崔闻吞没赈银，唯恐郡主携旧账入京。他买的是郡主的命。', known: has('ledger') && has('note'), foreseen: false },
  ]
  if (run.origin === 'travel') memories.push({ title: '刑场旧影', text: '监斩官腕间的朱绳，与西渡遗下的是同一种绳结。', known: has('cord'), foreseen: true })
  return memories
}

export function roomOf(run:Run,id:Target):Area{
  if(id==='ali'&&run.rewrite?.plan==='boat')return 'dock'
  if(id==='pei'&&run.flags.caught)return 'gallery'
  return targetArea(id)
}
