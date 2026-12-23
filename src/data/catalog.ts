import raw from './catalog.json'

export type Show = {
  id: string
  title: string
  kind: string
  blurb: string
  host?: string
  total?: number
  kw: string
  eps: Episode[]
}

export type Episode = {
  id: string // YouTube id
  title: string
  when?: string
  s?: string // season label
  guests: string[]
  date: string
  desc: string
  n: number
  show: Show
}

export type Article = {
  id: number
  date: string
  title: string
  cardTitle: string
  excerpt: string
  img: string
  link: string
  topic: string
  series: string | null
  video: string | null
}

type RawShow = Omit<Show, 'eps'> & { eps: Omit<Episode, 'n' | 'show'>[]; refs?: string[] }

const rawShows = raw.shows as unknown as RawShow[]

export const EP: Record<string, Episode> = {}
export const SHOWS: Show[] = rawShows.map((rs) => {
  const show = { ...rs, eps: [] } as unknown as Show
  show.eps = rs.eps.map((e, i) => {
    const ep: Episode = { ...e, n: i + 1, show }
    EP[ep.id] = ep
    return ep
  })
  return show
})
// collections reuse episodes of other shows: one video, several places
rawShows.forEach((rs, i) => {
  if (rs.refs) SHOWS[i].eps = SHOWS[i].eps.concat(rs.refs.map((id) => EP[id]).filter(Boolean))
})

export const ALL_EPS = Object.values(EP)
export const ARTICLES = (raw.articles as Article[]).map((a) => ({
  ...a,
  title: a.title.replace(/^\s*(science\s*pulse|um6p impact series)\s*\|\s*/i, ''),
}))
// news from um6p.ma, each linked to its own page. Not shown for now: the Read page has no news block
export const DIGEST = raw.digest as { k: string; t: string; link: string }[]

// Read topics, in the order the nav shows them
export const TOPICS = ['Science & Research', 'Campus Life', 'Innovation & Enterprise', 'Africa & the World', 'Recognition']
export const topicSlug = (t: string) => t.toLowerCase().replace(/&/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
export const topicFromSlug = (slug: string | null) => TOPICS.find((t) => topicSlug(t) === slug) ?? null

/** Whether a saved "show:<id>" or "ep:<id>" is still on the site. */
export const isOnSite = (key: string) => {
  const [kind, id] = key.split(/:(.*)/)
  return kind === 'show' ? SHOWS.some((s) => s.id === id) : id in EP
}

export const show = (id: string) => SHOWS.find((s) => s.id === id)!
export const isPodcast = (s: Show) => s.kind === 'Podcast'
export const isCollection = (s: Show) => s.kind === 'Collection'

// ---- images -------------------------------------------------------------
export const thumb = (id: string, size: 'max' | 'hq' = 'max') =>
  `https://i.ytimg.com/vi/${id}/${size === 'max' ? 'maxresdefault' : 'hqdefault'}.jpg`
export const fullImg = (u: string) => u.replace(/-\d+x\d+(\.\w+)$/, '$1')

// ---- brand (from the Times of UM6P brand guidelines, v1.0) ---------------
// Programmes with an official sub-brand: logo (white + Braise letter, for dark
// backgrounds and images), a 16:9 card visual and a 2:3 poster.
// The visuals are the brand kit's mock-up images: replace with production photos.
export type Brand = { logo: string; logoInk: string; card: string; poster: string }
const brand = (logo: string, art: string): Brand => ({
  logo: `/brand/logos/${logo}_color-dark.svg`,
  logoInk: `/brand/logos/${logo}_color-light.svg`, // for the light page; only live programmes have the file here
  card: `/brand/art/card-${art}.jpg`,
  poster: `/brand/art/poster-${art}.jpg`,
})
export const BRAND: Record<string, Brand> = {
  'whats-up': brand('whats-up', 'whatsup'),
  empower: brand('empower', 'empower'),
  echoes: brand('echoes', 'echoes'),
}
export const brandOf = (s: Show): Brand | undefined => BRAND[s.id]

/** The six Times Originals from the brand guidelines. Three already have episodes;
    the other three are announced formats, shown as coming soon until they launch. */
export type Original = Brand & { id: string; name: string; kind: string; blurb: string; show?: Show }
const soon = (id: string, logo: string, art: string, name: string, kind: string, blurb: string): Original => ({ id, name, kind, blurb, ...brand(logo, art) })
const live = (id: string): Original => {
  const s = show(id)
  return { id, name: s.title, kind: s.kind, blurb: s.blurb, show: s, ...BRAND[id] }
}
export const ORIGINALS: Original[] = [
  live('echoes'),
  live('empower'),
  live('whats-up'),
  soon('pulse-n-talk', 'pulse-n-talk', 'pulse', 'Pulse n’talk', 'Debate', 'Two points of view, one hard question, and the time to get to the bottom of it.'),
  soon('openmic', 'openmic', 'openmic', 'Openmic', 'Open stage', 'The students’ stage: slam, music and stand-up.'),
  soon('stars', 'stars', 'stars', 'Stars', 'Portraits', 'Researchers, students and alumni who shine.'),
]

// ---- editorial picks (prototype) ---------------------------------------
// Hero slides: chosen by editors. The start offset skips each video's intro.
export const FEATURED: { ep: string; tagline: string; start: number }[] = [
  { ep: '0Kl7YqSFXrY', tagline: 'The UM6P monthly digest: November’s news from campus and beyond, in one short episode.', start: 8 },
  { ep: 'Wc5TvkMyXzQ', tagline: 'What does Darija share with Classical Arabic, Amazigh and French? Language expert Ismail Raqi explains, with host Ahmed Tayel.', start: 60 },
  { ep: 'OksaBsaGp1E', tagline: 'Long before pipes and pumps, the medinas of Morocco knew how to keep every drop. Saad Tazi shows how.', start: 30 },
  { ep: 'hBngHvxAi8I', tagline: 'What does a red team do? Fahd Abida explains how to attack an organisation the way a real intruder would, so it learns to defend itself.', start: 25 },
  { ep: 'UpocGjL7jys', tagline: 'From Cameroon to the Republic of Congo: how communities are living through climate change, and adapting.', start: 20 },
]

export const START_HERE = ['OksaBsaGp1E', '9HFPHZnHPyU', 'Nl7VnJa8wlI', 'C9oedjX6AuM', 'bimaU6qOgrQ', 'yXrYoAkj77c', 'ijXEvs3SnEo', 'icGE0012zjc']

// Sample ranking for the prototype. At launch this comes from real view counts.
export const TOP5 = ['0Kl7YqSFXrY', 'hBngHvxAi8I', 'OksaBsaGp1E', 'icGE0012zjc', 'yXrYoAkj77c']

export const latestPerPodcast = () =>
  SHOWS.filter(isPodcast)
    .map((s) => s.eps[s.eps.length - 1])
    .sort((a, b) => b.date.localeCompare(a.date))

/** Of our own shows only: the archive and other departments' films have their own rows. */
export const newEpisodes = () =>
  ALL_EPS.filter((e) => e.date && !isCollection(e.show))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 14)

