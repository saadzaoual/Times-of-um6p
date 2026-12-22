import { useEffect, useRef, useState } from 'react'
import { useApp, useStored } from '../store'
import { Icon } from './Media'

/** Short-format videos. Nothing to play yet: a vertical 9:16 frame draws itself in the ribbon
    gradient and announces them, with the controls a short will have. Like, save and follow are
    kept on this device until there are accounts; no counts are shown because there are none. */
export default function Shorts() {
  const { t } = useApp()
  const [mine, setMine] = useStored('tou.shorts', { like: false, save: false, follow: false })
  const [comments, setComments] = useState(false)
  const [copied, setCopied] = useState(false)
  const commentBtn = useRef<HTMLButtonElement>(null)
  const toggle = (k: keyof typeof mine) => setMine((m) => ({ ...m, [k]: !m[k] }))

  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(id)
  }, [copied])

  const closeComments = () => {
    setComments(false)
    commentBtn.current?.focus()
  }
  useEffect(() => {
    if (!comments) return
    const on = (e: KeyboardEvent) => e.key === 'Escape' && closeComments()
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [comments])

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: 'UM6P Shorts', url: location.href })
      else {
        await navigator.clipboard.writeText(location.href)
        setCopied(true)
      }
    } catch {
      /* the share sheet was closed */
    }
  }

  return (
    <section className="shorts">
      <div className="reel">
        <svg className="reel-stroke" viewBox="0 0 360 640" aria-hidden="true">
          <defs>
            {/* same stops as --ribbon in styles.css */}
            <linearGradient id="reel-ribbon" gradientUnits="userSpaceOnUse" x1="0" y1="60" x2="360" y2="580">
              <stop offset="0" stopColor="#7a1405" />
              <stop offset="0.4" stopColor="#e63c17" />
              <stop offset="0.75" stopColor="#f7931e" />
              <stop offset="1" stopColor="#ffc46b" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="356" height="636" rx="26" pathLength={1} stroke="url(#reel-ribbon)" />
        </svg>

        <div className="reel-in">
          <div className="reel-copy">
            <h1>
              UM6P
              <br />
              Shorts
            </h1>
            <p>{t.comingSoon}</p>
          </div>

          <div className="reel-info">
            <div className="reel-channel">
              <img src="/favicon.svg" alt="" width="36" height="36" />
              <b>Times of UM6P</b>
              <button className={`btn btn-small ${mine.follow ? 'btn-play' : 'btn-ghost'}`} aria-pressed={mine.follow} onClick={() => toggle('follow')}>
                {mine.follow ? t.following : t.follow}
              </button>
            </div>
            <p>{t.shortsCaption}</p>
          </div>

          <div className="reel-rail">
            <button aria-pressed={mine.like} onClick={() => toggle('like')}>
              <span className={`round ${mine.like ? 'round-solid' : ''}`}>{Icon.heart}</span>
              {t.like}
            </button>
            <button ref={commentBtn} aria-expanded={comments} onClick={() => setComments((c) => !c)}>
              <span className="round">{Icon.comment}</span>
              {t.comment}
            </button>
            <button onClick={share}>
              <span className="round">{copied ? Icon.check : Icon.share}</span>
              <span aria-live="polite">{copied ? t.copied : t.share}</span>
            </button>
            <button aria-pressed={mine.save} onClick={() => toggle('save')}>
              <span className={`round ${mine.save ? 'round-solid' : ''}`}>{Icon.bookmark}</span>
              {t.save}
            </button>
          </div>
        </div>

        {comments && (
          <div className="reel-sheet" role="dialog" aria-label={t.comments}>
            <div className="reel-sheet-head">
              <h2>{t.comments}</h2>
              <button className="round small" aria-label={t.close} onClick={closeComments} autoFocus>
                {Icon.close}
              </button>
            </div>
            <p>{t.commentsSoon}</p>
          </div>
        )}
      </div>
    </section>
  )
}
