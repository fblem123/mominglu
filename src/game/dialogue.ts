import { clues, keys, people, type Clue, type Person } from './story'
import { changeBond, type Flag, type Run } from './state'

type Reply = {
  line: string
  trust?: number
  caution?: number
  grant?: Flag[]
  event?: string
  /** A refusal can turn into an agreement when its prerequisites change. */
  retry?: boolean
}
type Topic = { ask: string; match: RegExp; answer: (run: Run) => Reply }
const refuse = (line: string): Reply => ({ line, retry: true })
const topics: Record<Person, Topic[]> = {
  ali: [
    { ask: '今夜我一定护着你。', match: /保护|护[着住你]|放心|相信|救你|别喝|不要喝|危险|有毒|信我/, answer: s => s.rewrite
      ? { line: '你总在替我挡刀。天亮以后，这一回就换我站在你前面吧。', trust: 1 }
      : { line: '好。那我只接你递来的杯子。小时候你偷换我的苦药，也是这样的眼神。', trust: 1, grant: ['protect'], event: '阿梨答应只接你递来的杯子。' } },
    { ask: '你为何一定要我斟酒？', match: /为什么|为何|斟酒|换盏|假死|真相|计划|脱身|出逃|装死|西渡|船/, answer: s =>
      s.bonds.ali.trust >= 2 || s.clues.includes('token')
        ? { line: '我想假死离府，带着赈银旧账上京。春桃备的只是安眠散。西渡有船，你可愿随我一起走？', trust: 1, grant: ['confession', 'boat'], event: '阿梨说出了假死计划，约你从西渡脱身。' }
        : refuse('有些话，一旦听了就再难脱身。清辞，你真肯站在我这一边？') },
    { ask: '你是不是故意把罪名推给我？', match: /害我|嫁祸|问斩|罪名|利用|怀疑|骗我/, answer: () => ({
      line: '若真要找人顶罪，我怎会挑你？……是我太自以为是了。去问春桃，我不拦你。', trust: -1, caution: 1,
    }) },
  ],
  pei: [
    { ask: '答应我，先别拔刀，留一个活口。', match: /活口|相信|答应|别动|莫动|拔刀|保证|先别|帮我/, answer: () => ({
      line: '好，我以这把刀起誓，先听证词再拿人。若是诬告，我也绝不徇私。', trust: 1, caution: -1, grant: ['promise'], event: '裴照承诺留住活口，先听证词。' }) },
    { ask: '请你调人守住东廊。', match: /东廊|巡防|撤防|封|调兵|守|换防|抓人|调人|假令/, answer: s =>
      s.flags.promise || s.clues.includes('log') || s.flags.delivered
        ? { line: '我会让两队人藏在廊下。只要有人来传撤防令，立刻扣下。', trust: 1, grant: ['guard'], event: '裴照在廊下埋伏了夜巡。' }
        : refuse('无凭无据就动夜巡？先给我看更簿，或说服我为什么要听你的。') },
    { ask: '你知不知道崔闻的旧案？', match: /旧案|内府|崔|幕后|主使|贪|赈银/, answer: s => s.clues.includes('ledger')
      ? { line: '这惨案压了三年！只消再有一封往来的信和一人出庭，便能动他。', trust: 1, grant: ['witness'], event: '裴照愿以当年经手人的身份出庭。' }
      : { line: '为官之人不拿传闻断案。西渡的影卫当年是押银人，你可去问他。' } },
  ],
  wan: [
    { ask: '你弟弟的事，我会想办法。', match: /安慰|弟|家人|救你|相信|帮你|别怕|保护/, answer: () => ({
      line: '连你都知道了么？他们说，只消我让东灯暗一小会儿，阿弟就能回家。', trust: 2, caution: -1, grant: ['bargain'], event: '婉柔承认家人受胁，愿意保留传令者的线索。' }) },
    { ask: '愿不愿意把见到的人指给我？', match: /指认|证人|作证|出庭|谁|看见|下毒|真凶|招认/, answer: s =>
      s.bonds.wan.trust >= 2 || s.clues.includes('note')
        ? { line: '我看见内府的小黄门，腕上系着朱绳。我愿当堂认人，只求别牵连阿弟。', grant: ['witness'], trust: 1, event: '林婉柔答应出庭，指认朱绳的主人。' }
        : refuse('隔着一扇屏风，我哪里敢认人？你若能找到那封信……或许还有转圜。') },
    { ask: '掌灯的人若是凶手呢？', match: /灯|凶手|怀疑|害人|害她|你杀/, answer: () => ({
      line: '熄灯和下毒，是两桩事！你去看屏前那面碎镜，自然知道我看见了什么。', caution: 1 }) },
  ],
  chun: [
    { ask: '别怕，我不会把你交出去。', match: /别怕|保护|信你|放心|帮你|相信|不怪|不怕/, answer: () => ({
      line: '郡主叫我守口如瓶。可那包药是我取的，出了事也该是我担着。', trust: 2, caution: -1 }) },
    { ask: '谁若中毒，可有救急的药？', match: /药|救|解毒|中毒|医|醒|有毒|毒酒/, answer: s =>
      s.bonds.chun.trust >= 2 || s.clues.includes('herbs') || s.clues.includes('cup')
        ? { line: '有！医官怕我拿错药，另塞了我一瓶解毒丹。姑娘收好，天明前服下还来得及。', trust: 1, grant: ['remedy'], event: '春桃给了你一瓶解毒丹，能救一个人。' }
        : refuse('奴婢不敢擅自动药。除非……您能让我看看杯上到底沾了什么。') },
    { ask: '郡主打算瞒我到什么时候？', match: /郡主|阿梨|假死|计划|骗|隐瞒/, answer: s => s.bonds.chun.trust > 0
      ? { line: '她只说要装睡，醒了就能带着账页去伸冤。她是真怕连累姑娘！', grant: ['confession'], event: '春桃证实了郡主的假死计划。' }
      : refuse('郡主只是不愿您卷进这件事。您若肯替我保密，我再告诉您。') },
  ],
  lu: [
    { ask: '西渡的船，能等到天亮么？', match: /船|渡|逃|离开|出城|走|接应/, answer: s =>
      s.clues.includes('token') || s.flags.confession
        ? { line: '暗号对了。我把船留到天亮，届时只要上船，往后的路你们自己选。', trust: 1, caution: -1, grant: ['boat'], event: '陆沉舟已将船泊在西渡。' }
        : refuse('水上有水上的规矩。姑娘若是故人，渡头该有个信物。') },
    { ask: '三年前的赈银去了哪里？', match: /赈银|崔|三年|旧案|银子|账|主使|真相/, answer: () => ({
      line: '入了崔闻的私库。三十六个押银人，只有我活着回来。你要的东西，就在那书案上。', trust: 1, caution: -1 }) },
    { ask: '请你以影卫的身份作证。', match: /作证|出堂|指认|证人|出庭|帮我/, answer: s =>
      s.bonds.lu.trust >= 1 && (s.clues.includes('ledger') || s.clues.includes('cord'))
        ? { line: '三年不敢开口，今日总算有人愿意问了。我随你上堂。', trust: 1, grant: ['witness'], event: '陆沉舟答应为旧案作证。' }
        : refuse('让我再信一次官府？先听听旧案，再拿一件能证明我所言的物件来。') },
  ],
}

