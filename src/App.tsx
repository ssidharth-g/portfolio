import { Backdrop } from './components/Backdrop'
import { Contact } from './components/Contact'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Work } from './components/Work'
import { site } from './data/portfolio'
import { useReveal } from './lib/useReveal'

export function App() {
  useReveal()

  return (
    <div id="top" className="page">
      <a className="skip-link" href="#main">
        {site.ui.skipToContent}
      </a>
      <Backdrop />
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Work />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
