/** Authored facts and lines. Coordinates and presentation stay in the world and UI layers. */
export const fates = {
  heart: {
    name: '灵犀执念', title: '洞悉人心',
    description: '寻回灵犀玉，凭证物识破一句谎言，便能听见一次心声。',
    hint: '心声只是一瞬的念头，未必是真相。',
  },
  seer: {
    name: '残卷先知', title: '预见先机',
    description: '开局多知两段隐情，提前看见凶险。此命格无法听心。',
    hint: '多出的两页记忆，分别指向酒盏与巡夜人。',
  },
  ink: {
    name: '执笔逆命', title: '破格改写',
    description: '朱砂之力可补足一项准备。唯有撕裂原著，才有机会听心。',
    hint: '集齐三件关键证物，偏离度达五成五，可在命簿中破妄。',
  },
} as const
export type Fate = keyof typeof fates
export type Origin = 'book' | 'travel'

export const origins = {
  book: {
    label: '穿书', source: '原书残页',
    intro: '翻到《凤鸣九霄》第三回，纸上的墨忽然洇开。再睁眼，你成了替郡主斟酒、明日就要问斩的沈清辞。',
    fragment: '二更，郡主举盏。天亮前，郡主身亡。斟酒的沈清辞，斩。',
    unknown: '原书没有写，那晚谁动过她的酒。',
  },
  travel: {
    label: '穿越', source: '前世记忆',
    intro: '刑场上的刀光一闪，你竟回到了昨夜。你是郡主的伴读沈清辞，曾因一盏酒失去挚友，也丢了性命。',
    fragment: '上一次，阿梨在二更举杯。我只记得灯灭过，天明时她已没了气息。',
    unknown: '你记得刑场上，监斩官腕间露出一截红绳。',
  },
} as const

export const areas = {
  banquet: { name: '听澜水榭', short: '水榭', hint: '宾客齐聚，案上备着郡主的酒。' },
  gallery: { name: '映花东廊', short: '东廊', hint: '宫灯将熄，绣屏后似有私语。' },
  dock: { name: '栖月西渡', short: '西渡', hint: '旧船系在荷岸，夜巡人守着渡口。' },
} as const
export type Area = keyof typeof areas

export const people = {
  ali: {
    name: '阿梨', title: '长宁郡主', area: 'banquet',
    bio: '与你一同长大。她的笑意从不落到眼底，今夜却执意要你亲手斟酒。',
    hello: '清辞，怎么来得这样迟？这只盏一直在我手边，旁人没碰过。你替我斟满吧。',
    thought: '只要睡过今夜，他们就会以为我死了。可千万别连累清辞……',
    trusted: '明日若还有命，我要同她一起看一回真正的日出。',
    color: '#f2ad99',
  },
  pei: {
    name: '裴照', title: '夜巡指挥使', area: 'banquet',
    bio: '奉命守卫水榭，向来认令不认人。一道来路不明的手令搅乱了他的部署。',
    hello: '沈姑娘，夜风凉，莫往廊下走。今夜的巡防照旧，一步都不曾改过。',
    thought: '白行令上那一印偏了半分。若真是他，我这把刀该听谁的？',
    trusted: '就赌这一回。若她要翻案，我便替她守住唯一的证人。',
    color: '#8ec4d6',
  },
  wan: {
    name: '林婉柔', title: '掌宴女官', area: 'gallery',
    bio: '掌管席上器皿。温言软语之下，藏着一家人的性命。',
    hello: '宴上的杯盏都是我亲手点的。二更前，东廊绝不会有人来换灯。',
    thought: '只说是熄灯片刻……若出人命，他们还会放过阿弟么？',
    trusted: '铜镜里那只手，我看得真切。有人要我背一条命。',
    color: '#cbabdf',
  },
  chun: {
    name: '春桃', title: '郡主侍女', area: 'gallery',
    bio: '从小跟在阿梨身边。她把袖口攥得很紧，似乎藏着什么。',
    hello: '姑娘，奴婢一直守着炭炉，一步也没去过医馆。您……您找我有事？',
    thought: '郡主说一包药能睡到天亮，可那杯沿怎么多了白霜？',
    trusted: '若真出了事，还好我留着医官给的那一小瓶。',
    color: '#9fdbb6',
  },
  lu: {
    name: '陆沉舟', title: '王府影卫', area: 'dock',
    bio: '隐在西渡的旧部，三年前护送赈银失了手，如今只等一位肯听他说话的人。',
    hello: '末班船已经走了。姑娘若问旧事，陆某手上也没有什么账册。',
    thought: '只等郡主装死脱身，船一开，旧账便能送进京。千万别生变。',
    trusted: '三年了。只要他们愿意作证，这本账总算能见光。',
    color: '#94c6c0',
  },
} as const
export type Person = keyof typeof people