const expose = (line: string, grant: Flag[] = []): Reply => ({
  line, trust: 1, caution: -1, grant: ['contradiction', ...grant], event: '你用实物戳破了一句谎言。',
})
const testimony: Partial<Record<Person, Partial<Record<Clue, Reply>>>> = {
  ali: {
    cup: expose('杯沿有毒？……是我骗了你。这只盏离过手，却只该有安眠散！我只是想假死脱身。', ['confession']),
    token: { line: '原来你记得我们的暗号。二更前，若有不测，我们西渡见。', grant: ['boat'], trust: 1 },
    jade: { line: '你还记得它？同一件事，若有人口是心非，双鱼便不能相合。拿实物去问他吧。', trust: 1 },
    herbs: { line: '药是我让春桃取的。假死之后，我便能带着旧账离京。', grant: ['confession'], trust: 1 },
    jug: { line: '若酒没问题……快看看杯子，方才递到我面前的那只，似乎比往日重了。' },
  },
  pei: {
    writ: expose('你竟拿到了它。不错，我瞒下了撤防令，正等着揪出伪造朱印的人。你把它留给我，东廊由我来封。', ['guard']),
    log: expose('字迹果然被改了。我故意放出一切照旧的风声，是为引蛇出洞。', ['guard']),
    cord: { line: '内府的结法。我见过一个传令使，手腕上正缺这么一截。', grant: ['witness'], trust: 1 },
    cup: { line: '收好这只盏。拿住动手的人以前，我答应你绝不拔刀。', grant: ['promise'], trust: 1 },
    ledger: { line: '有了这份账，我愿以官身作保。再找一封能连上今夜的信。', grant: ['witness'], trust: 1 },
  },
  wan: {
    lamp: expose('剪灯芯的是我。可我若不听话，他们就要杀掉我弟弟。求你看一眼屏风后那封信！'),
    note: expose('果然藏不住了。他叫我灭灯，可我没在杯子里放东西！我能认出传信的人。', ['witness']),
    mirror: expose('灯是要换的……那只手我看见了，就在镜子里。我愿意指认他。', ['witness']),
    cord: { line: '那人回身时绳子挂在灯架上，我记得这个结。我愿意跟你去作证。', grant: ['witness'] },
  },
  chun: {
    herbs: expose('是我去的医馆！可取的是安眠散，郡主只想假死离府。另有一瓶解毒丹，快收好。', ['confession', 'remedy']),
    cup: { line: '这层白霜根本不是安眠散！我这里还留了一瓶解毒丹，你快拿去。', grant: ['remedy'], trust: 1 },
    jug: { line: '酒一直封着。郡主交代过，谁也不必去碰壶。' },
  },
  lu: {
    ledger: expose('是我藏下的账。怕你是内府来试口风的人，才一直不肯认。这回我愿作证。', ['witness']),
    token: expose('船确实没走。那另一半船符，就在我身上。西渡的路我替你们守着。', ['boat']),
    cord: { line: '这是崔闻身边传令使系的结。我见过他，我会去指认。', grant: ['witness'], trust: 1 },
    note: { line: '那枚小印我绝不会认错。三年前，也是它盖在赈银的账上。', trust: 1 },
  },
}

