import { site } from '../data/portfolio'
import { ArrowUp } from './Icons'

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <p>{site.footer.copyright}</p>
        <p className="footer__note">{site.footer.note}</p>
        <a className="footer__top" href="#top">
          {site.footer.backToTop}
          <ArrowUp />
        </a>
      </div>
    </footer>
  )
}
