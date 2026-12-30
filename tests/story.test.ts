import test from 'node:test'
import assert from 'node:assert/strict'
import { discover, listen, mindStatus, newRun, openRift, prepare, fragments, type Run } from '../src/game/state'
import { addSave, emptyShelf, loadShelf, rewind, snapshot } from '../src/game/library'
import { type Clue, type Ending, endings, fates, origins, keys } from '../src/game/story'
import { speak } from '../src/game/dialogue'
import { atRisk, planCheck, readIntent, resolve, rewrite, verdictCheck } from '../src/game/rewrite'

const investigate = (s: Run, ...clues: Clue[]) => clues.reduce(discover, s)

for (const origin of keys(origins)) for (const fate of keys(fates)) {
  test(origin + '/' + fate + ' can reach every ending without using mind reading', () => {
    const start = newRun(fate, origin)
    const outcomes = new Set<Ending>()
    const add = (s: Run) => {
      assert.ok(s.resolution)
      assert.equal(s.mind, undefined)
      outcomes.add(s.resolution.ending)
    }
    add(resolve(rewrite(start, 'wait'), 'seal'))
    add(resolve(rewrite(discover(start, 'cup'), 'drink'), 'seal'))
    add(resolve(rewrite(investigate(start, 'cup', 'jug'), 'switch'), 'save'))
    const boat = speak(discover(start, 'token'), 'lu', { evidence: 'token' })
    add(resolve(rewrite(boat, 'boat'), 'escape'))
    const guard = speak(discover(start, 'writ'), 'pei', { topic: 0 })
    add(resolve(rewrite(guard, 'guard'), 'trial'))
    const light = prepare(discover(start, 'lamp'), 'light')
    add(resolve(investigate(rewrite(light, 'light'), 'note', 'ledger'), 'truth'))
    assert.deepEqual(outcomes, new Set(keys(endings)))
  })
}

