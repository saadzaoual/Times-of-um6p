import { ArticleModal, ShowPanel } from './components/Modals'
import Nav from './components/Nav'
import { Footer, Home, MyList, Podcasts, Shows } from './components/Pages'
import Read from './components/ReadPage'
import Player from './components/Player'
import Search from './components/Search'
import Intro from './components/Intro'
import Settings from './components/Settings'
import Minutes from './components/Minutes'
import { AppProvider, useApp } from './store'

function Shell() {
  const app = useApp()
  const searching = app.searchQ !== null

  return (
    <>
      <div className="app" inert={searching}>
        <Nav />
        <main id="main">
          {app.route === 'shows' ? (
            <Shows />
          ) : app.route === 'podcasts' ? (
            <Podcasts />
          ) : app.route === 'read' ? (
            <Read />
          ) : app.route === 'minutes' ? (
            <Minutes />
          ) : app.route === 'list' ? (
            <MyList />
          ) : app.route === 'settings' ? (
            <Settings />
          ) : (
            <Home />
          )}
        </main>
        <Footer />
      </div>
      {searching && <Search />}
      {app.modal && <ShowPanel />}
      {app.article && <ArticleModal />}
      {app.playing && <Player />}
      {app.intro && <Intro />}
    </>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  )
}
