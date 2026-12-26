import { useEffect, useState } from 'react'

import { site } from '../data/portfolio'
import { asset } from '../lib/asset'
import { Download } from './Icons'

export function Header() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="container site-header__inner">
        <a className="brand" href="#top" aria-label={site.ui.homeLabel}>
          <span className="brand__name">{site.name}</span>
        </a>

        <nav className="nav" aria-label={site.ui.mainNavLabel}>
          {site.nav.map((item) => (
            <a key={item.href} className="nav__link" href={item.href}>
              {item.label}
            </a>
          ))}
          <a className="nav__cv" href={asset(site.cv.file)} download={site.cv.downloadName}>
            {site.cv.label}
            <Download />
          </a>
        </nav>
      </div>
    </header>
  )
}
