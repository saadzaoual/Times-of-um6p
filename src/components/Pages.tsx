import { ARTICLES, EP, ORIGINALS, SHOWS, START_HERE, TOP5, freshPicker, isCollection, isPodcast, latestPerPodcast, newEpisodes, show, type Episode } from '../data/catalog'
import { useApp } from '../store'
import { EpCard, OriginalCard, PosterCard } from './Cards'
import { StoriesToRead } from './Feature'
import Hero from './Hero'
import { Logo } from './Nav'
import Row, { SHOWN } from './Row'
import Top5 from './Top5'

function ContinueRow() {
  const app = useApp()
  const eps = Object.entries(app.progress)
    .filter(([id, p]) => EP[id] && p.t > 10 && (!p.d || p.t / p.d < 0.95))
    .sort((a, b) => b[1].at - a[1].at)
    .map(([id]) => EP[id])
  if (!eps.length) return null
  return (
    <Row title={app.t.continueWatching}>
      {eps.map((e) => (
        <EpCard key={e.id} ep={e} />
      ))}
    </Row>
  )
}

function ListRow() {
  const app = useApp()
  if (!app.list.length) return null
  return (
    <Row title={app.t.myList} onTitle={() => app.go('list')}>
      {app.list.map((k) => {
        const [kind, id] = k.split(':')
        if (kind === 'ep' && EP[id]) return <EpCard key={k} ep={EP[id]} />
        if (kind === 'show') return <EpCard key={k} ep={show(id).eps[0]} />
        return null
      })}
    </Row>
  )
}

export function Home() {
  const { t, go } = useApp()
  const eps = (list: Episode[], showShow = true) => list.map((e) => <EpCard key={e.id} ep={e} showShow={showShow} />)
  // the ranking has to be complete, so the rows work around it
  const fresh = freshPicker(SHOWN, TOP5)
  const newest = fresh(newEpisodes(), 2)
  const water = fresh(show('empower').eps.filter((e) => e.s?.startsWith('Water')))
  const archive = fresh(show('archive').eps)
  const specials = fresh(show('specials').eps)
  return (
    <>
      <Hero />
      <div className="rows">
        <ContinueRow />
        <Row title={t.originals}>
          {ORIGINALS.map((o) => (
            <OriginalCard key={o.id} o={o} />
          ))}
        </Row>
        <Row
          tabs={[
            { label: t.newEpisodes, cards: eps(newest.eps), shown: newest.shown },
            { label: t.startHere, cards: eps(START_HERE.map((id) => EP[id])), shown: SHOWN },
          ]}
        />
        <Top5 />
        <StoriesToRead articles={ARTICLES.slice(0, 5)} />
        <Row
          tabs={[
            { label: t.water, cards: eps(water.eps), shown: water.shown },
            { label: t.cyber, cards: eps(show('cyberhub').eps, false), shown: SHOWN },
            { label: t.podcasts, cards: eps(latestPerPodcast()), shown: SHOWN },
            { label: t.whatsUpMonths, cards: eps([...show('whats-up').eps].reverse(), false), shown: SHOWN },
          ]}
        />
        <ListRow />
        <Row title={t.allShows} variant="tall" onTitle={() => go('shows')} shown={SHOWN}>
          {SHOWS.filter((s) => !isCollection(s) && s.id !== 'whats-up').map((s) => (
            <PosterCard key={s.id} show={s} />
          ))}
        </Row>
        <Row title={t.archive} note={t.archiveNote} shown={archive.shown}>
          {eps(archive.eps, false)}
        </Row>
        <Row title={t.specials} note={t.specialsNote} shown={specials.shown}>
          {eps(specials.eps, false)}
        </Row>
      </div>
    </>
  )
}

function PageHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="page-head">
      <h1>{title}</h1>
      {children}
    </div>
  )
}

export function Shows() {
  const { t } = useApp()
  const series = SHOWS.filter((s) => !isPodcast(s) && !isCollection(s))
  const cols = SHOWS.filter(isCollection)
  return (
    <div className="page">
      <PageHead title={t.shows} />
      <div className="rows">
        <Row title={t.series} variant="tall">
          {series.map((s) => (
            <PosterCard key={s.id} show={s} />
          ))}
        </Row>
        <Row title={t.collections} variant="tall">
          {cols.map((s) => (
            <PosterCard key={s.id} show={s} />
          ))}
        </Row>
        {[...series, ...cols].map((s) => (
          <Row key={s.id} title={s.title}>
            {(s.id === 'whats-up' ? [...s.eps].reverse() : s.eps).map((e) => (
              <EpCard key={s.id + e.id} ep={e} showShow={e.show !== s} />
            ))}
          </Row>
        ))}
      </div>
    </div>
  )
}

export function Podcasts() {
  const { t } = useApp()
  const pods = SHOWS.filter(isPodcast)
  return (
    <div className="page">
      <PageHead title={t.podcasts} />
      <div className="rows">
        <Row title={t.latestPodcasts}>
          {latestPerPodcast().map((e) => (
            <EpCard key={e.id} ep={e} />
          ))}
        </Row>
        <Row title={t.allShows} variant="tall">
          {pods.map((s) => (
            <PosterCard key={s.id} show={s} />
          ))}
        </Row>
        {pods.map((s) => (
          <Row key={s.id} title={s.title}>
            {s.eps.map((e) => (
              <EpCard key={e.id} ep={e} showShow={false} />
            ))}
          </Row>
        ))}
      </div>
    </div>
  )
}

export function MyList() {
  const app = useApp()
  const { t } = app
  return (
    <div className="page">
      <PageHead title={t.myList} />
      {app.list.length === 0 ? (
        <div className="empty">
          <p className="empty-title">{t.emptyList}</p>
          <p>{t.emptyListHint}</p>
          <button className="btn btn-play" onClick={() => app.go('shows')}>
            {t.browseShows}
          </button>
        </div>
      ) : (
        <div className="grid">
          {app.list.map((k) => {
            const [kind, id] = k.split(':')
            if (kind === 'show') return <PosterCard key={k} show={show(id)} />
            if (kind === 'ep' && EP[id]) return <EpCard key={k} ep={EP[id]} />
            return null
          })}
        </div>
      )}
    </div>
  )
}

export function Footer() {
  const { t, go } = useApp()
  return (
    <footer className="footer">
      <div className="footer-cols">
        <div>
          <Logo className="footer-logo" />
          <p className="footer-tag">{t.tagline}</p>
          <p className="footer-note">{t.contentLang}</p>
        </div>
        <nav>
          <button onClick={() => go('shows')}>{t.shows}</button>
          <button onClick={() => go('podcasts')}>{t.podcasts}</button>
          <button onClick={() => go('read')}>{t.read}</button>
          <button onClick={() => go('list')}>{t.myList}</button>
        </nav>
        <nav>
          <a href="https://times-of-um6p.com" target="_blank" rel="noreferrer">{t.about}</a>
          <a href="https://times-of-um6p.com/contribute-2/" target="_blank" rel="noreferrer">{t.contribute}</a>
          <a href="https://times-of-um6p.com/contacts/" target="_blank" rel="noreferrer">{t.contact}</a>
        </nav>
      </div>
      <div className="footer-base">
        <span>© 2026 University Mohammed VI Polytechnic</span>
        <span>Empowering Minds.</span>
      </div>
    </footer>
  )
}

