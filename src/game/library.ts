import { type Ending, clues, endings, fates, keys, origins, people, plans, verdicts } from './story'
import type { Run } from './state'

export type Position = { x: number; z: number; yaw: number; pitch: number }
export type Page = { run: Run; position?: Position }
export type Save = Page & { time: number; beforeBell?: Page; beforeDawn?: Page }
export type Shelf = { auto?: Save; slots: (Save | null)[]; endings: Partial<Record<Ending, Save>> }
export type Settings = {
  volume: number; muted: boolean; quality: 'auto' | 'low' | 'high'
  motion: boolean; markers: boolean; third: boolean; large: boolean
}
export const shelfKey = 'gaimingbu.library.v1'
export const optionsKey = 'gaimingbu.options.v1'
export const emptyShelf = (): Shelf => ({ slots: [null, null, null], endings: {} })
export function readLocal(key: string): unknown {
  try { return JSON.parse(localStorage.getItem(key) || 'null') } catch { return null }
}
export function writeLocal(key: string, value: unknown): boolean {
  try { localStorage.setItem(key, JSON.stringify(value)); return true } catch { return false }
}

function record(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}
const strings = (list: unknown) => Array.isArray(list) && list.every(s => typeof s === 'string')
function validPage(value: unknown): value is Page {
  if (!record(value) || !record(value.run)) return false
  const r = value.run
  if (typeof r.fate !== 'string' || !Object.hasOwn(fates, r.fate) ||
      typeof r.origin !== 'string' || !Object.hasOwn(origins, r.origin) ||
      !Array.isArray(r.clues) || !r.clues.every(c => typeof c === 'string' && Object.hasOwn(clues, c)) ||
      !strings(r.events) || !strings(r.interactions) || !record(r.flags) || !record(r.bonds)) return false
  for (const id of keys(people)) {
    const b = r.bonds[id]
    if (!record(b) || !Number.isFinite(b.trust) || !Number.isFinite(b.caution) || !Array.isArray(b.chat) ||
      !b.chat.every(m => record(m) && typeof m.you === 'string' && typeof m.reply === 'string')) return false
  }
  const w = r.rewrite, e = r.resolution, m = r.mind
  if (w !== undefined && (!record(w) || typeof w.plan !== 'string' || !Object.hasOwn(plans, w.plan) ||
      typeof w.script !== 'string' || typeof w.consequence !== 'string' || typeof w.scene !== 'string')) return false
  if (e !== undefined && (!w || !record(e) || typeof e.ending !== 'string' || !Object.hasOwn(endings, e.ending) ||
      typeof e.verdict !== 'string' || !Object.hasOwn(verdicts, e.verdict) || typeof e.script !== 'string' ||
      typeof e.reason !== 'string' || typeof e.lead !== 'string')) return false
  if (m !== undefined && (!record(m) || typeof m.who !== 'string' || !Object.hasOwn(people, m.who) ||
      typeof m.line !== 'string' || typeof m.believe !== 'boolean')) return false
  const pos = value.position
  return pos === undefined || (record(pos) && [pos.x, pos.z, pos.yaw, pos.pitch].every(Number.isFinite))
}
function validSave(value: unknown): value is Save {
  return record(value) && Number.isFinite(value.time) &&
    [value.beforeBell, value.beforeDawn].every(p => p === undefined || validPage(p)) && validPage(value)
}
export function loadShelf(value: unknown): Shelf {
  const shelf = emptyShelf()
  if (!record(value)) return shelf
  if (validSave(value.auto)) shelf.auto = value.auto
  if (Array.isArray(value.slots)) value.slots.slice(0, 3).forEach((v, i) => {
    if (validSave(v)) shelf.slots[i] = v
  })
  if (record(value.endings)) {
    for (const id of keys(endings)) {
      const slot = value.endings[id]
      if (validSave(slot) && slot.run.resolution?.ending === id) shelf.endings[id] = slot
    }
  }
  return shelf
}

export function loadSettings(raw: unknown): Settings {
  const obj = record(raw) ? raw : {}
  const bool = (key: string, fallback: boolean) => typeof obj[key] === 'boolean' ? obj[key] : fallback
  return {
    volume: typeof obj.volume === 'number' && obj.volume >= 0 && obj.volume <= 1 ? obj.volume : 0.55,
    muted: bool('muted', false),
    quality: obj.quality === 'high' || obj.quality === 'low' ? obj.quality : 'auto',
    motion: bool('motion', !window.matchMedia('(prefers-reduced-motion: reduce)').matches),
    markers: bool('markers', true),
    third: bool('third', false),
    large: bool('large', false),
  }
}

export function snapshot(previous: Save | undefined, run: Run, position?: Position): Save {
  const save: Save = { ...previous, run, position, time: Date.now() }
  if (previous && !previous.run.rewrite && run.rewrite) save.beforeBell = { run: previous.run, position }
  if (previous && !previous.run.resolution && run.resolution) save.beforeDawn = { run: previous.run, position }
  return save
}

export function rewind(save: Save, point: 'beforeBell' | 'beforeDawn'): Save {
  const page = save[point]
  if (!page) return save
  return { ...page, time: Date.now(), beforeBell: point === 'beforeDawn' ? save.beforeBell : undefined }
}
export function addSave(shelf: Shelf, save: Save): Shelf {
  const result = save.run.resolution
  return { ...shelf, auto: save, endings: result ? { ...shelf.endings, [result.ending]: save } : shelf.endings }
}
