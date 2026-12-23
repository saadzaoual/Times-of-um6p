/*
  Search. Everything on the site (shows, videos, stories) is one small index that lives in the
  page, so results follow every key without a server.

  - Every word of the question must be found somewhere: title and guest count most, then the show,
    then the description. Small words ("about", "with", "sur") are ignored, so a sentence works.
  - A word also stands for its neighbours (MEANS): "farming" finds soil and crops, and the French
    word finds the English content.
  - A word nobody uses is taken for a typing mistake and replaced by the nearest one that exists.
*/
import { ALL_EPS, ARTICLES, SHOWS, START_HERE, EP, type Article, type Episode, type Show } from './catalog'

export type Kind = 'any' | 'watch' | 'read'
export type Item = { key: string } & ({ type: 'show'; show: Show } | { type: 'video'; ep: Episode } | { type: 'story'; a: Article })
type Doc = Item & { fields: [string[], number][]; text: string; date: string; guests: string[] }
export type Found = {
  items: Item[]
  /** What the words were understood as, to underline them in the results */
  marks: string[]
  /** The question with its typing mistakes corrected, when there were any */
  fixed: string | null
  /** "podcasts to watch", "articles about…": the kind asked for in words */
  kind: Kind
}

const flat = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\b(l|d|qu|j|n|m|c)['’]/g, ' ') // l'eau, d'Afrique
    .replace(/['’]/g, '') // what's, Africa's
const split = (s: string) => flat(s).split(/[^a-z0-9]+/).filter(Boolean)

const doc = (item: Item, date: string, guests: string[], fields: [string, number][]): Doc => ({
  ...item,
  date,
  guests,
  fields: fields.map(([text, weight]) => [split(text), weight]),
  text: ' ' + split(fields.map(([text]) => text).join(' ')).join(' ') + ' ',
})
const DOCS: Doc[] = [
  ...SHOWS.map((show) =>
    doc({ key: 'show:' + show.id, type: 'show', show }, '', [], [[show.title, 9], [show.host ?? '', 5], [show.kind, 3], [show.blurb, 2]]),
  ),
  ...ALL_EPS.map((ep) =>
    doc({ key: 'ep:' + ep.id, type: 'video', ep }, ep.date, ep.guests, [
      [ep.title, 6],
      [ep.guests.join(' '), 6],
      [ep.show.title, 4],
      [`${ep.show.host ?? ''} ${ep.show.kind} ${ep.s ?? ''}`, 2],
      [ep.desc, 2],
    ]),
  ),
  ...ARTICLES.map((a) =>
    doc({ key: 'story:' + a.id, type: 'story', a }, a.date, [], [[`${a.cardTitle} ${a.title}`, 6], [a.series ?? '', 4], [a.topic, 3], [a.excerpt, 2]]),
  ),
]

/** Words that carry no meaning in a question, in English and French. */
const SMALL = new Set(
  'a an the i im want to or and of for in on at by from with about something anything some any me my show find please is are it that this un une le la les l de du des d et ou au aux en sur avec pour par je j veux voudrais quelque chose qui que dans moi ma mon'.split(' '),
)
const WATCH = new Set('watch video videos episode episodes film films regarder voir'.split(' '))
const READ = new Set('read story stories article articles lire histoire histoires'.split(' '))

/** Words that stand for one another. The first list is what people type, the second where it leads. */
const MEANS: [string, string][] = [
  ['water eau eaux', 'water groundwater aquifer desalination drought irrigation'],
  ['climate climat', 'climate drought resilience carbon weather'],
  ['farming farm farmer farmers agriculture agricole agriculteur', 'agricultur farm soil crop'],
  ['soil soils sol sols', 'soil critical'],
  ['cities city ville villes urban urbain urbanisme', 'city cities urban medina'],
  ['cybersecurity cybersecurite cyber hacking hacker securite', 'cyber hack'],
  ['health sante medecine medicine doctor medecin', 'health medic diabetes depression supplements disease'],
  ['energy energie solaire', 'energy solar photovoltaic hydrogen'],
  ['hydrogene', 'hydrogen'],
  ['ai ia', 'ai artificial intelligen'],
  ['culture culturel patrimoine heritage', 'cultur heritage amazigh dialects flag'],
  ['amazighe berbere', 'amazigh'],
  ['philosophie philosophe', 'philosophy'],
  ['afrique africain africaine', 'africa'],
  ['maroc marocain marocaine', 'morocc'],
  ['business entreprise entreprises entrepreneuriat entrepreneur startup startups', 'entrepreneur startup business enterprise'],
  ['campus', 'campus'],
  ['life vie', 'life'],
  ['student students etudiant etudiants', 'student'],
  ['research recherche chercheur chercheurs', 'research'],
  ['award awards prize prix distinction', 'award prize recognition named wins'],
  ['architecture architecte', 'architect'],
  ['language langue langues darija dialecte dialectes', 'dialects darija language'],
  ['music musique', 'music'],
  ['book books livre livres lecture', 'book habits lines'],
  ['depression deprime', 'depression'],
  ['diabete', 'diabetes'],
  ['drapeau', 'flag'],
  ['intelligentes intelligente', 'smart'],
]
const NEAR = new Map<string, string[]>()
MEANS.forEach(([say, mean]) => say.split(' ').forEach((w) => NEAR.set(w, mean.split(' '))))

const VOCAB = [...new Set(DOCS.flatMap((d) => d.fields.flatMap(([words]) => words)))]
const known = (w: string) => NEAR.has(w) || VOCAB.some((v) => v.startsWith(w))

/** How many letters to change to go from a to b; gives up past `max`. */
function distance(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    if (Math.min(...next) > max) return max + 1
    row = next
  }
  return row[b.length]
}
const LEXICON = [...new Set([...NEAR.keys(), ...VOCAB])]
/** "filosophy" sounds right */
const sound = (s: string) => s.replace(/ph/g, 'f')
function repair(w: string) {
  if (w.length < 4) return null
  const max = w.length > 7 ? 2 : 1
  let best: string | null = null
  let least = max + 1
  for (const v of LEXICON) {
    if (v.length < 4 || sound(v)[0] !== sound(w)[0]) continue
    const d = distance(sound(w), sound(v), max)
    if (d < least) [best, least] = [v, d]
  }
  return best
}

type Word = { exact: string; near: string[] }
/** Two letters are a word of their own ("AI"), not the start of "aims". */
const starts = (word: string, w: string) => (w.length < 3 ? word === w : word.startsWith(w))
const hit = (w: Word, words: string[]) => {
  let best = 0
  for (const x of words) {
    if (x === w.exact) return 1
    if (w.near.length ? starts(x, w.exact) : x.startsWith(w.exact)) best = Math.max(best, 0.85)
    else if (best < 0.5 && w.near.some((n) => starts(x, n))) best = 0.5
  }
  return best
}

export function find(q: string, kind: Kind = 'any', who: string | null = null): Found {
  let asked: Kind = 'any'
  const typed = split(q)
  const kept = typed.filter((w) => {
    if (SMALL.has(w)) return false
    if (WATCH.has(w) || READ.has(w)) {
      asked = WATCH.has(w) ? 'watch' : 'read'
      return false
    }
    return w.length > 1 || typed.length === 1
  })
  const k = kind === 'any' ? asked : kind
  let fixed = false
  const words: Word[] = kept.map((w) => {
    let exact = w
    if (!known(w)) {
      const single = w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : ''
      if (single && known(single)) exact = single
      else {
        const r = repair(w)
        if (r) [exact, fixed] = [r, true]
      }
    }
    return { exact, near: NEAR.get(exact) ?? [] }
  })

  if (!words.length && k === 'any' && !who) {
    // nothing asked yet: the editors' picks
    return { items: START_HERE.map((id) => ({ key: 'ep:' + id, type: 'video', ep: EP[id] })), marks: [], fixed: null, kind: k }
  }
  const name = who && ' ' + split(who).join(' ') + ' '
  const phrase = kept.length > 1 ? ' ' + kept.join(' ') : null
  const scored: [Doc, number][] = []
  for (const d of DOCS) {
    if (k === 'watch' && d.type === 'story') continue
    if (k === 'read' && d.type !== 'story') continue
    if (name && !d.guests.includes(who!) && !(d.type === 'story' && d.text.includes(name))) continue
    let score = 0
    const all = words.every((w) => {
      let best = 0
      for (const [list, weight] of d.fields) best = Math.max(best, hit(w, list) * weight)
      score += best
      return best > 0
    })
    if (!all) continue
    if (phrase && d.text.includes(phrase)) score += 4
    // without words, a list of shows says nothing: videos and stories, newest first
    if (!words.length && d.type === 'show') continue
    scored.push([d, score])
  }
  scored.sort(([a, x], [b, y]) => y - x || b.date.localeCompare(a.date))
  return {
    items: scored.map(([d]) => d),
    marks: words.flatMap((w) => [w.exact, ...w.near]),
    fixed: fixed ? words.map((w) => w.exact).join(' ') : null,
    kind: k,
  }
}

/** True when a word of a title is one the question was looking for. */
export const isMarked = (word: string, marks: string[]) => split(word).some((w) => marks.some((m) => m.length > 1 && starts(w, m)))

/** Subjects offered under the bar. Each is typed into it like any other question. */
export const SUBJECTS = [
  { en: 'Water', fr: 'Eau' },
  { en: 'Climate', fr: 'Climat' },
  { en: 'Farming', fr: 'Agriculture' },
  { en: 'Cities', fr: 'Villes' },
  { en: 'Cybersecurity', fr: 'Cybersécurité' },
  { en: 'Health', fr: 'Santé' },
  { en: 'Energy', fr: 'Énergie' },
  { en: 'AI', fr: 'IA' },
  { en: 'Culture', fr: 'Culture' },
  { en: 'Philosophy', fr: 'Philosophie' },
  { en: 'Africa', fr: 'Afrique' },
  { en: 'Business', fr: 'Entreprise' },
  { en: 'Campus life', fr: 'Vie du campus' },
]

/** Everyone who can be met in these results, the most present first. */
export function guestsFor(q: string, kind: Kind) {
  const all = [...new Set(ALL_EPS.flatMap((e) => e.guests))]
  return all
    .map((name) => ({ name, n: find(q, kind, name).items.length }))
    .filter((g) => g.n > 0)
    .sort((a, b) => b.n - a.n || a.name.localeCompare(b.name))
}
