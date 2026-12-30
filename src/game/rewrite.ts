import { plans, verdicts, type Ending, type Plan, type Verdict } from './story'
import { type Run, type Resolution, type Rewrite } from './state'

type Condition = [label: string, passed: boolean]
export type Check = { tests: Condition[]; allowed: boolean; usedInk: boolean }
function check(tests: Condition[], ink = false): Check {
  // An ink bearer can change circumstances, never invent the physical exhibit.
  const usedInk = ink && tests[0][1] && tests.filter(t => !t[1]).length === 1
  return { tests, allowed: usedInk || tests.every(t => t[1]), usedInk }
}
export const canWrite = (s: Run) => s.clues.length > 0 || Object.values(s.bonds).some(b => b.chat.length > 0)

export function planCheck(s: Run, plan: Plan): Check {
  const f = s.flags, has = (id: Run['clues'][number]) => s.clues.includes(id)
  const ink = s.fate === 'ink'
  switch (plan) {
    case 'switch': return check([
      ['已查验白玉盏', has('cup')],
      ['已换盏、验过青瓷酒壶或许诺保护阿梨', !!(f.swap || f.protect || has('jug'))],
    ], ink)
    case 'light': return check([
      ['已查验断芯宫灯', has('lamp')],
      ['已移灯，或找到碎铜镜、屏后密信之一', !!(f.light || has('mirror') || has('note'))],
    ], ink)
    case 'guard': return check([
      ['已取得白行令', has('writ')],
      ['已交令、布防或取得裴照的承诺', !!(f.delivered || f.guard || f.promise)],
    ], ink)
    case 'boat': return check([
      ['已取得半片船符', has('token')],
      ['已安排接应，或阿梨信任达到 2', !!f.boat || s.bonds.ali.trust >= 2],
    ], ink)
    case 'drink': return check([['已调查或交谈', canWrite(s)]])
    case 'wait': return check([])
  }
}

function changeScene(s: Run, plan: Plan): Omit<Rewrite, 'script' | 'plan' | 'usedInk'> {
  const f = s.flags
  if (plan === 'boat') return {
    scene: '空席留月', consequence: '你牵住阿梨的手，从花影里穿出。更鼓敲响时，你们已经到了西渡。船尚未开，身后传来了追兵的脚步。', danger: null,
  }
  if (plan === 'guard' || (plan === 'wait' && (f.guard || f.delivered))) return {
    scene: '巡夜反围', consequence: '本该撤走的夜巡忽然合拢。内府的传令使被裴照扣在廊下，连同袖里未用完的毒粉。阿梨放下了杯子。', danger: null,
  }
  if (plan === 'light' || (plan === 'wait' && f.light && s.clues.includes('mirror'))) return {
    scene: '灯下现形', consequence: '烛光在镜上转了个弯。一只缚着朱绳的手投在屏上，裴照疾步上前，一把擒住。那盏酒谁也没喝。', danger: null,
  }
  if (plan === 'switch' || f.swap || (plan === 'wait' && f.protect)) return {
    scene: '盏中无毒', consequence: plan === 'drink'
      ? '入喉只是微苦的清茶。原来你先前已经换了杯子！灯熄时，有人悄悄溜出了东廊。'
      : '阿梨只抿了你递来的清茶。廊灯一晃，原本等着看她倒下的那个人，慌忙离席。', danger: null,
  }
  if (plan === 'drink') return {
    scene: '毒入我身', consequence: '你抢过玉盏一饮而尽。白霜化在唇边，四下的声音渐渐远去。阿梨扑过来，喊着你的名字。', danger: 'self',
  }
  return {
    scene: '灯灭人倒', consequence: '鼓响第二声，东廊忽然一暗。白玉盏从阿梨指间滑落。你赶紧接住她，指下的脉搏已细若游丝。', danger: 'ali',
  }
}

export function rewrite(s: Run, plan: Plan, script = ''): Run {
  const result = planCheck(s, plan)
  if (s.rewrite || !result.allowed) return s
  const next = structuredClone(s)
  const scene = changeScene(s, plan)
  next.rewrite = { ...scene, plan, usedInk: result.usedInk, script: script.trim().slice(0, 240) || plans[plan].line }
  if (plan === 'guard') { next.flags.delivered = true; delete next.flags.hidden }
  if (plan === 'light') next.flags.light = true
  if (plan === 'switch') next.flags.swap = true
  if (plan === 'boat') next.flags.boat = true
  if (plan === 'guard' || plan === 'light' ||
    (plan === 'wait' && (s.flags.guard || s.flags.delivered || (s.flags.light && s.clues.includes('mirror'))))) {
    next.flags.caught = true
  }
  next.events.push('二更 · ' + plans[plan].name + '，' + scene.scene)
  return next
}

