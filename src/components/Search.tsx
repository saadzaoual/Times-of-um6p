import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { brandOf } from '../data/catalog'
import { find, guestsFor, isMarked, SUBJECTS, type Item, type Kind } from '../data/find'
import { lite } from '../liquid'
import { lockScroll, unlockScroll, useApp } from '../store'
import { Icon, Img, Thumb, useMedia } from './Media'

/*
  Search is a sentence: "I want to [watch or read] something about [water] with [any guest]".
  The middle is typed; the two other words open their choices under the bar. Every choice shows how
  many matches it leads to, and the ones that lead nowhere are not offered. Results follow each key:
  one on the large frame, the list beside it; arrows move through it and Enter opens.
  The page stays where it was underneath. The matching itself is in data/find.ts.
*/
type Slot = 'kind' | 'about' | 'who'
const KINDS: Kind[] = ['any', 'watch', 'read']
const LIST = 8
const NAMES = 14

/** A title with the words that were looked for underlined in the ribbon. */
const Marked = ({ text, marks }: { text: string; marks: string[] }) =>
  marks.length ? text.split(/(\s+)/).map((w, i) => (isMarked(w, marks) ? <mark key={i}>{w}</mark> : w)) : text

export default function Search() {
  const app = useApp()
  const { t, lang } = app
  const q = app.searchQ ?? ''
  const [kind, setKind] = useState<Kind>('any')
  const [who, setWho] = useState<string | null>(null)
  const [slot, setSlot] = useState<Slot>('about')
  const [allNames, setAllNames] = useState(false)
  const [cur, setCur] = useState(0)
  const [all, setAll] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const page = useRef<HTMLDivElement>(null)

  const r = useMemo(() => find(q, kind, who), [q, kind, who])
  const items = r.items
  const item = items[Math.min(cur, items.length - 1)] as Item | undefined
  const asked = !!q.trim() || kind !== 'any' || !!who
  useEffect(() => {
    setCur(0)
    setAll(false)
    page.current?.scrollTo({ top: 0 })
  }, [q, kind, who])
  // the choices open at the top
  useEffect(() => {
    if (slot !== 'about') page.current?.scrollTo({ top: 0 })
  }, [slot])

  // in a layout effect, so it still counts as the visitor's own tap and phones open the keyboard
  useLayoutEffect(() => {
    const back = document.activeElement as HTMLElement | null
    input.current?.focus({ preventScroll: true })
    lockScroll()
    return () => {
      unlockScroll()
      back?.focus?.({ preventScroll: true })
    }
  }, [])

  // the bar pours out first, on its own; the results are drawn once it is on its way
  const [settled, setSettled] = useState(false)
  useEffect(() => {
    const id = setTimeout(() => setSettled(true), 260)
    return () => clearTimeout(id)
  }, [])

  // examples take turns in the empty field
  const still = useMedia('(prefers-reduced-motion: reduce)') || lite
  const [hint, setHint] = useState(0)
  useEffect(() => {
    if (q || still) return
    const id = setInterval(() => setHint((h) => h + 1), 2600)
    return () => clearInterval(id)
  }, [q, still])
  const example = t.askExamples[hint % t.askExamples.length]

  // the previous picture stays underneath while the new one fades in
  const [pics, setPics] = useState<Item[]>([])
  useLayoutEffect(() => {
    if (item) setPics((p) => (p[p.length - 1]?.key === item.key ? p : [...p.slice(-1), item]))
  }, [item])

  const close = () => app.setSearchQ(null)
  const type = (v: string) => {
    app.setSearchQ(v)
    setSlot('about')
  }
  const reset = () => {
    type('')
    setKind('any')
    setWho(null)
    input.current?.focus()
  }
  /** Back to the field after a choice; on a phone that would only bring the keyboard up again. */
  const done = () => {
    setSlot('about')
    if (matchMedia('(pointer: fine)').matches) input.current?.focus()
  }
  const open = (it: Item) => {
    if (matchMedia('(pointer: coarse)').matches) input.current?.blur()
    if (it.type === 'story') app.openArticle(it.a)
    else if (it.type === 'show') app.openShow(it.show)
    else app.openShow(it.ep.show, it.ep)
  }
  const move = (d: 1 | -1) => {
    const n = Math.min(items.length - 1, Math.max(0, cur + d))
    if (n >= LIST) setAll(true)
    setCur(n)
    requestAnimationFrame(() => list.current?.children[n]?.scrollIntoView({ block: 'nearest' }))
  }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      move(e.key === 'ArrowDown' ? 1 : -1)
    } else if (e.key === 'Enter' && item) open(item)
    else if (e.key === 'Backspace' && !q) {
      // nothing left to delete in the field: take back the last choice
      if (who) setWho(null)
      else setKind('any')
    }
  }

  const drop = (key: string, label: string, n: number, on: boolean, pick: () => void) => (
    <button key={key} className="chip" aria-pressed={on} onClick={pick}>
      {label}
      <small>{n}</small>
    </button>
  )
  // with nothing asked, find() answers with the editors' picks: count both kinds instead
  const count = (k: Kind, w: string | null): number => (k === 'any' ? count('watch', w) + count('read', w) : find(q, k, w).items.length)
  const guests = useMemo(() => (slot === 'who' ? guestsFor(q, kind) : []), [slot, q, kind])
  const drops: ReactNode[] =
    slot === 'kind'
      ? KINDS.map((k) => ({ k, n: count(k, who) })).filter(({ n }) => n).map(({ k, n }) => drop(k, t.askKinds[k], n, r.kind === k, () => (setKind(k), done())))
      : slot === 'who'
        ? [
            drop('', t.askAnyone, count(r.kind, null), !who, () => (setWho(null), done())),
            ...guests.slice(0, allNames ? undefined : NAMES).map((g) => drop(g.name, g.name, g.n, who === g.name, () => (setWho(g.name), done()))),
          ]
        : SUBJECTS.map((s) => ({ s: s[lang], n: find(s[lang], kind, who).items.length }))
            .filter(({ n }) => n)
            .map(({ s, n }) => drop(s, s, n, q.trim().toLowerCase() === s.toLowerCase(), () => (type(q.trim().toLowerCase() === s.toLowerCase() ? '' : s), done())))

  const ep = item && (item.type === 'video' ? item.ep : item.type === 'show' ? item.show.eps[0] : null)
  const shown = all ? items : items.slice(0, LIST)

  return (
    <div className="ask-page" ref={page} role="dialog" aria-modal="true" aria-label={t.search} onKeyDown={(e) => e.key === 'Escape' && close()}>
      <div className="ask-top">
        <div
          className="ask"
          role="search"
          onMouseDown={(e) => {
            if ((e.target as Element).closest('button, input')) return
            e.preventDefault()
            input.current?.focus()
          }}
        >
          <span className="ask-drop round round-solid" aria-hidden="true">
            {Icon.search}
          </span>
          <div className="ask-line">
            <span>{t.askWant}</span>
            <button className={`ask-slot ${r.kind !== 'any' ? 'is-set' : ''}`} aria-expanded={slot === 'kind'} aria-controls="ask-drops" onClick={() => setSlot(slot === 'kind' ? 'about' : 'kind')}>
              {t.askKinds[r.kind]}
              {Icon.chevron}
            </button>
            <span>{t.askAbout}</span>
            <span className={`ask-field ${q ? 'is-set' : ''}`} data-v={q || example}>
              <input
                ref={input}
                value={q}
                onChange={(e) => type(e.target.value)}
                onFocus={() => setSlot('about')}
                onKeyDown={onKey}
                role="combobox"
                aria-label={t.search}
                aria-expanded={items.length > 0}
                aria-controls="ask-list"
                aria-activedescendant={item ? 'ask-' + item.key : undefined}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="search"
              />
              {!q && (
                <i key={example} aria-hidden="true">
                  {example}
                </i>
              )}
            </span>
            <span>{t.askWith}</span>
            <button className={`ask-slot ${who ? 'is-set' : ''}`} aria-expanded={slot === 'who'} aria-controls="ask-drops" onClick={() => setSlot(slot === 'who' ? 'about' : 'who')}>
              {who ?? t.askAnyone}
              {Icon.chevron}
            </button>
          </div>
        </div>
        <button className="round ask-close" onClick={close} aria-label={t.close}>
          {Icon.close}
        </button>
      </div>

      <div className="ask-drops" id="ask-drops" key={slot} role="group" aria-label={slot === 'who' ? t.askWith : t.askAbout}>
        {drops}
        {slot === 'who' && !allNames && guests.length > NAMES && (
          <button className="ask-more" onClick={() => setAllNames(true)}>
            {t.showMore(guests.length - NAMES)}
          </button>
        )}
      </div>

      <div className="ask-status">
        <p role="status">
          {asked ? t.matches(items.length) : t.startHere}
          {r.fixed && <span>{t.askFixed(r.fixed)}</span>}
        </p>
        {asked && (
          <button className="ask-more" onClick={reset}>
            {t.askReset}
          </button>
        )}
      </div>

      {!settled ? null : item ? (
        <div className="ask-results">
          <div className="ask-stage">
            <button className="feature-lead" onClick={() => open(item)} tabIndex={-1} aria-hidden="true">
              <span className="feature-frame">
                {pics.map((p, i) => (
                  <span key={p.key} className={`feature-pic ${i === pics.length - 1 ? 'is-on' : ''}`}>
                    <Pic item={p} />
                  </span>
                ))}
              </span>
            </button>
            <div className="feature-copy" key={item.key}>
              <span className="kicker">{kicker(item)}</span>
              <h2 className="feature-title clamp2">{title(item)}</h2>
              {item.type === 'video' && item.ep.guests.length > 0 && (
                <p className="ask-guests">
                  {t.with} {item.ep.guests.join(', ')}
                </p>
              )}
              <p className="ask-text clamp3">{item.type === 'story' ? item.a.excerpt : item.type === 'show' ? item.show.blurb : item.ep.desc}</p>
              <div className="ask-actions">
                {ep ? (
                  <>
                    <button className="btn btn-play" onClick={() => app.play(ep)}>
                      {Icon.play}
                      {t.play}
                    </button>
                    <button className="btn btn-ghost" onClick={() => open(item)}>
                      {t.discover}
                    </button>
                  </>
                ) : (
                  <button className="btn btn-play" onClick={() => open(item)}>
                    {Icon.read}
                    {t.read}
                  </button>
                )}
              </div>
            </div>
          </div>
          <div className="ask-side">
            <ul id="ask-list" role="listbox" aria-label={t.search} ref={list}>
              {shown.map((it, i) => (
                <li
                  key={it.key}
                  id={'ask-' + it.key}
                  role="option"
                  aria-selected={it.key === item.key}
                  className={`feature-item ${it.key === item.key ? 'is-on' : ''}`}
                  // moved, not entered: a list scrolled by the arrow keys must not follow a resting mouse
                  onPointerMove={(e) => e.pointerType === 'mouse' && (e.movementX || e.movementY) && setCur(i)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => open(it)}
                >
                  <span className="feature-thumb">
                    <Pic item={it} />
                    <span className="round round-solid feature-play">{it.type === 'story' ? Icon.read : Icon.play}</span>
                  </span>
                  <span className="feature-text">
                    <span className="kicker">{kicker(it)}</span>
                    <span className="feature-name clamp2">
                      <Marked text={title(it)} marks={r.marks} />
                    </span>
                    {it.type === 'video' && it.ep.guests.length > 0 && (
                      <span className="ask-guests">
                        <Marked text={it.ep.guests.join(', ')} marks={r.marks} />
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
            {items.length > shown.length && (
              <button className="btn btn-small btn-ghost" onClick={() => setAll(true)}>
                {t.showMore(items.length - shown.length)}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="ask-none">
          <p>{t.askNone}</p>
          {who && (
            <button className="btn btn-ghost" onClick={() => (setWho(null), done())}>
              {t.askWithAnyone}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

const title = (it: Item) => (it.type === 'story' ? it.a.cardTitle : it.type === 'show' ? it.show.title : it.ep.title)
const kicker = (it: Item) => (it.type === 'story' ? it.a.topic : it.type === 'show' ? it.show.kind : it.ep.show.title)

function Pic({ item }: { item: Item }) {
  if (item.type === 'story') return <Img src={item.a.img} alt="" />
  const brand = item.type === 'show' && brandOf(item.show)
  if (brand) return <img src={brand.card} alt="" draggable={false} />
  return <Thumb id={item.type === 'show' ? item.show.eps[0].id : item.ep.id} />
}