export function opening(run: Run, who: Person): string {
  const act = run.rewrite
  const flags = run.flags
  if (act?.danger && !flags.remedy) {
    if (who === 'ali' && act.danger === 'ali') return '清辞……好冷。我还没有陪你……看日出……'
    if (who === 'chun') return '快！杯上有毒，我……我这里也许有药可以救人！'
    return '这毒不等人，快到东廊去找春桃。她去过医馆，或许留有解药。'
  }
  if (act) {
    const after = {
      ali: act.plan === 'boat' ? '船还系着，回头就要面对所有人。清辞，你愿意和我一起走吗？' : '你改了今夜的结局。只是那本旧账，还等着我们还三十六户人家一个交代。',
      pei: flags.caught ? '已经扣住了传令使，他腕上的红绳和粉都在。若想再进一步，就找出他与内府的联系。' : '更鼓已过，若要翻案，咱们还得有人肯当庭开口。',
      wan: flags.witness ? '我不会再躲了。堂上见，请记得你的承诺。' : '灯灭不灭都不要紧了。那人来过这里，我知道他是谁。',
      chun: flags.remedy ? '谢天谢地，还好那瓶丹药没丢。姑娘若要离开，西渡还有船。' : '姑娘快看看郡主！她若无事，咱们就去把旧账讨回来吧。',
      lu: flags.boat || act.plan === 'boat' ? '随时可以开船。可如果你要留下来翻案，我也愿意等。' : '更鼓响过了。你来找我，是想走，还是想问清旧事？',
    }
    return after[who]
  }
  if (who === 'ali' && flags.swap) return '换了茶盏？也好。我只信你递来的那一杯。'
  if (who === 'pei' && flags.delivered) return '令在我手，东廊的夜巡就不会撤走。你尽管去查。'
  if (who === 'wan' && flags.light) return '你把灯移走了……他们看见了会怎么想？'
  const last = run.bonds[who].chat.at(-1)
  return last?.reply ?? people[who].hello
}

