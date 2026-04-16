"use client"

import { useRef } from "react"
import { motion, useScroll, useTransform } from "framer-motion"

function StorySection({
  children,
  align = "center",
}: {
  children: React.ReactNode
  align?: "center" | "left" | "right"
}) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  })
  const opacity = useTransform(
    scrollYProgress,
    [0.2, 0.35, 0.6, 0.75],
    [0, 1, 1, 0]
  )
  const y = useTransform(scrollYProgress, [0.2, 0.35], [30, 0])

  const justify =
    align === "left"
      ? "justify-center md:justify-start"
      : align === "right"
        ? "justify-center md:justify-end"
        : "justify-center"

  const textAlign =
    align === "left"
      ? "text-center md:text-left"
      : align === "right"
        ? "text-center md:text-right"
        : "text-center"

  return (
    <div
      ref={ref}
      className={`flex flex-row min-h-dvh items-center ${justify} px-6 md:px-16 lg:px-24`}
    >
      <motion.div style={{ opacity, y }} className={`max-w-lg ${textAlign}`}>
        {children}
      </motion.div>
    </div>
  )
}

export function ScrollStory() {
  return (
    <section className="relative min-h-[500vh]">
      {/* Spacer — scroll trigger zone */}
      <div className="pointer-events-none h-dvh" />

      {/* Section 1: Born to Fly */}
      <StorySection>
        <h2 className="text-[clamp(2rem,6vw,5rem)] font-bold leading-[0.9] tracking-[-0.03em] text-white">
          Born to Fly
        </h2>
        <p className="mt-6 text-lg leading-relaxed text-white/50">
          Millions of years of evolution distilled into a single, elegant
          silhouette. The flamingo stands where water meets sky — a living
          brushstroke of coral and crimson.
        </p>
      </StorySection>

      {/* Section 2: Painted by Nature */}
      <StorySection align="left">
        <h2 className="text-[clamp(2rem,6vw,5rem)] font-bold leading-[0.9] tracking-[-0.03em] text-white">
          Painted by Nature
        </h2>
        <p className="mt-6 text-lg leading-relaxed text-white/50">
          Born pale grey, flamingos earn their color. Carotenoid pigments from
          algae and crustaceans transform feathers into gradients of salmon,
          coral, and deep vermillion — a palette no algorithm could replicate.
        </p>
      </StorySection>

      {/* Section 3: Strength in Numbers */}
      <StorySection align="right">
        <h2 className="text-[clamp(2rem,6vw,5rem)] font-bold leading-[0.9] tracking-[-0.03em] text-white">
          Strength in Numbers
        </h2>
        <p className="mt-6 text-lg leading-relaxed text-white/50">
          Colonies of hundreds of thousands move as one — synchronized rituals,
          collective flights, shared nesting grounds. In unity, they find safety.
          In rhythm, they find grace.
        </p>
      </StorySection>

      {/* Final section — flamingo in its natural habitat */}
      <div className="pointer-events-none relative flex min-h-dvh flex-col">
        {/* Title — upper area, above the flamingo */}
        <div className="flex flex-row flex-1 items-start justify-center pt-[12vh]">
          <motion.h2
            className="text-center text-[clamp(2.5rem,8vw,7rem)] font-bold leading-[0.85] tracking-[-0.04em] text-white/80"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-20%" }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          >
            Where Sky
            <br />
            Meets Earth
          </motion.h2>
        </div>

        {/* Footer */}
        <footer className="pointer-events-auto border-t border-white/[0.06] px-6 py-8 md:px-16">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 md:flex-row">
            <p className="text-xs tracking-[0.2em] text-white/30 uppercase">
              Flamingos
            </p>
            <ul className="flex flex-row gap-8">
              <li className="text-xs tracking-wide text-white/25">
                Design & Code
              </li>
              <li className="text-xs tracking-wide text-white/25">
                Three.js
              </li>
              <li className="text-xs tracking-wide text-white/25">
                2025
              </li>
            </ul>
            <p className="text-xs text-white/20">
              An experiment in digital beauty
            </p>
          </div>
        </footer>
      </div>
    </section>
  )
}