/** No video twice when a page opens. Rows ask in page order and lead with what no earlier row
    shows; anything already on the page waits behind that row's "+N more", so nothing goes missing.
    `perShow` keeps one busy show from filling the front of a mixed row. */
export function freshPicker(max: number, taken: string[] = []) {
  const seen = new Set(taken)
  return (eps: Episode[], perShow = Infinity) => {
    const first: Episode[] = []
    for (const e of eps) {
      if (first.length === max) break
      if (!seen.has(e.id) && first.filter((x) => x.show === e.show).length < perShow) first.push(e)
    }
    first.forEach((e) => seen.add(e.id))
    return { eps: [...first, ...eps.filter((e) => !first.includes(e))], shown: first.length }
  }
}

/** Videos to watch, on the Read page: the newest episode of five of our own shows. */
export const videosToWatch = () =>
  ['whats-up', 'empower', 'echoes', 'cyberhub', 'the-stream'].map((id) => show(id).eps.reduce((a, b) => (b.date > a.date ? b : a)))

/** The Read page, planned so that each story sits in one block only. Articles are newest first. */
export function readPlan() {
  const [lead, ...rest] = ARTICLES
  const pulse = rest.filter((a) => a.series === 'Science Pulse')
  const honours = rest.filter((a) => a.topic === 'Recognition')
  const free = rest.filter((a) => !pulse.includes(a) && !honours.includes(a))
  const headlines = free.slice(0, 3)
  // sample ranking for the prototype, like TOP5: at launch this comes from real view counts
  const mostRead = free.slice(3, 8)
  const used = new Set([lead, ...pulse, ...honours, ...headlines, ...mostRead])
  const topics = TOPICS.filter((t) => t !== 'Recognition').map((topic) => {
    const all = ARTICLES.filter((a) => a.topic === topic)
    const fresh = all.filter((a) => !used.has(a))
    const picks = (fresh.length ? fresh : all).slice(0, 2)
    picks.forEach((a) => used.add(a))
    return { topic, all, picks }
  })
  return { lead, headlines, mostRead, pulse, topics, honours, latest: rest.slice(0, 14).filter((a) => !used.has(a)) }
}

export const relatedArticles = (s: Show, n = 4) => {
  if (!s.kw) return []
  // from the start of a word: "cultur" must not find "agriculture", nor "cities" "capacities"
  const re = new RegExp(`\\b(?:${s.kw})`, 'i')
  return ARTICLES.filter((a) => re.test(a.title + ' ' + a.excerpt)).slice(0, n)
}

export const fmtDate = (d: string, lang = 'en') => {
  if (!d) return ''
  const loc = lang === 'fr' ? 'fr-FR' : 'en-GB'
  return new Date(d).toLocaleDateString(loc, { day: 'numeric', month: 'long', year: 'numeric' })
}
export const isNew = (d: string) => !!d && Date.now() - new Date(d).getTime() < 1000 * 60 * 60 * 24 * 45