export const atRisk = (s: Run) => !!s.rewrite?.danger && !s.flags.remedy
export function verdictCheck(s: Run, verdict: Verdict): Check {
  const f = s.flags
  const safe: Condition = ['无人中毒或已取得春桃的解毒丹', !atRisk(s)]
  const witness: Condition = ['有人愿意作证，或当场擒住传令使', !!(f.witness || f.caught)]
  switch (verdict) {
    case 'save': return check([safe])
    case 'trial': return check([
      safe, witness,
      ['已查验白玉盏、朱绳、白行令之一，或已擒凶', !!f.caught || s.clues.some(c => c === 'cord' || c === 'cup' || c === 'writ')],
    ])
    case 'escape': return check([safe, ['西渡已有接应', !!f.boat], ['已取得半片船符', s.clues.includes('token')]])
    case 'truth': return check([
      safe, witness, ['已取得残缺账页', s.clues.includes('ledger')], ['已取得屏后密信', s.clues.includes('note')],
    ])
    case 'seal': return check([])
  }
}

export function resolve(s: Run, verdict: Verdict, script = ''): Run {
  if (!s.rewrite || s.resolution || !verdictCheck(s, verdict).allowed) return s
  const ending: Ending = atRisk(s) ? (s.rewrite.danger === 'ali' ? 'fallen' : 'sacrifice') :
    verdict === 'truth' ? 'truth' : verdict === 'trial' ? 'arrest' : verdict === 'escape' ? 'river' : 'safe'
  const reasons: Record<Ending, [string, string]> = {
    fallen: ['你让二更照常到来，阿梨饮下了毒酒，天亮前又未得到解毒丹。', '再来一次，先看长案正中的白玉盏。'],
    sacrifice: ['你选择代饮，杯沿仍然带毒。封笔时尚未取得解毒丹。', '在天亮前问春桃要药，代饮也能全身而退。'],
    safe: [s.rewrite.danger ? '你赶在天亮前用上春桃的解毒丹，救回一命。' : '你在二更改变了举盏的条件，选择先保住两个人的性命。', '若要追查行凶者，东廊的女官或许愿意作证。'],
    river: ['接应和船符俱在。你们赶在天亮前，亲自选定了离开的路。', '若想知道她为何准备退路，问问西渡的影卫。'],
    arrest: ['现场物证与人证相合，足以指认下毒的传令使。', '再对照东廊的信和西渡的账页，或能找到幕后之人。'],
    truth: ['活口或证人的供词、屏后的密信与西渡的旧账互相印证，连成了完整的证据链。', '换一种命格入书，你也许会听见另一个人的心事。'],
  }
  const [reason, lead] = reasons[ending]
  const resolution: Resolution = { verdict, ending, script: script.trim().slice(0, 240) || verdicts[verdict].line, reason, lead }
  return { ...s, resolution, events: [...s.events, '天明 · ' + verdicts[verdict].name] }
}

/** Free writing proposes a visible, editable intention. Never pick a ruling from an unrecognised line. */
export function readIntent(text: string, after: false): Plan | undefined
export function readIntent(text: string, after: true): Verdict | undefined
export function readIntent(text: string, after: boolean): Plan | Verdict | undefined
export function readIntent(text: string, after: boolean): Plan | Verdict | undefined {
  const t = text.trim().replace(/[，。\s、！]/g, '')
  if (!t) return
  if (after) {
    if (/旧案|真相|账|赈银|幕后|崔闻|揭露|翻案|御前|上京/.test(t)) return 'truth'
    if (/押|缉|当堂|呈堂|对质|作证|指认|拿下|抓|送官|报官|问罪/.test(t)) return 'trial'
    if (/出城|逃|船|舟|远走|归隐|私奔|西渡/.test(t)) return 'escape'
    if (/救|医|护|解毒|保住|离席|平安|活下去/.test(t)) return 'save'
    if (/封笔|不管|顺其自然|顺应|结束|静观/.test(t)) return 'seal'
  } else {
    if (/偷梁换柱|换.{0,6}[杯盏酒茶]|[盏杯酒].{0,5}换|[别不莫阻].{0,5}[喝饮举]|[打摔砸夺扔泼倒].{0,4}[盏杯酒]|清茶|救下|保护|护住/.test(t)) return 'switch'
    if (/移灯|点灯|灯|镜|照影|屏风/.test(t)) return 'light'
    if (/封|拦截|埋伏|守卫|夜巡|裴照|调[兵令]|换防|抓[住人捕]|擒/.test(t)) return 'guard'
    if (/出城|逃|船|舟|远走|离开|私奔|西渡|出走|带走/.test(t)) return 'boat'
    if (/代[饮喝]|替.{0,6}[喝饮挡]|我.{0,6}[喝饮尝]|一饮|试毒|牺牲/.test(t)) return 'drink'
    if (/不动|静观|顺其自然|原[文著书]|等到|旁观|什么也不/.test(t)) return 'wait'
  }
}
