import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useApp } from '../store'
import { Icon } from './Media'

/** A horizontal row of cards. Native scrolling (trackpads and touch work), round step buttons in the header. */
export default function Row({ title, children, variant = 'wide', onTitle }: { title: string; children: ReactNode; variant?: 'wide' | 'tall'; onTitle?: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const { t, lang } = useApp()
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)
  const rtl = lang === 'ar'

  useEffect(() => {
    const el = ref.current!
    const measure = () => {
      const pos = Math.abs(el.scrollLeft)
      const max = el.scrollWidth - el.clientWidth
      setAtStart(pos < 4)
      setAtEnd(pos > max - 4)
    }
    measure()
    el.addEventListener('scroll', measure, { passive: true })
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => {
      el.removeEventListener('scroll', measure)
      ro.disconnect()
    }
  }, [])

  const step = (dir: 1 | -1) => {
    const el = ref.current!
    el.scrollBy({ left: el.clientWidth * 0.8 * dir * (rtl ? -1 : 1), behavior: 'smooth' })
  }

  return (
    <section className={`row row-${variant}`}>
      <div className="row-head">
        <h2>{onTitle ? <button onClick={onTitle}>{title}<span className="row-more">{Icon.chevron}</span></button> : title}</h2>
        {!(atStart && atEnd) && (
          <div className="row-nav">
            <button className="round small" onClick={() => step(-1)} disabled={atStart} aria-label={t.previous}>
              <span className="flip">{Icon.chevron}</span>
            </button>
            <button className="round small" onClick={() => step(1)} disabled={atEnd} aria-label={t.next}>
              {Icon.chevron}
            </button>
          </div>
        )}
      </div>
      <div className="row-track" ref={ref}>
        {children}
      </div>
    </section>
  )
}
