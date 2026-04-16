"use client"

import { useState, useCallback } from "react"
import { HeroSection } from "@/components/hero-section"
import { FlamingoCanvas } from "@/components/flamingo-canvas"
import { ScrollStory } from "@/components/scroll-story"

export function PageShell() {
  const [canvasReady, setCanvasReady] = useState(false)
  const onLoaded = useCallback(() => setCanvasReady(true), [])

  return (
    <>
      <FlamingoCanvas onLoaded={onLoaded} />

      <main className="relative z-10">
        <HeroSection ready={canvasReady} />
        <ScrollStory />
      </main>
    </>
  )
}
