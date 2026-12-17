import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { STRINGS, type Lang, type Strings } from './i18n'
import type { Article, Episode, Show } from './data/catalog'

export type Progress = Record<string, { t: number; d: number; at: number }>
export type Route = 'home' | 'shows' | 'podcasts' | 'read' | 'list' | 'settings'
export type Mode = 'watch' | 'read'
export type Theme = 'dark' | 'light'

function useStored<T>(key: string, init: T) {
  const [v, setV] = useState<T>(() => {
    try {
      const s = localStorage.getItem(key)
      return s ? (JSON.parse(s) as T) : init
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
  /** Muted trailers in the hero and the show sheet */
  autoplay: boolean
  setAutoplay: (on: boolean) => void
  clearProgress: () => void
  clearList: () => void
  t: Strings
  route: Route
  /** Read topic slug when the route is 'read', e.g. 'science-research'; null for all stories */
  topic: string | null
  mode: Mode
  go: (r: Route, topic?: string | null) => void
  /** The Watch / Read switch: from Read, Watch returns to the last Watch page; elsewhere it goes home */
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
  const [r, topic] = location.hash.replace(/^#\/?/, '').split('/')
  const route = (['shows', 'podcasts', 'read', 'list', 'settings'].includes(r) ? r : 'home') as Route
  return { route, topic: route === 'read' && topic ? topic : null }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useStored<Lang>('tou.lang', 'en')
  const [theme, setThemeState] = useStored<Theme>('tou.theme', 'dark')
  const [autoplay, setAutoplay] = useStored<boolean>('tou.autoplay', true)
  const [list, setList] = useStored<string[]>('tou.list', [])
  const [progress, setProgress] = useStored<Progress>('tou.progress', {})
  const [loc, setLoc] = useState(readRoute)
  const { route, topic } = loc
  const lastWatch = useRef<Route>(route === 'read' ? 'home' : route)
  if (route !== 'read' && route !== 'settings') lastWatch.current = route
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
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])

  // the attribute is set right away (not in an effect) so a view transition can capture the new theme
  const setTheme = useCallback(
    (th: Theme) => {
      applyTheme(th)
      setThemeState(th)
    },
    [setThemeState],
  )
  useEffect(() => applyTheme(theme), [theme])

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
      clearList: () => setList([]),
      t: STRINGS[lang],
      route,
      topic,
      mode: route === 'read' ? 'read' : 'watch',
      go,
      switchMode: (m) => go(m === 'read' ? 'read' : route === 'read' ? lastWatch.current : 'home'),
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
    [lang, setLang, theme, setTheme, autoplay, setAutoplay, setProgress, setList, route, topic, go, list, toggleList, progress, saveProgress, modal, article, playing, searchQ],
  )

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>
}

function applyTheme(th: Theme) {
  document.documentElement.dataset.theme = th
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', th === 'light' ? '#f4f4f2' : '#141414')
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
