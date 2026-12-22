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

// some source descriptions were cut at an abbreviation ("In this episode, Mr."): drop that last fragment
const whole = (d: string) => d.replace(/([.!?”"])\s+[^.!?]*\b(?:Mr|Mrs|Ms|Dr|Prof)\.$/, '$1')

export const EP: Record<string, Episode> = {}
export const SHOWS: Show[] = rawShows.map((rs) => {
  const show = { ...rs, eps: [] } as unknown as Show
  show.eps = rs.eps.map((e, i) => {
    const ep: Episode = { ...e, desc: whole(e.desc), n: i + 1, show }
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
export const DIGEST = raw.digest as { k: string; t: string }[]

// Read topics, in the order the nav shows them
export const TOPICS = ['Science & Research', 'Campus Life', 'Innovation & Enterprise', 'Africa & the World', 'Recognition']
export const topicSlug = (t: string) => t.toLowerCase().replace(/&/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
export const topicFromSlug = (slug: string | null) => TOPICS.find((t) => topicSlug(t) === slug) ?? null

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
  { ep: '0Kl7YqSFXrY', tagline: 'The UM6P monthly digest: everything that happened on campus in November, in one short episode.', start: 8 },
  { ep: 'nXtWqColvCc', tagline: 'Nobel laureate Sir Richard Roberts takes molecular biology apart, piece by piece, on the Benguerir campus.', start: 40 },
  { ep: 'OksaBsaGp1E', tagline: 'Long before pipes and pumps, the medinas of Morocco knew how to keep every drop. Saad Tazi shows how.', start: 30 },
  { ep: 'hBngHvxAi8I', tagline: 'Red teams, bug bounties and the people building Morocco’s cybersecurity scene, in their own words.', start: 25 },
  { ep: 'UpocGjL7jys', tagline: 'From Cameroon to the Republic of Congo: how communities are living through climate change, and adapting.', start: 20 },
]

export const START_HERE = ['nXtWqColvCc', 'OksaBsaGp1E', '9HFPHZnHPyU', 'X5LyJ-E50ws', 'Nl7VnJa8wlI', 'C9oedjX6AuM', 'bimaU6qOgrQ', 'yXrYoAkj77c', 'ijXEvs3SnEo', 'icGE0012zjc']

// Sample ranking for the prototype. At launch this comes from real view counts.
export const TOP5 = ['0Kl7YqSFXrY', 'nXtWqColvCc', 'hBngHvxAi8I', 'Lan_Mg99kLg', 'OksaBsaGp1E']

export const latestPerPodcast = () =>
  SHOWS.filter(isPodcast).map((s) => s.eps[s.eps.length - 1])

export const newEpisodes = () =>
  ALL_EPS.filter((e) => e.date)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 14)

export const relatedArticles = (s: Show, n = 4) => {
  if (!s.kw) return []
  const re = new RegExp(s.kw, 'i')
  return ARTICLES.filter((a) => re.test(a.title + ' ' + a.excerpt)).slice(0, n)
}

export const fmtDate = (d: string, lang = 'en') => {
  if (!d) return ''
  const loc = lang === 'fr' ? 'fr-FR' : 'en-GB'
  return new Date(d).toLocaleDateString(loc, { day: 'numeric', month: 'long', year: 'numeric' })
}
export const isNew = (d: string) => !!d && Date.now() - new Date(d).getTime() < 1000 * 60 * 60 * 24 * 45

export function search(q: string) {
  const s = q.trim().toLowerCase()
  if (!s) return { eps: [], shows: [], articles: [] }
  const has = (t: string | undefined) => !!t && t.toLowerCase().includes(s)
  return {
    shows: SHOWS.filter((x) => has(x.title) || has(x.blurb) || has(x.host)),
    eps: ALL_EPS.filter((e) => has(e.title) || e.guests.some(has) || has(e.show.title) || has(e.desc)).slice(0, 24),
    articles: ARTICLES.filter((a) => has(a.title) || has(a.excerpt) || has(a.topic) || has(a.series ?? '')).slice(0, 12),
  }
}
