import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
} from 'react'

import { site, type Project } from '../data/portfolio'
import { asset } from '../lib/asset'
import { ArrowUpRight, Pause, Play } from './Icons'

interface PieceCardProps {
  project: Project
  /** Position inside its group, used for the small 01, 02, 03 label. */
  index: number
  /** Opens the lightbox and passes the clicked button, so focus can return to it. */
  onOpen: (id: string, opener: HTMLButtonElement | null) => void
}

/** Wait a moment before hover starts a preview, so fast pointer sweeps load no video. */
const HOVER_DELAY = 160

function canPreviewOnHover(): boolean {
  return (
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function PieceCard({ project, index, onOpen }: PieceCardProps) {
  const isVideo = project.kind === 'video'
  const videoRef = useRef<HTMLVideoElement>(null)
  const hoverTimer = useRef<number | null>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video || !isVideo) return

    // Set these as properties too: muted autoplay needs the real property.
    video.muted = true
    video.defaultMuted = true

    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    video.addEventListener('play', onPlay)
    video.addEventListener('pause', onPause)

    // Free the decoder and stop the sound of a preview that scrolls out of view.
    let observer: IntersectionObserver | undefined
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0]
          if (entry.isIntersecting || video.paused) return
          video.pause()
          if (video.readyState > 0) video.currentTime = 0
        },
        { threshold: 0.05 },
      )
      observer.observe(video)
    }

    return () => {
      video.removeEventListener('play', onPlay)
      video.removeEventListener('pause', onPause)
      observer?.disconnect()
      if (hoverTimer.current) window.clearTimeout(hoverTimer.current)
    }
  }, [isVideo])

  const startPreview = () => {
    const video = videoRef.current
    if (!video) return
    // The video file is only requested when the visitor asks to see it.
    if (!video.getAttribute('src')) {
      video.src = asset(project.file)
      video.load()
    }
    const attempt = video.play()
    if (attempt) attempt.catch(() => setPlaying(false))
  }

  const stopPreview = (rewind: boolean) => {
    const video = videoRef.current
    if (!video) return
    video.pause()
    if (rewind && video.readyState > 0) {
      try {
        video.currentTime = 0
      } catch {
        // Some browsers block seeking before metadata is ready. Poster stays visible.
      }
    }
  }

  const clearHoverTimer = () => {
    if (hoverTimer.current) {
      window.clearTimeout(hoverTimer.current)
      hoverTimer.current = null
    }
  }

  const togglePreview = () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) startPreview()
    else stopPreview(false)
  }

  const handlePointerEnter = (event: PointerEvent<HTMLElement>) => {
    if (!isVideo || event.pointerType !== 'mouse' || !canPreviewOnHover()) return
    clearHoverTimer()
    hoverTimer.current = window.setTimeout(() => {
      hoverTimer.current = null
      startPreview()
    }, HOVER_DELAY)
  }

  const handlePointerLeave = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse') return
    clearHoverTimer()
    if (isVideo) stopPreview(true)
  }

  const handleOpen = (event: MouseEvent<HTMLButtonElement>) => {
    clearHoverTimer()
    stopPreview(true)
    onOpen(project.id, event.currentTarget)
  }

  const revealStyle = {
    '--reveal-delay': `${Math.min(index, 5) * 85}ms`,
    ...(project.aspect ? { '--piece-aspect': project.aspect } : {}),
  } as CSSProperties

  return (
    <article
      className={`piece${project.featured ? ' piece--featured' : ''}`}
      data-reveal
      style={revealStyle}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <button type="button" className="piece__open" onClick={handleOpen}>
        <span className="piece__media">
          {isVideo ? (
            <video
              ref={videoRef}
              className="piece__video"
              poster={project.poster ? asset(project.poster) : undefined}
              muted
              loop
              playsInline
              preload="none"
              tabIndex={-1}
              aria-hidden="true"
            />
          ) : (
            <img
              className="piece__image"
              src={asset(project.file)}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          )}
          <span className="piece__shade" aria-hidden="true" />
        </span>

        <span className="piece__caption">
          <span className="piece__no" aria-hidden="true">
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="piece__body">
            <span className="piece__title">{project.title}</span>
            <span className="piece__sub">{project.madeFor}</span>
          </span>
          <span className="piece__arrow" aria-hidden="true">
            <ArrowUpRight />
          </span>
        </span>
      </button>

      {isVideo && (
        <button
          type="button"
          className="piece__preview"
          aria-pressed={playing}
          aria-label={`${playing ? site.ui.pausePreview : site.ui.playPreview}: ${project.title}`}
          onClick={togglePreview}
        >
          {playing ? <Pause /> : <Play />}
          <span aria-hidden="true">{playing ? site.ui.playing : site.ui.preview}</span>
        </button>
      )}
    </article>
  )
}
