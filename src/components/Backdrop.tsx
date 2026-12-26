import { useEffect, useRef } from 'react'

/**
 * Fixed background layers that move at different speeds as the page scrolls
 * and as the pointer moves, so the soft shapes sit at different depths.
 * The shapes are soft gradients and stay still on their own, so the page only
 * does work when the visitor scrolls or moves the pointer. Reduced motion
 * turns the movement off.
 */
export function Backdrop() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    let frame = 0
    let pointerX = 0
    let pointerY = 0

    const sync = () => {
      frame = 0
      if (reduce.matches) {
        node.style.setProperty('--sy', '0')
        node.style.setProperty('--mx', '0')
        node.style.setProperty('--my', '0')
        return
      }
      node.style.setProperty('--sy', String(Math.round(window.scrollY)))
      node.style.setProperty('--mx', pointerX.toFixed(3))
      node.style.setProperty('--my', pointerY.toFixed(3))
    }

    const queue = () => {
      if (frame) return
      frame = window.requestAnimationFrame(sync)
    }

    const onPointerMove = (event: PointerEvent) => {
      if (reduce.matches || !finePointer.matches) return
      pointerX = (event.clientX / window.innerWidth) * 2 - 1
      pointerY = (event.clientY / window.innerHeight) * 2 - 1
      queue()
    }

    sync()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    reduce.addEventListener('change', queue)

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
      window.removeEventListener('pointermove', onPointerMove)
      reduce.removeEventListener('change', queue)
    }
  }, [])

  return (
    <div ref={ref} className="backdrop" aria-hidden="true">
      <div className="backdrop__layer backdrop__layer--glow">
        <span className="backdrop__blob backdrop__blob--a" />
        <span className="backdrop__blob backdrop__blob--b" />
      </div>
      <div className="backdrop__layer backdrop__layer--grid">
        <span className="backdrop__dots" />
      </div>
      <div className="backdrop__layer backdrop__layer--ring">
        <span className="backdrop__ring backdrop__ring--a" />
        <span className="backdrop__ring backdrop__ring--b" />
      </div>
    </div>
  )
}
