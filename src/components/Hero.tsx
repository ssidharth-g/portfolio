import { site } from '../data/portfolio'
import { asset } from '../lib/asset'
import { ArrowDown } from './Icons'

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__orbit" aria-hidden="true">
        <span className="hero__ring hero__ring--a" />
        <span className="hero__ring hero__ring--b" />
        <span className="hero__ring hero__ring--c" />
        <span className="hero__core" />
        <span className="hero__spin hero__spin--a" />
        <span className="hero__spin hero__spin--b" />
      </div>

      <div className="container hero__inner">
        <div className="hero__top">
          <p className="hero__role">{site.title}</p>
          <p className="hero__folio">{site.portfolioLabel}</p>
        </div>

        <div className="hero__center">
          <div className="hero__profile">
            <img
              className="hero__portrait"
              src={asset(site.portrait)}
              alt={`Portrait of ${site.name}`}
              width={1024}
              height={1536}
              decoding="async"
              fetchPriority="high"
            />
            <h1 id="hero-title" className="hero__name">
              {site.name}
            </h1>
          </div>
        </div>

        <div className="hero__bottom">
          <p className="hero__bio">{site.bio}</p>
          <a className="hero__scroll" href="#work">
            <span>{site.scrollCue}</span>
            <span className="hero__scroll-line" aria-hidden="true" />
            <ArrowDown />
          </a>
        </div>
      </div>
    </section>
  )
}
