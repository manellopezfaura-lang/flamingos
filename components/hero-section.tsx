"use client"

import { useEffect, useState } from "react"
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion"

export function HeroSection({ ready: externalReady }: { ready: boolean }) {
  const [fallbackReady, setFallbackReady] = useState(false)
  const reduced = useReducedMotion()

  const ready = externalReady || fallbackReady

  // Fallback: show content even if WebGL fails
  useEffect(() => {
    if (externalReady) return
    const t = setTimeout(() => setFallbackReady(true), 4000)
    return () => clearTimeout(t)
  }, [externalReady])

  function scrollToStory() {
    window.scrollTo({
      top: window.innerHeight * 1.1,
      behavior: reduced ? "auto" : "smooth",
    })
  }

  // Fade out hero content on scroll
  const { scrollY } = useScroll()
  const contentOpacity = useTransform(scrollY, [0, 300], [1, 0])
  const indicatorOpacity = useTransform(scrollY, [0, 100], [1, 0])

  const initial = reduced ? { opacity: 0 } : { opacity: 0, y: 24 }
  const animate = reduced ? { opacity: 1 } : { opacity: 1, y: 0 }

  const ease = [0.25, 0.46, 0.45, 0.94] as const
  function t(delay: number) {
    return { delay, duration: reduced ? 0.4 : 0.7, ease }
  }

  return (
    <section className="relative h-dvh w-full overflow-hidden">
      {/* Warm glow */}
      <motion.div
        style={{ opacity: contentOpacity }}
        className="hero-glow pointer-events-none absolute inset-0"
        aria-hidden="true"
      />

      {/* Vignette */}
      <motion.div
        style={{ opacity: contentOpacity }}
        className="hero-vignette pointer-events-none absolute inset-0"
        aria-hidden="true"
      />

      {/* Content — all pointer-events-none except buttons */}
      <motion.div
        style={{ opacity: contentOpacity }}
        className="pointer-events-none relative z-10 flex h-full flex-col justify-between px-6 py-[12vh] sm:px-12 sm:py-[14vh] md:px-16 lg:px-24"
      >
        {ready && (
          <>
            {/* Upper block: badge + heading */}
            <div className="max-w-2xl">
              <motion.div initial={initial} animate={animate} transition={t(0.2)}>
                <span className="inline-flex flex-row items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-4 py-1.5 text-[13px] text-white/50 backdrop-blur-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E8614D]" />
                  An experiment in digital beauty
                </span>
              </motion.div>

              <motion.h1
                initial={initial}
                animate={animate}
                transition={t(0.4)}
                className="mt-6 text-[clamp(3.5rem,11vw,10rem)] font-bold leading-[0.85] tracking-[-0.04em] text-white"
              >
                FLAMINGOS
              </motion.h1>
            </div>

            {/* Lower block: subtitle + CTA */}
            <div className="max-w-2xl">
              <motion.p
                initial={initial}
                animate={animate}
                transition={t(0.6)}
                className="max-w-md text-base leading-relaxed text-white/50 sm:text-lg"
              >
                Grace captured in code. Where natural elegance meets digital craft.
              </motion.p>

              <motion.div
                initial={initial}
                animate={animate}
                transition={t(0.8)}
                className="pointer-events-auto mt-8 flex flex-row items-center gap-6"
              >
                <button
                  type="button"
                  onClick={scrollToStory}
                  className="group flex flex-row items-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-medium text-[#0a0a0a] transition-all duration-300 hover:shadow-[0_0_30px_rgba(255,255,255,0.1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505]"
                >
                  Watch the flight
                  <svg
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M13 7l5 5m0 0l-5 5m5-5H6"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={scrollToStory}
                  className="text-sm text-white/50 transition-colors duration-300 hover:text-white/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                >
                  Learn more
                </button>
              </motion.div>
            </div>
          </>
        )}
      </motion.div>

      {/* Scroll indicator */}
      {ready && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 0.8 }}
          style={{ opacity: indicatorOpacity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          aria-hidden="true"
        >
          <motion.div
            animate={reduced ? {} : { y: [0, 6, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="flex flex-col items-center gap-2"
          >
            <span className="text-[10px] uppercase tracking-[0.25em] text-white/15">
              Scroll
            </span>
            <div className="h-8 w-px bg-gradient-to-b from-white/20 to-transparent" />
          </motion.div>
        </motion.div>
      )}
    </section>
  )
}