export type Say = { topic: number } | { evidence: Clue } | { text: string }
export function choices(run: Run, who: Person) {
  return topics[who].map((item, i) => ({
    ask: item.ask,
    done: run.interactions.includes(who + '/topic/' + i),
  }))
}
const clueWords: Record<Clue, RegExp> = {
  cup: /玉盏|毒杯|杯沿|杯子|酒杯/, jug: /酒壶|青瓷壶/, writ: /白行令|手令/, jade: /玉佩|灵犀|双鱼/,
  mirror: /铜镜|镜子|碎镜/, lamp: /灯芯|宫灯/, note: /密信|书信|纸条/, herbs: /药包|安眠散/,
  cord: /朱绳|红绳/, ledger: /账页|账册|旧账|账本/, log: /更簿|巡夜簿/, token: /船符|信物/,
}
function answerText(run: Run, who: Person, text: string): [Reply, string] {
  const item = keys(clueWords).find(c => clueWords[c].test(text))
  if (item && run.clues.includes(item) && testimony[who]?.[item]) {
    return [testimony[who]![item]!, 'show/' + item]
  }
  if (/杀了你|杀你|去死|威胁|闭嘴|不信你|你在骗|说谎|凶手是你/.test(text)) {
    return [{ line: '你既不肯信我，再多说也是徒劳。拿出证据来，我们再谈。', trust: -1, caution: 1 }, 'angry']
  }
  const topic = topics[who].findIndex(t => t.match.test(text))
  if (topic !== -1) return [topics[who][topic].answer(run), 'topic/' + topic]
  if (item && !run.clues.includes(item)) {
    return [{ line: '你还没见过' + clues[item].name + '吧？去' + clues[item].spot + '看看，再来问我。' }, 'locate/' + item]
  }
  if (/你好|您好|请安|晚上好|见过|多谢|谢谢|辛苦|抱歉|对不起|喜欢你|你好看|漂亮/.test(text)) {
    const greeting = { ali: '你我之间，几时用得着这般客气了？', pei: '姑娘客气。夜巡职责所在。', wan: '沈姑娘倒是个心善的人。', chun: '姑娘这样说，我就放心了。', lu: '难得有人肯同影卫问候。' }
    return [{ line: greeting[who], trust: 1, caution: -1 }, 'greet']
  }
  if (/你是|名字|何人|身份|叫什么/.test(text)) return [{ line: '我是' + people[who].title + people[who].name + '。' + opening(run, who) }, 'who']
  if (/我是谁|未来|穿书|重生|穿越|原著|原书|剧情|命运|上一世/.test(text)) return [{ line: '沈清辞，你说的事我从没听过。若真能预知，不妨拿一件眼前的东西来证明。' }, 'future']
  const cluesToAsk = { ali: '斟酒和郡主的出路', pei: '东廊的巡防或三年前的旧案', wan: '我弟弟与掌灯的事', chun: '郡主和医馆的药', lu: '渡口的船或三年前的赈银' }
  const tone = run.bonds[who].trust >= 2 ? '我愿意帮你，只是没听明白。' : '此事我不便妄言。'
  return [{ line: tone + '若要问' + cluesToAsk[who] + '，我倒能说几句。' }, 'other']
}

export function speak(run: Run, who: Person, say: Say): Run {
  if (run.resolution || (run.rewrite?.danger === 'ali' && !run.flags.remedy && who === 'ali')) return run
  let reply: Reply, you: string, key: string
  if ('topic' in say) {
    const topic = topics[who][say.topic]
    if (!topic) return run
    reply = topic.answer(run)
    key = 'topic/' + say.topic
    you = topic.ask
  } else if ('evidence' in say) {
    if (!run.clues.includes(say.evidence)) return run
    const clue = clues[say.evidence]
    you = '出示' + clue.name
    key = 'show/' + say.evidence
    reply = testimony[who]?.[say.evidence] ?? {
      line: '这件' + clue.name + '我不曾经手。' + clue.lead,
    }
  } else {
    you = say.text.trim().slice(0, 120)
    if (!you) return run
    ;[reply, key] = answerText(run, who, you)
  }
  const next = structuredClone(run)
  const bond = next.bonds[who]
  const effectId = who + '/' + key
  if (!reply.retry && !next.interactions.includes(effectId)) {
    next.interactions.push(effectId)
    changeBond(bond, reply.trust ?? 0, reply.caution ?? 0)
    reply.grant?.forEach(f => { next.flags[f] = true })
    if (reply.event) next.events.push(people[who].name + ' · ' + reply.event)
    else if (!bond.chat.length) next.events.push('与' + people[who].name + '交谈')
  }
  bond.chat = [...bond.chat.slice(-19), { you, reply: reply.line, after: !!run.rewrite }]
  return next
}
