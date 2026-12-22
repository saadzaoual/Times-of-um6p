import { ArticleModal, ShowPanel } from './components/Modals'
import Nav from './components/Nav'
import { Footer, Home, MyList, Podcasts, Read, Search, Shows } from './components/Pages'
import Player from './components/Player'
import Intro from './components/Intro'
import Settings from './components/Settings'
import Shorts from './components/Shorts'
import { AppProvider, useApp } from './store'

function Shell() {
  const app = useApp()
  const searching = app.searchQ !== null

  return (
    <>
      <div className="app">
        <Nav />
        <main id="main">
          {searching ? (
            <Search />
          ) : app.route === 'shows' ? (
            <Shows />
          ) : app.route === 'podcasts' ? (
            <Podcasts />
          ) : app.route === 'read' ? (
            <Read />
          ) : app.route === 'shorts' ? (
            <Shorts />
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