export const clues = {
  cup: {
    name: '白玉盏', area: 'banquet', spot: '长案正中', core: true,
    look: '盏壁温润，杯沿却沾着一圈细白的霜。指尖轻轻一抹，银簪尖便暗了下去。',
    fact: '异物只附在杯沿，并未溶进酒里。有人动过郡主的杯子。',
    lead: '阿梨说旁人没碰过她的盏。她为何瞒你？',
  },
  jug: {
    name: '青瓷酒壶', area: 'banquet', spot: '长案左侧', core: false,
    look: '青釉里浮着暗刻的莲纹。壶口一道蜜封完好无损，试酒的银匙仍是雪白。',
    fact: '酒壶的封口完整，酒中没有杯沿的异物。',
    lead: '干净的酒与有毒的盏，或许是两个人的手笔。',
  },
  writ: {
    name: '白行令', area: 'banquet', spot: '长案右侧', core: true,
    look: '“二更撤东廊诸卫。”朱印的月牙缺了一角，盖印的人还在纸背留下半枚指痕。',
    fact: '有一道可疑的手令要求二更撤走东廊守卫。',
    lead: '裴照声称没有换防，交令之前先听听他的解释。',
  },
  jade: {
    name: '裂纹灵犀玉', area: 'banquet', spot: '案前锦垫', core: true,
    look: '旧日阿梨赠你的双鱼佩，竟在这里。裂缝里泛起一点青光，每逢有人说谎，玉便轻轻一跳。',
    fact: '灵犀佩能感应言行之间的裂隙。',
    lead: '把与某人说法相悖的证物拿给对方看。',
  },
  lamp: {
    name: '断芯宫灯', area: 'gallery', spot: '廊口灯架', core: true,
    look: '灯芯让人从背面剪过，再烧一小截就要熄了。底座下的划痕一直通向窗前。',
    fact: '灯在二更前会灭。移到窗边借月光，可照见屏后的人。',
    lead: '有人在等整条东廊陷入黑暗。',
  },
  mirror: {
    name: '碎铜镜', area: 'gallery', spot: '屏风前妆台', core: false,
    look: '你将两片铜镜拼合。镜中恰好映出水榭的长案，镜背的划痕直指右手边的空座。',
    fact: '从屏后可以透过镜面看见郡主举盏，亦能看清来人的手。',
    lead: '若移灯借光，屏后便再无死角。',
  },
  note: {
    name: '屏后密信', area: 'gallery', spot: '绣屏背面', core: true,
    look: '薄笺只有两行字。“见盏起，灭东灯。旧账随人沉水，自还汝弟。”末尾是一枚朱色的崔字小印。',
    fact: '崔内监以人质胁迫掌灯人，真正要毁掉的是一笔旧账。',
    lead: '林婉柔有个在内府当差的幼弟。旧账又在谁手中？',
  },
  herbs: {
    name: '绛纹药包', area: 'gallery', spot: '侍女的矮几', core: true,
    look: '纸上是医馆的戳记，包内仅余一点带甜味的安眠散。夹层写着春桃的名字。',
    fact: '这是暂时敛息的药，与杯沿的毒粉并非一物。',
    lead: '春桃说未去过医馆。或许她还带着救急的药。',
  },
  ledger: {
    name: '残缺账页', area: 'dock', spot: '西渡书案', core: true,
    look: '水渍下依稀可辨“三年前赈银八千两，转内府崔闻私库”。骑缝印与密信上的小印出自同一人。',
    fact: '崔闻私吞赈银。郡主追查的正是这笔见不得光的银子。',
    lead: '若能将旧账、密信和人证一并呈堂，或可翻案。',
  },
  log: {
    name: '巡夜更簿', area: 'dock', spot: '巡夜木架', core: false,
    look: '裴照亲笔写的“守东廊”被人用淡墨划掉，新添的“撤”字下有半个缺角的月牙。',
    fact: '撤防与裴照亲笔布置相悖，白行令很可能是假的。',
    lead: '有人借裴照的名义调开守卫。',
  },
  cord: {
    name: '朱绳残结', area: 'dock', spot: '渡头石灯旁', core: false,
    look: '半截绳结绕了三重，结心绣着内府独用的金线。余端蹭着和杯沿一样的粉。',
    fact: '内府来人曾到渡口，绳结沾有白粉。',
    lead: '将朱绳交给影卫辨认，他或许认得系绳的人。',
  },
  token: {
    name: '半片船符', area: 'dock', spot: '泊舟缆桩', core: true,
    look: '刻着梨花的乌木符，断口极新。翻过来，是阿梨幼时与你约好的暗号。“西风起，故人归。”',
    fact: '郡主在西渡留了一条退路，另一半船符在影卫手上。',
    lead: '找到陆沉舟，或让阿梨亲口说出她的安排。',
  },
} as const
export type Clue = keyof typeof clues
export type Target = Person | Clue
export const keys = <T extends object>(obj: T) => Object.keys(obj) as Array<keyof T>
export const isPerson = (id: Target): id is Person => Object.hasOwn(people, id)
export const targetName = (id: Target) => isPerson(id) ? people[id].name : clues[id].name
export const targetArea = (id: Target): Area => isPerson(id) ? people[id].area : clues[id].area

