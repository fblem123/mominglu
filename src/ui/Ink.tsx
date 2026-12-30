import { type ButtonHTMLAttributes, type ReactNode, useEffect, useId, useRef } from 'react'
import { ArrowLeft, X } from 'lucide-react'
import type { Fate } from '../game/story'

export function Lotus({ size = 30 }: { size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
    <path d="M24 37C14 29 16 18 24 8C32 18 34 29 24 37ZM24 37C11 36 8 27 7 18C15 19 17 22 18 23M24 37C37 36 40 27 41 18C33 19 31 22 30 23"/>
    <path d="M14 34C8 32 5 31 2 31C8 38 14 41 24 37C34 41 40 38 46 31C43 31 40 32 34 34M24 32V20"/>
    <path fill="currentColor" stroke="none" d="m24 1 2 3-2 3-2-3Z"/>
  </svg>
}

export function Divider({ children }: { children?: ReactNode }) {
  return <div className="divider"><i/>{children || <Lotus size={26}/>}<i/></div>
}

export function Seal({ children }: { children: ReactNode }) {
  return <span className="seal">{children}</span>
}

function Edge() {
  return <svg className="filigree" viewBox="0 0 52 38" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.05">
    <path d="M0 19H9L16 12L23 19L16 26L9 19M19 15L24 10C30 4 37 6 37 10C37 14 32 15 30 12C29 10 31 8 33 9M19 23L24 28C30 34 37 32 37 28C37 24 32 23 30 26C29 28 31 30 33 29"/>
    <path d="M24 19H50M29 19Q41 17 44 12M29 19Q41 21 44 26"/>
    <path d="M13.5 19L16 16.5L18.5 19L16 21.5Z" fill="currentColor"/>
  </svg>
}

export function InkButton({ children, secondary = false, className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { secondary?: boolean }) {
  return <button {...props} className={'ink-btn ' + (secondary ? 'outline ' : '') + className}>
    <span className="button-paper"/><span className="button-line"/><Edge/><span className="btn-title">{children}</span><Edge/>
  </button>
}

export function FateMark({ fate, size = 110 }: { fate: Fate; size?: number }) {
  const id = useId()
  return <svg width={size} height={size} className={'fate-mark ' + fate} viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <defs><radialGradient id={id} cx=".7" cy=".25" r=".9">
      <stop stopColor="var(--accent)" stopOpacity=".7"/><stop offset=".78" stopColor="var(--accent)" stopOpacity=".15"/>
    </radialGradient></defs>
    <g opacity=".55" strokeWidth=".8">
      <circle cx="60" cy="60" r="49" strokeDasharray="2 3"/><circle cx="60" cy="60" r="46"/>
      <path d="M54 14L60 4L66 14M54 106L60 116L66 106M14 54L4 60L14 66M106 54L116 60L106 66"/>
    </g>
    {fate === 'heart' && <g>
      <path d="M60 13C40 21 58 26 60 30C62 26 80 21 60 13ZM60 14V36M55 26H65M60 79V87M56 98L60 88L64 98L60 97Z"/>
      <circle cx="60" cy="56" r="25" fill={'url(#' + id + ')'}/>
      <circle cx="60" cy="56" r="21" strokeWidth=".65"/>
      <circle cx="60" cy="56" r="5" fill="#133440"/>
      <path d="M60 51C70 46 66 40 62 41C59 42 62 46 64 44M60 61C50 66 54 72 58 71C61 70 58 66 56 68M53 43Q38 47 46 62Q49 65 52 62L50 60M67 69Q82 65 74 50Q71 47 68 50L70 52M44 38L53 51L48 52L56 55M74 75L68 65"/>
      <path d="M83 35Q83 43 91 43Q83 43 83 51Q83 43 75 43Q83 43 83 35Z" fill="#fff"/>
    </g>}
    {fate === 'seer' && <g transform="rotate(-16 60 60)">
      <path d="M34 36H87V85L73 80L68 85L61 83L54 86L45 82L34 84Z" fill={'url(#' + id + ')'}/>
      <rect x="28" y="32" width="9" height="57" rx="3"/><rect x="84" y="32" width="8" height="57" rx="3"/>
      <path d="M32 27V32M88 27V32M32 89V94M88 89V94M37 41H84M37 77H84M73 48V71M68 48V62M62 48V68M56 48V60M50 48V64M45 48V71M68 68V72M56 65V69"/>
      <path d="M33 51Q18 39 20 55T33 63Q17 62 17 74"/>
    </g>}
    {fate === 'ink' && <g>
      <path d="M46 79L38 73L85 23Q90 20 92 26ZM40 71L48 77M45 66L53 71M50 60L58 65M39 75C27 77 33 87 25 92C38 90 43 90 45 79Z" fill={'url(#' + id + ')'}/>
      <path d="M39 75Q41 83 28 91M91 24C107 13 94 43 99 48M80 30L85 34M74 37L79 41M29 94Q64 86 66 86Q91 87 85 70Q81 64 74 70" />
      <circle cx="59" cy="92" r="2" fill="currentColor"/><circle cx="71" cy="81" r="1"/>
    </g>}
  </svg>
}

type IconProps = ButtonHTMLAttributes<HTMLButtonElement> & { label: string }
export function IconButton({ label, children, className = '', ...props }: IconProps) {
  return <button aria-label={label} title={label} type="button" className={'icon-btn ' + className} {...props}>{children}</button>
}
export function Back({ onClick, text = '返回' }: { onClick: () => void; text?: string }) {
  return <button className="back glass-link" onClick={onClick}><ArrowLeft size={19}/>{text}</button>
}

export function Dialog({ title, kicker, children, onClose, className = '', back = false }: {
  title: string; kicker?: string; children: ReactNode; onClose: () => void; className?: string; back?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const label = useId()
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog ref={ref} className={'dialog ' + className} aria-labelledby={label} onCancel={e => { e.preventDefault(); onClose() }}
    onClick={e => { if (e.target === ref.current) onClose() }}>
    <div className="dialog-inner">
      <div className="panel-head">
        {kicker && <span className="kicker">{kicker}</span>}
        <h2 id={label}>{title}</h2>
        <IconButton label={back ? '返回' : '关闭'} className="close" onClick={onClose}>{back ? <ArrowLeft/> : <X/>}</IconButton>
      </div>
      <div className="dialog-body">{children}</div>
    </div>
  </dialog>
}

export function Tabs<T extends string>({ value, items, onChange }: { value: T; items: Record<T, string>; onChange: (t: T) => void }) {
  return <div className="tabs">
    {(Object.keys(items) as T[]).map(t => <button key={t} aria-pressed={value === t} onClick={() => onChange(t)}>{items[t]}</button>)}
  </div>
}
