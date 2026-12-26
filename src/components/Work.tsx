import { useRef, useState } from 'react'

import { groups, projects, site } from '../data/portfolio'
import { ArrowUpRight } from './Icons'
import { Lightbox } from './Lightbox'
import { PieceCard } from './PieceCard'

export function Work() {
  const [activeId, setActiveId] = useState<string | null>(null)
  const openerRef = useRef<HTMLButtonElement | null>(null)
  const activeIndex = activeId ? projects.findIndex((project) => project.id === activeId) : -1
  const activeProject = activeIndex >= 0 ? projects[activeIndex] : null
  const activeGroup = activeProject ? groups.find((group) => group.id === activeProject.group) : null

  const openProject = (id: string, opener: HTMLButtonElement | null) => {
    // Stop any hover preview that is still playing behind the lightbox.
    document.querySelectorAll<HTMLVideoElement>('.piece__video').forEach((video) => video.pause())
    openerRef.current = opener
    setActiveId(id)
  }

  const closeProject = () => {
    setActiveId(null)
    // Put keyboard focus back on the card that opened the lightbox.
    window.requestAnimationFrame(() => openerRef.current?.focus({ preventScroll: true }))
  }

  const step = (offset: number) => {
    if (activeIndex < 0 || projects.length === 0) return
    const nextIndex = (activeIndex + offset + projects.length) % projects.length
    setActiveId(projects[nextIndex].id)
  }

  return (
    <section id="work" className="work" aria-labelledby="work-title">
      <div className="container">
        <header className="work__intro" data-reveal>
          <p className="eyebrow">{site.work.kicker}</p>
          <div className="work__intro-row">
            <h2 id="work-title" className="section-title">
              {site.work.title} <em>{site.work.titleAccent}</em>
            </h2>
            <p className="work__summary">{site.work.summary}</p>
          </div>
        </header>

        {groups.map((group) => {
          const items = projects.filter((project) => project.group === group.id)
          if (items.length === 0) return null

          return (
            <section
              key={group.id}
              id={group.anchor}
              className={`group group--${group.id}`}
              aria-labelledby={`${group.anchor}-title`}
            >
              <header className="group__head" data-reveal>
                <div className="group__headline">
                  <span className="group__index" aria-hidden="true">
                    {group.index}
                  </span>
                  <h3 id={`${group.anchor}-title`} className="group__title">
                    {group.label}
                  </h3>
                </div>
                <div className="group__meta">
                  <p className="group__description">{group.description}</p>
                  <span className="group__count">{site.ui.pieceCount(items.length)}</span>
                </div>
              </header>

              <div className={`grid grid--${group.id}`}>
                {items.map((project, index) => (
                  <PieceCard key={project.id} project={project} index={index} onOpen={openProject} />
                ))}
              </div>

              {group.more && (
                <div className="group__more" data-reveal>
                  <a className="group__more-link" href={group.more.href} target="_blank" rel="noreferrer">
                    {group.more.label}
                    <ArrowUpRight />
                  </a>
                </div>
              )}
            </section>
          )
        })}
      </div>

      {activeProject && activeGroup && (
        <Lightbox
          key={activeProject.id}
          project={activeProject}
          groupLabel={activeGroup.label}
          position={activeIndex + 1}
          total={projects.length}
          onClose={closeProject}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
        />
      )}
    </section>
  )
}
