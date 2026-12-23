import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { STRINGS, type Lang, type Strings } from './i18n'
import { isOnSite, type Article, type Episode, type Show } from './data/catalog'

export type Progress = Record<string, { t: number; d: number; at: number }>
export type Route = 'home' | 'shows' | 'podcasts' | 'read' | 'minutes' | 'list' | 'settings'
export type Mode = 'watch' | 'minutes' | 'read'
export type Theme = 'dark' | 'light'

/** `clean` tidies what an earlier version of the site saved. */
export function useStored<T>(key: string, init: T, clean = (v: T) => v) {
  const [v, setV] = useState<T>(() => {
    try {
      const s = localStorage.getItem(key)
      return s ? clean(JSON.parse(s) as T) : init
    } catch {
      return init
    }
  })
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(v))
  }, [key, v])
  return [v, setV] as const
}

type Ctx = {
  lang: Lang
  setLang: (l: Lang) => void
  /** Dark is the default; the choice is kept on this device */
  theme: Theme
  setTheme: (t: Theme) => void
  /** Muted trailers in the hero */
  autoplay: boolean
  setAutoplay: (on: boolean) => void
  clearProgress: () => void
  clearList: () => void
  /** The Times of UM6P logo intro: plays once per browser session, replayable from the profile menu */
  intro: boolean
  playIntro: () => void
  closeIntro: () => void
  t: Strings
  route: Route
  /** Read topic slug when the route is 'read', e.g. 'science-research'; null for all stories */
  topic: string | null
  mode: Mode
  go: (r: Route, topic?: string | null) => void
  /** The Watch / Minutes / Read switch: from Minutes or Read, Watch returns to the last Watch page; elsewhere it goes home */
  switchMode: (m: Mode) => void
  list: string[] // "show:<id>" or "ep:<id>"
  toggleList: (key: string) => void
  progress: Progress
  saveProgress: (id: string, t: number, d: number) => void
  modal: { show: Show; focus?: Episode } | null
  openShow: (show: Show, focus?: Episode) => void
  article: Article | null
  openArticle: (a: Article | null) => void
  playing: Episode | null
  play: (e: Episode | null) => void
  closeModal: () => void
  searchQ: string | null
  setSearchQ: (q: string | null) => void
}

const AppCtx = createContext<Ctx>(null!)
export const useApp = () => useContext(AppCtx)

const readRoute = (): { route: Route; topic: string | null } => {
  const [first, topic] = location.hash.replace(/^#\/?/, '').split('/')
  const r = first === 'shorts' ? 'minutes' : first // the name before: old links still work
  const route = (['shows', 'podcasts', 'read', 'minutes', 'list', 'settings'].includes(r) ? r : 'home') as Route
  return { route, topic: route === 'read' && topic ? topic : null }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [savedLang, setLang] = useStored<Lang>('tou.lang', 'en')
  // a language saved by an earlier version may no longer exist
  const lang: Lang = savedLang in STRINGS ? savedLang : 'en'
  const [theme, setThemeState] = useStored<Theme>('tou.theme', 'dark')
  const [autoplay, setAutoplay] = useStored<boolean>('tou.autoplay', true)
  const [intro, setIntro] = useState(() => {
    try {
      return !sessionStorage.getItem('tou.intro')
    } catch {
      return true
    }
  })
  const playIntro = useCallback(() => setIntro(true), [])
  const closeIntro = useCallback(() => {
    setIntro(false)
    try {
      sessionStorage.setItem('tou.intro', '1')
    } catch {
      /* private mode: the intro just plays again next load */
    }
  }, [])
  const [list, setList] = useStored<string[]>('tou.list', [], (l) => l.filter(isOnSite))
  const [progress, setProgress] = useStored<Progress>('tou.progress', {}, (p) => Object.fromEntries(Object.entries(p).filter(([id]) => isOnSite('ep:' + id))))
  const [loc, setLoc] = useState(readRoute)
  const { route, topic } = loc
  const lastWatch = useRef<Route>(route === 'read' || route === 'minutes' ? 'home' : route)
  if (route !== 'read' && route !== 'minutes' && route !== 'settings') lastWatch.current = route
  const [modal, setModal] = useState<Ctx['modal']>(null)
  const [article, setArticle] = useState<Article | null>(null)
  const [playing, setPlaying] = useState<Episode | null>(null)
  const [searchQ, setSearchQ] = useState<string | null>(null)

  useEffect(() => {
    const on = () => setLoc(readRoute())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  // cross-fades where the browser can; the attribute is set right away (not in an effect) so the
  // view transition captures the new theme
  const setTheme = useCallback(
    (th: Theme) => {
      const run = () =>
        flushSync(() => {
          applyTheme(th)
          setThemeState(th)
        })
      if (!('startViewTransition' in document) || matchMedia('(prefers-reduced-motion: reduce)').matches) return run()
      // the nav's own slow fade would lag behind the page and look grey for a moment
      const root = document.documentElement
      root.classList.add('is-theming')
      const fade = document.startViewTransition(run)
      fade.ready.catch(() => {}) // skipped, e.g. in a hidden tab: the theme still changes
      fade.finished.catch(() => {}).then(() => root.classList.remove('is-theming'))
    },
    [setThemeState],
  )
  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  const go = useCallback((r: Route, tp: string | null = null) => {
    location.hash = r === 'home' ? '/' : '/' + r + (r === 'read' && tp ? '/' + tp : '')
    setSearchQ(null)
    window.scrollTo({ top: 0 })
  }, [])

  const toggleList = useCallback(
    (key: string) => setList((l) => (l.includes(key) ? l.filter((k) => k !== key) : [key, ...l])),
    [setList],
  )

  const saveProgress = useCallback(
    (id: string, t: number, d: number) => setProgress((p) => ({ ...p, [id]: { t, d, at: Date.now() } })),
    [setProgress],
  )

  const value = useMemo<Ctx>(
    () => ({
      lang,
      setLang,
      theme,
      setTheme,
      autoplay,
      setAutoplay,
      clearProgress: () => setProgress({}),
      intro,
      playIntro,
      closeIntro,
      clearList: () => setList([]),
      t: STRINGS[lang],
      route,
      topic,
      mode: route === 'read' || route === 'minutes' ? route : 'watch',
      go,
      switchMode: (m) => go(m !== 'watch' ? m : route === 'read' || route === 'minutes' ? lastWatch.current : 'home'),
      list,
      toggleList,
      progress,
      saveProgress,
      modal,
      openShow: (show, focus) => {
        setArticle(null)
        setModal({ show, focus })
      },
      article,
      openArticle: (a) => {
        setModal(null)
        setArticle(a)
      },
      playing,
      play: (e) => setPlaying(e),
      closeModal: () => {
        setModal(null)
        setArticle(null)
      },
      searchQ,
      setSearchQ,
    }),
    [lang, setLang, theme, setTheme, autoplay, setAutoplay, intro, playIntro, closeIntro, setProgress, setList, route, topic, go, list, toggleList, progress, saveProgress, modal, article, playing, searchQ],
  )

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>
}

function applyTheme(th: Theme) {
  document.documentElement.dataset.theme = th
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', th === 'light' ? '#f5f2ee' : '#0a0a0a')
}

// Scroll lock that tolerates stacked layers (a player opened over a modal).
let locks = 0
export const lockScroll = () => {
  locks++
  document.body.classList.add('locked')
}
export const unlockScroll = () => {
  locks = Math.max(0, locks - 1)
  if (!locks) document.body.classList.remove('locked')
}