export const plans = {
  switch: { name: '偷梁换盏', line: '沈清辞借斟酒之机，悄然换走郡主的白玉盏。', brief: '以净盏替下毒盏，保住席上人。' },
  light: { name: '移灯照影', line: '灯移窗前，月光入镜。郡主举盏之际，先看清屏后伸来的手。', brief: '借灯火照见暗处，截住行凶的人。' },
  guard: { name: '调令封廊', line: '裴照持白行令反调夜巡，二更前封住东廊，扣下传令者。', brief: '以假令为饵，让夜巡留下活口。' },
  boat: { name: '携梨远遁', line: '二更鼓响之前，我携阿梨从西渡登船，留一席空宴。', brief: '借西渡的船，离开这场鸿门宴。' },
  drink: { name: '以身代饮', line: '我先接过玉盏，替阿梨饮尽这杯酒。', brief: '以自己为饵。若杯中有毒，天亮前要找人解救。' },
  wait: { name: '静观其变', line: '我放下笔，让二更如约而至。先前在现场做的安排依然有效。', brief: '让已有安排自行起效，未做准备则依原书举盏。' },
} as const
export type Plan = keyof typeof plans

export const verdicts = {
  save: { name: '护人离席', line: '此夜是非留待明日。我先带阿梨去见医官。' },
  trial: { name: '当堂指认', line: '我请裴照留下人证物证，将下毒者押往府衙。' },
  escape: { name: '一舟出城', line: '我与阿梨抛下身份，随西渡的船远行。' },
  truth: { name: '重翻旧案', line: '我将人证、密信、账页递到御前，追问赈银的下落。' },
  seal: { name: '就此封笔', line: '我不再插手，任天色一点点亮起来。' },
} as const
export type Verdict = keyof typeof verdicts

export const endings = {
  fallen: { name: '玉碎人亡', motto: '杯中月碎，墨迹如初。', text: '更鼓落尽，阿梨再也没有睁眼。你在刑场上看见监斩官腕间的朱绳，终于明白，那只手从未远离。' },
  sacrifice: { name: '一命换一命', motto: '此身入墨，留她人间。', text: '是你替她饮下了那杯酒。天明时，阿梨从你冰凉的手中取走命簿，第一页落下她的字迹。“这一回，换我来救你。”' },
  safe: { name: '烛火未央', motto: '人间一盏，照见明朝。', text: '檐外传来第一声鸟鸣，阿梨还握着你的手。她笑着说想去看日出。只有远处焚烧旧纸的味道，提醒你有人仍在收拾残局。' },
  river: { name: '同舟听雪', motto: '一舟出画，世间无名。', text: '晓雾漫过西渡，身后的城门缓缓合上。此后史册里再没有长宁郡主，也没有沈清辞。江南却多了一间由两个女子经营的书铺。' },
  arrest: { name: '照影擒凶', motto: '当庭一问，人影无藏。', text: '在证词与物证面前，内府的传令使认下换盏之罪。阿梨当庭替你雪冤。案卷送到内府的那日，背后的主使却已悄然脱身。' },
  truth: { name: '万家灯明', motto: '你改了一页，也改了千万人。', text: '密信与赈银旧账严丝合缝。三年前的河堤案重审，崔闻伏法，欠下的银两终于送回灾户。上元夜，阿梨与你并肩立在渡口，看一盏盏灯沿江亮起。' },
} as const
export type Ending = keyof typeof endings
