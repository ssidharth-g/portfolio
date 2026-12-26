import { site } from '../data/portfolio'
import { asset } from '../lib/asset'
import { ArrowUpRight, Download } from './Icons'

export function Contact() {
  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="container">
        <div className="contact__inner" data-reveal>
          <p className="eyebrow">{site.contact.kicker}</p>

          <h2 id="contact-title" className="contact__title">
            <span>{site.contact.heading}</span>
            <em>{site.contact.headingAccent}</em>
          </h2>

          <div className="contact__actions">
            <a className="contact__email" href={`mailto:${site.contact.email}`}>
              {site.contact.email}
              <ArrowUpRight />
            </a>
            <a className="button" href={asset(site.cv.file)} download={site.cv.downloadName}>
              {site.cv.label}
              <Download />
            </a>
          </div>

          <div className="contact__details">
            <p className="contact__body">{site.contact.body}</p>
            <ul className="socials" aria-label={site.contact.socialsLabel}>
              {site.contact.socials.map((social) => (
                <li key={social.label}>
                  <a href={social.href} target="_blank" rel="noreferrer">
                    {social.label}
                    <ArrowUpRight />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
