"use client"

import { useEffect, useRef } from "react"

export function useScrollProgress(options?: {
  startPx?: number
  startMultiplier?: number
  rangePx?: number
  rangeMultiplier?: number
}): React.MutableRefObject<number> {
  const progress = useRef(0)
  const raf = useRef(0)
  const rangeMul = options?.rangeMultiplier ?? 1
  const startMul = options?.startMultiplier ?? 1

  useEffect(() => {
    const computeStart = () =>
      options?.startPx ?? window.innerHeight * startMul
    const computeRange = () =>
      options?.rangePx ?? window.innerHeight * rangeMul

    let start = computeStart()
    let range = computeRange()

    const update = () => {
      const raw = (window.scrollY - start) / range
      progress.current = Math.min(1, Math.max(0, raw))
    }

    const onScroll = () => {
      cancelAnimationFrame(raf.current)
      raf.current = requestAnimationFrame(update)
    }

    const onResize = () => {
      start = computeStart()
      range = computeRange()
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
  }, [options?.startPx, options?.rangePx, rangeMul, startMul])

  return progress
}
