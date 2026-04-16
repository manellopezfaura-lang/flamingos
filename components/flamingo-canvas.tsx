"use client"

import { useCallback, useState } from "react"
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
  const scrollProgress = useScrollProgress({ rangeMultiplier: 4 })

  return (
    <div className="fixed inset-0 z-0" aria-hidden="true">
      <FlamingoSceneInner onLoaded={onLoaded} scrollProgress={scrollProgress} />
    </div>
  )
}
