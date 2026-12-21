import { useEffect, useState, type ImgHTMLAttributes } from 'react'
import { thumb } from '../data/catalog'

/** YouTube thumbnail: tries the HD frame, falls back to the HQ one when a video has no HD frame. */
export function Thumb({ id, alt = '', className, eager }: { id: string; alt?: string; className?: string; eager?: boolean }) {
  const [src, setSrc] = useState(thumb(id, 'max'))
  return (
    <img
      // the hq fallback is 4:3 with black bars: .is-letterbox lets tall frames crop them
      className={`${className ?? ''}${src.includes('maxres') ? '' : ' is-letterbox'}`.trim() || undefined}
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onLoad={(e) => {
        // YouTube serves a 120px grey placeholder when maxres is missing
        if ((e.target as HTMLImageElement).naturalWidth <= 120 && src.includes('maxres')) setSrc(thumb(id, 'hq'))
      }}
      onError={() => src.includes('maxres') && setSrc(thumb(id, 'hq'))}
    />
  )
}

export function Img(props: ImgHTMLAttributes<HTMLImageElement> & { fallback?: string }) {
  const { fallback, ...rest } = props
  const [failed, setFailed] = useState(false)
  if (failed && !fallback) return <div className={`img-missing ${rest.className ?? ''}`} />
  return (
    <img
      loading="lazy"
      decoding="async"
      {...rest}
      src={failed && fallback ? fallback : rest.src}
      onError={() => setFailed(true)}
    />
  )
}

/** Muted background trailer: a YouTube embed scaled to cover its box, never interactive. */
export function Trailer({ id, start = 0, muted, onReady }: { id: string; start?: number; muted: boolean; onReady?: () => void }) {
  const src =
    `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&controls=0&disablekb=1&fs=0&iv_load_policy=3` +
    `&loop=1&playlist=${id}&modestbranding=1&playsinline=1&rel=0&start=${start}&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`
  return (
    <div className="trailer" aria-hidden="true">
      <iframe
        title=""
        src={src}
        allow="autoplay; encrypted-media"
        tabIndex={-1}
        ref={(f) => {
          if (!f) return
          const cmd = (func: string) => f.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args: [] }), '*')
          // keep the iframe's mute state in step with the button
          setTimeout(() => cmd(muted ? 'mute' : 'unMute'), 50)
        }}
        onLoad={(e) => {
          const f = e.currentTarget
          setTimeout(() => {
            f.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: muted ? 'mute' : 'unMute', args: [] }), '*')
            onReady?.()
          }, 900)
        }}
      />
    </div>
  )
}

/** True while the media query matches. */
export function useMedia(query: string) {
  const [match, setMatch] = useState(() => matchMedia(query).matches)
  useEffect(() => {
    const mq = matchMedia(query)
    const on = () => setMatch(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return match
}

export const Icon = {
  settings: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7.5h8.5M17.5 7.5H20M4 16.5h2.5M11.5 16.5H20" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <circle cx="15" cy="7.5" r="2.5" stroke="currentColor" strokeWidth="1.8" fill="none" />
      <circle cx="9" cy="16.5" r="2.5" stroke="currentColor" strokeWidth="1.8" fill="none" />
    </svg>
  ),
  play: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 4.5v15l12.5-7.5z" fill="currentColor" />
    </svg>
  ),
  plus: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  ),
  check: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  info: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" fill="none" />
      <path d="M12 11v6M12 7.5v.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  down: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m6 9.5 6 6 6-6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  chevron: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m9 5 7 7-7 7" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  back: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M19 12H5m6-6-6 6 6 6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  close: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  search: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="2" fill="none" />
      <path d="m20 20-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  soundOff: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" />
      <path d="m16 9.5 5 5m0-5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  soundOn: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" />
      <path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  ),
  read: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 5.5h6a2 2 0 0 1 2 2V19a2 2 0 0 0-2-2H4zM20 5.5h-6a2 2 0 0 0-2 2V19a2 2 0 0 1 2-2h6z" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinejoin="round" />
    </svg>
  ),
  external: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M14 5h5v5M19 5l-8 8M17 14v5H5V7h5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
}