test('the extra lines belong to the seer and the past life only', () => {
  assert.equal(fragments(newRun('heart', 'book')).filter(f => f.foreseen).length, 0)
  assert.equal(fragments(newRun('seer', 'book')).filter(f => f.foreseen).length, 2)
  assert.equal(fragments(newRun('seer', 'travel')).filter(f => f.foreseen).length, 3)
  assert.equal(fragments(investigate(newRun('ink', 'book'), 'writ', 'log'))[1].known, true)
})
test('nobody starts with mind reading, seer cannot unlock it, heart needs both conditions in either order', () => {
  for (const fate of keys(fates)) {
    const start = newRun(fate, 'book')
    assert.equal(mindStatus(start), 'asleep')
    assert.equal(listen(start, 'wan', false), start)
    const gem = discover(start, 'jade')
    assert.equal(mindStatus(gem), 'asleep')
    const proof = speak(discover(start, 'cup'), 'ali', { evidence: 'cup' })
    assert.equal(mindStatus(proof), 'asleep')
    for (const s of [discover(proof, 'jade'), speak(discover(gem, 'cup'), 'ali', { evidence: 'cup' })]) {
      assert.equal(mindStatus(s), fate === 'heart' ? 'ready' : 'asleep')
      if (fate === 'heart') {
        const listened = listen(s, 'wan', true)
        assert.equal(mindStatus(listened), 'spent')
        assert.equal(listen(listened, 'chun', false), listened)
        assert.equal(listened.bonds.wan.trust, 1)
        assert.equal(s.mind, undefined)
        assert.equal(s.bonds.wan.trust, 0)
      }
    }
  }
})
test('the hidden ink route requires three key exhibits, sufficient deviation and an explicit decision', () => {
  const start = newRun('ink', 'travel')
  const collected = investigate(start, 'cup', 'lamp', 'writ')
  assert.equal(openRift(collected), collected)
  const changed = prepare(prepare(prepare(collected, 'swap'), 'light'), 'delivered')
  const ready = speak(changed, 'ali', { topic: 0 })
  assert.equal(mindStatus(ready), 'asleep')
  assert.equal(mindStatus(openRift(ready)), 'ready')
  const notEnoughCore: Run = { ...ready, clues: ['cup','lamp','log','mirror','cord','jug'] }
  assert.equal(openRift(notEnoughCore), notEnoughCore)
  const seer: Run = { ...ready, fate: 'seer' }
  assert.equal(openRift(seer), seer)
})
test('evidence cannot be forged and social effects do not stack when repeated through text', () => {
  const s = newRun('heart', 'travel')
  assert.equal(speak(s, 'ali', { evidence: 'cup' }), s)
  const a = speak(s, 'ali', { topic: 0 })
  const b = speak(a, 'ali', { text: '你放心，我会保护你' })
  assert.equal(b.bonds.ali.trust, 2)
  assert.equal(b.bonds.ali.chat.length, 2)
  assert.equal(b.flags.contradiction, undefined)
  assert.equal(speak(b, 'ali', { topic: 1 }).flags.confession, true)
  assert.equal(speak(discover(b, 'cup'), 'ali', { text: '你看这只白玉盏！' }).flags.contradiction, true)
  assert.equal(discover(discover(s, 'cup'), 'cup').clues.length, 1)
})
test('a refused request can be retried after the player obtains evidence', () => {
  const start = newRun('seer', 'book')
  const refusal = speak(start, 'chun', { text: '有没有解药' })
  assert.equal(refusal.flags.remedy, undefined)
  const agrees = speak(discover(refusal, 'herbs'), 'chun', { topic: 1 })
  assert.ok(agrees.flags.remedy)
})
test('actions before the bell alter the default scene and become irreversible afterward', () => {
  const s = newRun('heart', 'book')
  const writ = discover(s, 'writ')
  const hidden = prepare(writ, 'hidden')
  assert.equal(rewrite(hidden, 'wait').rewrite?.danger, 'ali')
  const sent = prepare(hidden, 'delivered')
  assert.equal(sent.flags.hidden, undefined)
  assert.equal(prepare(sent, 'hidden'), sent)
  const after = rewrite(sent, 'wait')
  assert.ok(after.flags.caught)
  assert.equal(prepare(after, 'hidden'), after)
  assert.equal(rewrite(after, 'guard'), after)
  assert.equal(rewrite(prepare(discover(s, 'cup'), 'swap'), 'drink').rewrite?.danger, null)
  assert.equal(rewrite(prepare(investigate(s, 'lamp','mirror'), 'light'), 'wait').flags.caught, true)
})
test('ink can supply preparation but cannot create a missing item or testimony', () => {
  const start = newRun('ink', 'book')
  assert.equal(rewrite(start, 'switch'), start)
  const cup = discover(start, 'cup')
  assert.equal(planCheck(cup, 'switch').usedInk, true)
  const changed = rewrite(cup, 'switch', '我趁众人不备，换了杯子。')
  assert.equal(changed.rewrite?.usedInk, true)
  assert.equal(changed.rewrite?.script, '我趁众人不备，换了杯子。')
  assert.equal(resolve(investigate(changed,'note','ledger'), 'truth').resolution, undefined)
  assert.equal(verdictCheck(changed, 'trial').allowed, false)
})
test('both poisoned outcomes can be reversed by actions taken after the first rewrite', () => {
  for (const choice of ['wait', 'drink'] as const) {
    const danger = rewrite(discover(newRun('heart', 'book'), 'cup'), choice)
    assert.ok(atRisk(danger))
    assert.equal(resolve(danger, 'save'), danger)
    const cured = speak(danger, 'chun', { topic: 1 })
    assert.equal(atRisk(cured), false)
    const end = resolve(cured, 'save')
    assert.equal(end.resolution?.ending, 'safe')
    assert.equal(resolve(end, 'seal'), end)
    assert.equal(discover(end, 'jade'), end)
  }
})
test('free script has inspectable intent, unsupported lines require a choice', () => {
  assert.equal(readIntent('我让裴照带人封住东廊。',false),'guard')
  assert.equal(readIntent('把她手里的酒换成清茶。',false),'switch')
  assert.equal(readIntent('我替她饮尽这杯酒',false),'drink')
  assert.equal(readIntent('把崔闻的罪行公之于众',true),'truth')
  assert.equal(readIntent('在月光里跳舞。',false),undefined)
})
test('save survives serialization and rewind restores exact branch with one-use skill', () => {
  const s = speak(investigate(newRun('heart', 'travel'), 'cup', 'jade','jug'), 'ali', { evidence: 'cup' })
  const base = snapshot(undefined,s)
  const after = snapshot(base,rewrite(base.run,'switch'),{x:1,z:3,yaw:2,pitch:0})
  const talk = snapshot(after,listen(after.run,'chun',false))
  const end = snapshot(talk,resolve(talk.run,'save'))
  const shelf = addSave(emptyShelf(),end)
  const copy = loadShelf(JSON.parse(JSON.stringify(shelf)))
  assert.deepEqual(copy.auto?.run, end.run)
  assert.equal(copy.endings.safe?.run.resolution?.ending, 'safe')
  const dawn = rewind(copy.auto!, 'beforeDawn')
  assert.equal(mindStatus(dawn.run), 'spent')
  const bell = rewind(dawn, 'beforeBell')
  assert.equal(mindStatus(bell.run), 'ready')
  assert.deepEqual(bell.run, s)
  assert.equal(bell.beforeDawn, undefined)
  assert.equal(bell.position?.x, 1)
  assert.equal(copy.endings.safe?.run.mind?.who, 'chun')
})
test('broken entries are isolated from valid saves and never loaded as a session', () => {
  const s = snapshot(undefined, newRun('seer', 'book'))
  const malformed = { ...s, run: { ...s.run, clues: ['__proto__'] } }
  const parsed = loadShelf({ auto: malformed, slots: [malformed, s], endings: { fallen: s } })
  assert.equal(parsed.auto, undefined)
  assert.equal(parsed.slots[0], null)
  assert.equal(parsed.slots[1], s)
  assert.deepEqual(parsed.endings, {})
})
