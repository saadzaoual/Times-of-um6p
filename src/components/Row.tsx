import { Children, useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useApp } from '../store'
import { Icon } from './Media'

/** Cards a row shows before its "+N more" tile. */
export const SHOWN = 5

export type Tab = { label: string; cards: ReactNode; shown?: number }

export function Steps({ onStep, atStart, atEnd }: { onStep: (dir: 1 | -1) => void; atStart: boolean; atEnd: boolean }) {
  const { t } = useApp()
  return (
    <div className="row-nav">
      <button className="round small" onClick={() => onStep(-1)} disabled={atStart} aria-label={t.previous}>
        <span className="flip">{Icon.chevron}</span>
      </button>
      <button className="round small" onClick={() => onStep(1)} disabled={atEnd} aria-label={t.next}>
        {Icon.chevron}
      </button>
    </div>
  )
}

export function Title({ title, onTitle }: { title: string; onTitle?: () => void }) {
  return <h2>{onTitle ? <button onClick={onTitle}>{title}<span className="row-more">{Icon.chevron}</span></button> : title}</h2>
}

/** The last tile of a shortened row or wall: as big as the picture beside it. */
export function MoreTile({ n, label, onClick, className = '' }: { n: number; label?: string; onClick: () => void; className?: string }) {
  const { t } = useApp()
  return (
    <button className={`more-tile ${className}`} onClick={onClick} aria-label={label ? `+${n} ${label}` : t.showMore(n)}>
      <b>+{n}</b>
      <span>{label ?? t.more}</span>
      <i aria-hidden="true">{Icon.chevron}</i>
    </button>
  )
}

/** Related rows share one block: their names are tabs where the heading would be. */
function Tabs({ tabs, on, onPick }: { tabs: Tab[]; on: number; onPick: (i: number) => void }) {
  const list = useRef<HTMLDivElement>(null)
  const pick = (i: number) => {
    onPick(i)
    list.current!.children[i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
  }
  const onKey = (e: KeyboardEvent) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!dir) return
    const i = (on + dir + tabs.length) % tabs.length
    pick(i)
    ;(list.current!.children[i] as HTMLElement).focus({ preventScroll: true })
  }
  return (
    <div className="row-tabs" role="tablist" ref={list} onKeyDown={onKey}>
      {tabs.map((tab, i) => (
        <button key={tab.label} role="tab" aria-selected={i === on} tabIndex={i === on ? 0 : -1} onClick={() => pick(i)}>
          {tab.label}
        </button>
      ))}
    </div>
  )
}

type Props = {
  title?: string
  onTitle?: () => void
  /** one line under the title: where these videos come from */
  note?: string
  variant?: 'wide' | 'tall'
  /** how many cards to show before "+N more"; all of them when left out */
  shown?: number
  children?: ReactNode
  /** instead of title and children */
  tabs?: Tab[]
}

/** A horizontal row of cards. Native scrolling (trackpads and touch work), round step buttons in the header. */
export default function Row({ title = '', onTitle, note, variant = 'wide', shown, children, tabs }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(0)
  const [picked, setPicked] = useState(false)
  const [opened, setOpened] = useState<number[]>([])
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  const all = Children.toArray(tabs ? tabs[on].cards : children)
  const cap = (tabs ? tabs[on].shown : shown) ?? all.length
  const isOpen = opened.includes(on)
  const cards = isOpen ? all : all.slice(0, cap)
  const rest = all.length - cards.length

  const measure = useCallback(() => {
    const el = ref.current!
    const max = el.scrollWidth - el.clientWidth
    setAtStart(el.scrollLeft < 4)
    setAtEnd(el.scrollLeft > max - 4)
  }, [])
  useEffect(() => {
    const el = ref.current!
    measure()
    el.addEventListener('scroll', measure, { passive: true })
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => {
      el.removeEventListener('scroll', measure)
      ro.disconnect()
    }
  }, [measure, on, isOpen])

  // the tile that was pressed is gone: the keyboard carries on from the first card it revealed
  const focusAt = useRef<number | null>(null)
  useLayoutEffect(() => {
    if (focusAt.current === null) return
    ref.current!.children[focusAt.current]?.querySelector('button')?.focus({ preventScroll: true })
    focusAt.current = null
  }, [opened])
  const open = () => {
    focusAt.current = cap
    setOpened((o) => [...o, on])
  }

  const step = (dir: 1 | -1) => {
    const el = ref.current!
    el.scrollBy({ left: el.clientWidth * 0.8 * dir, behavior: 'smooth' })
  }

  return (
    <section className={`row row-${variant}`} aria-label={tabs ? tabs.map((x) => x.label).join(', ') : undefined}>
      <div className="row-head">
        {tabs ? (
          <Tabs
            tabs={tabs}
            on={on}
            onPick={(i) => {
              setOn(i)
              setPicked(true)
            }}
          />
        ) : (
          <div>
            <Title title={title} onTitle={onTitle} />
            {note && <p className="row-note">{note}</p>}
          </div>
        )}
        {!(atStart && atEnd) && <Steps onStep={step} atStart={atStart} atEnd={atEnd} />}
      </div>
      <div
        className={`row-track ${picked ? 'is-picked' : ''} ${isOpen ? 'is-open' : ''}`}
        key={on}
        ref={ref}
        role={tabs ? 'tabpanel' : undefined}
        aria-label={tabs?.[on].label}
      >
        {cards}
        {rest > 0 && <MoreTile n={rest} onClick={open} className={variant === 'tall' ? 'card-poster is-tall' : ''} />}
      </div>
    </section>
  )
}
