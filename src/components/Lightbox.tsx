import { useEffect, useRef, useState, type MouseEvent } from 'react'

import { site, type Project } from '../data/portfolio'
import { asset } from '../lib/asset'
import { ArrowLeft, ArrowRight, Close, SoundOff, SoundOn } from './Icons'

interface LightboxProps {
  project: Project
  groupLabel: string
  position: number
  total: number
  onClose: () => void
  onPrev: () => void
  onNext: () => void
}

export function Lightbox({ project, groupLabel, position, total, onClose, onPrev, onNext }: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [soundOn, setSoundOn] = useState(false)
  const isVideo = project.kind === 'video'
  const isLandscape = isVideo && (!project.aspect || project.aspect === '16 / 9')
  const reduceMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    const dialog = dialogRef.current
    const video = videoRef.current
    if (!dialog) return

    if (!dialog.open) dialog.showModal()
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'

    return () => {
      root.style.overflow = previousOverflow
      if (dialog.open) dialog.close()
      // Unmounting the element stops the stream and frees the decoder.
      // Pause here too, so no audio frame slips out on the way out.
      video?.pause()
    }
  }, [])

  // Start the piece as a muted loop. Setting muted on the element first makes
  // autoplay reliable in browsers that check it before React applies the prop.
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.muted = true
    video.defaultMuted = true
    if (reduceMotion) return
    const attempt = video.play()
    if (attempt) attempt.catch(() => undefined)
  }, [reduceMotion])

  // Sound starts off. The visitor turns it on with the button or native controls.
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.muted = !soundOn
  }, [soundOn])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const syncSound = () => setSoundOn(!video.muted)
    video.addEventListener('volumechange', syncSound)
    return () => video.removeEventListener('volumechange', syncSound)
  }, [])

  const toggleSound = () => {
    const video = videoRef.current
    if (!video) return
    const next = !soundOn
    // Set the property in the click itself so mobile browsers allow audio.
    video.muted = !next
    setSoundOn(next)
  }

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Let arrow keys seek when the visitor is using the video controls.
      if (event.target instanceof HTMLVideoElement) return
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        onPrev()
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        onNext()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onPrev, onNext])

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      className="lightbox"
      aria-labelledby="lightbox-title"
      onClick={handleBackdropClick}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <div className="lightbox__panel">
        <button type="button" className="lightbox__close" onClick={onClose} aria-label={site.ui.close}>
          <Close />
        </button>

        <div
          className={`lightbox__media lightbox__media--${project.kind}${
            isLandscape ? ' lightbox__media--landscape' : ''
          }`}
        >
          {isVideo ? (
            <video
              ref={videoRef}
              className="lightbox__video"
              src={asset(project.file)}
              poster={project.poster ? asset(project.poster) : undefined}
              controls
              autoPlay={!reduceMotion}
              muted={!soundOn}
              loop
              playsInline
              preload="metadata"
            />
          ) : (
            <img className="lightbox__image" src={asset(project.file)} alt={project.title} decoding="async" />
          )}
          {isVideo && project.hasSound && (
            <button
              type="button"
              className="lightbox__sound"
              aria-pressed={soundOn}
              onClick={toggleSound}
            >
              {soundOn ? <SoundOn /> : <SoundOff />}
              <span>{soundOn ? site.ui.soundOn : site.ui.soundOff}</span>
            </button>
          )}
        </div>

        <div className="lightbox__info">
          <div>
            <p className="eyebrow lightbox__eyebrow">
              {groupLabel}
              <span aria-hidden="true">/</span>
              {String(position).padStart(2, '0')}
              <span aria-hidden="true">/</span>
              {String(total).padStart(2, '0')}
            </p>
            <h2 id="lightbox-title" className="lightbox__title">
              {project.title}
            </h2>
            <p className="lightbox__desc">{project.description}</p>
          </div>

          <div className="lightbox__bottom">
            <dl className="lightbox__facts">
              <div>
                <dt>{site.ui.madeFor}</dt>
                <dd>{project.madeFor}</dd>
              </div>
              <div>
                <dt>{site.ui.role}</dt>
                <dd>{project.role}</dd>
              </div>
              <div>
                <dt>{site.ui.tools}</dt>
                <dd>{project.tools.join(', ')}</dd>
              </div>
              <div>
                <dt>{site.ui.year}</dt>
                <dd>{project.year}</dd>
              </div>
            </dl>

            <div className="lightbox__nav">
              <button type="button" onClick={onPrev}>
                <ArrowLeft />
                {site.ui.previous}
              </button>
              <button type="button" onClick={onNext}>
                {site.ui.next}
                <ArrowRight />
              </button>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  )
}
