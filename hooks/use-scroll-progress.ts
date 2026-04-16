"use client"

import { useEffect, useRef } from "react"

export function useScrollProgress(options?: {
  startPx?: number
  rangePx?: number
  rangeMultiplier?: number
}): React.MutableRefObject<number> {
  const progress = useRef(0)
  const raf = useRef(0)
  const multiplier = options?.rangeMultiplier ?? 1

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    let start = options?.startPx ?? window.innerHeight
    let range = options?.rangePx ?? window.innerHeight * multiplier

    const update = () => {
      const raw = (window.scrollY - start) / range
      const clamped = Math.min(1, Math.max(0, raw))
      progress.current = reduced ? Math.round(clamped) : clamped
    }

    const onScroll = () => {
      cancelAnimationFrame(raf.current)
      raf.current = requestAnimationFrame(update)
    }

    const onResize = () => {
      start = options?.startPx ?? window.innerHeight
      range = options?.rangePx ?? window.innerHeight * multiplier
      update()
    }

    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onResize)
    update()

    return () => {
      cancelAnimationFrame(raf.current)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onResize)
    }
  }, [options?.startPx, options?.rangePx, multiplier])

  return progress
}
