"use client"

import dynamic from "next/dynamic"
import { useScrollProgress } from "@/hooks/use-scroll-progress"

const FlamingoSceneInner = dynamic<{
  onLoaded: () => void
  scrollProgress: React.MutableRefObject<number>
}>(
  () =>
    import("./flamingo-scene").then((mod) => ({
      default: mod.FlamingoScene,
    })),
  { ssr: false }
)

export function FlamingoCanvas({
  onLoaded,
}: {
  onLoaded: () => void
}) {
  // Start animation when hero text finishes fading (~40% of viewport),
  // end at the Strength section (end of hero + spacer + 3 sections)
  const scrollProgress = useScrollProgress({
    startMultiplier: 0.4,
    rangeMultiplier: 3.4,
  })

  return (
    <div className="fixed inset-0 z-0" aria-hidden="true">
      <FlamingoSceneInner onLoaded={onLoaded} scrollProgress={scrollProgress} />
    </div>
  )
}
