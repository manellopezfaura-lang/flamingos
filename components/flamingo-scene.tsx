"use client"

import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useGLTF, Text } from "@react-three/drei"
import { Suspense, useRef, useEffect, useMemo } from "react"
import * as THREE from "three"
import { Clone } from "@react-three/drei"

// ─── Keyframe interpolation with smoothstep ───

type KF = [number, number]

function kf(keyframes: KF[], t: number): number {
  if (t <= keyframes[0][0]) return keyframes[0][1]
  const last = keyframes[keyframes.length - 1]
  if (t >= last[0]) return last[1]
  for (let i = 0; i < keyframes.length - 1; i++) {
    const [t0, v0] = keyframes[i]
    const [t1, v1] = keyframes[i + 1]
    if (t >= t0 && t <= t1) {
      const l = (t - t0) / (t1 - t0)
      const s = l * l * (3 - 2 * l)
      return v0 + (v1 - v0) * s
    }
  }
  return last[1]
}

// ─── Ground plane (fades in for final scene) ───

function Ground({
  scrollProgress,
}: {
  scrollProgress: React.MutableRefObject<number>
}) {
  const matRef = useRef<THREE.MeshLambertMaterial>(null)
  const meshRef = useRef<THREE.Mesh>(null)
  const color = useMemo(() => new THREE.Color("#4a4540"), [])

  useFrame(() => {
    if (!meshRef.current || !matRef.current) return
    const opacity = kf([[0.75, 0], [0.95, 1]], scrollProgress.current)
    meshRef.current.visible = opacity > 0.01
    matRef.current.opacity = opacity
  })

  return (
    <mesh
      ref={meshRef}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -33, 0]}
      receiveShadow
      visible={false}
    >
      <planeGeometry args={[10000, 10000]} />
      <meshLambertMaterial
        ref={matRef}
        color={color}
        transparent
        opacity={0}
      />
    </mesh>
  )
}

// ─── Scene environment (background + fog transition) ───

function SceneEnvironment({
  scrollProgress,
}: {
  scrollProgress: React.MutableRefObject<number>
}) {
  const { scene } = useThree()
  const darkColor = useMemo(() => new THREE.Color("#050505"), [])
  const skyColor = useMemo(() => new THREE.Color("#5a5550"), [])
  const temp = useMemo(() => new THREE.Color(), [])

  useFrame(() => {
    const envT = kf([[0.75, 0], [1.0, 1]], scrollProgress.current)
    temp.lerpColors(darkColor, skyColor, envT)
    if (scene.background instanceof THREE.Color) scene.background.copy(temp)
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.copy(temp)
      // eslint-disable-next-line react-hooks/immutability -- R3F animation pattern
      scene.fog.near = THREE.MathUtils.lerp(40, 1, envT)
      scene.fog.far = THREE.MathUtils.lerp(250, 5000, envT)
    }
  })

  return null
}

// ─── Lighting with transition to original scene ───

function SceneLighting({
  scrollProgress,
}: {
  scrollProgress: React.MutableRefObject<number>
}) {
  const keyRef = useRef<THREE.DirectionalLight>(null)
  const rimRef = useRef<THREE.DirectionalLight>(null)
  const hemiRef = useRef<THREE.HemisphereLight>(null)
  const accentRef = useRef<THREE.PointLight>(null)

  const c = useMemo(
    () => ({
      keyDark: new THREE.Color("#ffa040"),
      keyBright: new THREE.Color().setHSL(0.08, 0.6, 0.85),
      hemiSkyDark: new THREE.Color("#4a6fa5"),
      hemiSkyBright: new THREE.Color().setHSL(0.58, 0.2, 0.55),
      hemiGndDark: new THREE.Color("#1a0a05"),
      hemiGndBright: new THREE.Color().setHSL(0.08, 0.3, 0.6),
      tmp: new THREE.Color(),
    }),
    []
  )

  useFrame(() => {
    const envT = kf([[0.75, 0], [1.0, 1]], scrollProgress.current)

    if (keyRef.current) {
      c.tmp.lerpColors(c.keyDark, c.keyBright, envT)
      keyRef.current.color.copy(c.tmp)
      keyRef.current.intensity = THREE.MathUtils.lerp(2.5, 3, envT)
      keyRef.current.position.set(
        THREE.MathUtils.lerp(-10, -30, envT),
        THREE.MathUtils.lerp(15, 52.5, envT),
        THREE.MathUtils.lerp(20, 30, envT)
      )
    }
    if (rimRef.current) {
      rimRef.current.intensity = THREE.MathUtils.lerp(2, 0, envT)
    }
    if (hemiRef.current) {
      c.tmp.lerpColors(c.hemiSkyDark, c.hemiSkyBright, envT)
      hemiRef.current.color.copy(c.tmp)
      c.tmp.lerpColors(c.hemiGndDark, c.hemiGndBright, envT)
      hemiRef.current.groundColor.copy(c.tmp)
      hemiRef.current.intensity = THREE.MathUtils.lerp(0.35, 2, envT)
    }
    if (accentRef.current) {
      accentRef.current.intensity = THREE.MathUtils.lerp(1.2, 0, envT)
    }
  })

  return (
    <>
      <directionalLight
        ref={keyRef}
        position={[-10, 15, 20]}
        intensity={2.5}
        color="#ffa040"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-50}
        shadow-camera-right={50}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
        shadow-camera-far={3500}
        shadow-bias={-0.0001}
      />
      <directionalLight
        ref={rimRef}
        position={[-5, 12, -15]}
        intensity={2}
        color="#ff6b35"
      />
      <hemisphereLight
        ref={hemiRef}
        args={["#4a6fa5", "#1a0a05", 0.35]}
        position={[0, 50, 0]}
      />
      <pointLight
        ref={accentRef}
        position={[15, 12, 5]}
        intensity={1.2}
        color="#e8614d"
        distance={60}
      />
    </>
  )
}

// ─── Flamingo model ───

function Flamingo({
  onReady,
  scrollProgress,
}: {
  onReady: () => void
  scrollProgress: React.MutableRefObject<number>
}) {
  const gltf = useGLTF("/models/Flamingo.glb")
  const groupRef = useRef<THREE.Group>(null)
  const mixer = useRef<THREE.AnimationMixer | null>(null)
  const hovered = useRef(false)
  const dragging = useRef(false)
  const firstMove = useRef(true)
  const prevPointer = useRef({ x: 0, y: 0 })
  const rot = useRef({ x: 0, y: 0 })

  useEffect(() => {
    mixer.current = new THREE.AnimationMixer(gltf.scene)
    if (gltf.animations[0]) {
      mixer.current.clipAction(gltf.animations[0]).setDuration(1).play()
    }
    gltf.scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true
        child.receiveShadow = true
        // Soften pure-black vertex colors (beak) to a warm dark
        const colorAttr = child.geometry?.attributes.color
        if (colorAttr && colorAttr instanceof THREE.BufferAttribute) {
          const arr = colorAttr.array as Float32Array
          for (let i = 0; i < arr.length; i += 3) {
            if (arr[i] < 0.05 && arr[i + 1] < 0.05 && arr[i + 2] < 0.05) {
              arr[i] = 0.18
              arr[i + 1] = 0.13
              arr[i + 2] = 0.11
            }
          }
          colorAttr.needsUpdate = true
        }
      }
    })
    onReady()
    return () => {
      mixer.current?.stopAllAction()
    }
  }, [gltf, onReady])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!dragging.current) return
      if (firstMove.current) {
        prevPointer.current = { x: e.clientX, y: e.clientY }
        firstMove.current = false
        return
      }
      const dx = e.clientX - prevPointer.current.x
      const dy = e.clientY - prevPointer.current.y
      prevPointer.current = { x: e.clientX, y: e.clientY }
      rot.current.y += dx * 0.005
      rot.current.x = THREE.MathUtils.clamp(
        rot.current.x - dy * 0.003,
        -0.5,
        0.5
      )
    }
    const onUp = () => {
      if (!dragging.current) return
      dragging.current = false
      document.body.style.cursor = hovered.current ? "grab" : "auto"
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("pointerup", onUp)
    return () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
      document.body.style.cursor = "auto"
    }
  }, [])

  useFrame((state, delta) => {
    const t = scrollProgress.current
    const isDesktop = state.viewport.aspect > 1

    mixer.current?.update(delta * THREE.MathUtils.lerp(1, 0.8, kf([[0, 0], [0.15, 1], [0.85, 1], [1, 0]], t)))
    if (!groupRef.current) return

    // ─── Position keyframes ───
    const xKF: KF[] = isDesktop
      ? [[0, 18], [0.15, 0], [0.40, 15], [0.65, -12], [1, 0]]
      : [[0, 0], [0.15, 0], [0.40, 4], [0.65, -4], [1, 0]]

    // On mobile, flamingo sits centered with head clearly above the
    // description text
    const yKF: KF[] = isDesktop
      ? [[0, 8], [0.15, 5], [0.40, 6], [0.65, 4], [1, 15]]
      : [[0, 5], [0.15, 5], [0.40, 6], [0.65, 4], [1, 15]]

    const floatAmp = kf([[0, 0.6], [0.15, 0.3], [0.85, 0.3], [1, 0.5]], t)
    const floatY = Math.sin(state.clock.elapsedTime * 0.5) * floatAmp

    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      kf(xKF, t),
      0.06
    )
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      kf(yKF, t) + floatY,
      0.06
    )

    // ─── Rotation ───
    const baseRotY = kf(
      [[0, -1], [0.15, -0.3], [0.40, -0.8], [0.65, -1.8], [1, -1]],
      t
    )

    if (!dragging.current) {
      rot.current.x = THREE.MathUtils.lerp(rot.current.x, 0, 0.03)
      rot.current.y = THREE.MathUtils.lerp(rot.current.y, 0, 0.03)
    }
    gltf.scene.rotation.set(rot.current.x, baseRotY + rot.current.y, 0)

    // ─── Scale ───
    // Mobile uses a larger hero scale (head visible + bold presence) but
    // smaller scales during scroll so the flamingo doesn't dominate
    const scaleKF: KF[] = isDesktop
      ? [[0, 0.35], [0.15, 0.22], [0.40, 0.25], [0.65, 0.22], [1, 0.35]]
      : [[0, 0.52], [0.15, 0.17], [0.40, 0.19], [0.65, 0.17], [1, 0.32]]
    const baseScale = kf(scaleKF, t)
    const hoverBonus = dragging.current ? 0.03 : hovered.current ? 0.02 : 0
    const s = THREE.MathUtils.lerp(
      gltf.scene.scale.x,
      baseScale + hoverBonus,
      0.08
    )
    gltf.scene.scale.setScalar(s)
  })

  return (
    <group
      ref={groupRef}
      onPointerDown={(e) => {
        if (scrollProgress.current > 0.05 && scrollProgress.current < 0.9) return
        e.stopPropagation()
        dragging.current = true
        firstMove.current = true
        document.body.style.cursor = "grabbing"
      }}
      onPointerOver={() => {
        hovered.current = true
        if (!dragging.current) document.body.style.cursor = "grab"
      }}
      onPointerOut={() => {
        hovered.current = false
        if (!dragging.current) document.body.style.cursor = "auto"
      }}
    >
      <primitive object={gltf.scene} scale={0.35} rotation={[0, -1, 0]} />
    </group>
  )
}

// ─── Camera rig ───

function CameraRig({
  scrollProgress,
}: {
  scrollProgress: React.MutableRefObject<number>
}) {
  const { camera } = useThree()
  const mouse = useRef({ x: 0, y: 0 })
  const target = useMemo(() => new THREE.Vector3(0, 8, 0), [])

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover)")
    if (!mq.matches) return

    const onMove = (e: MouseEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth - 0.5) * 2
      mouse.current.y = (e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener("mousemove", onMove, { passive: true })
    return () => window.removeEventListener("mousemove", onMove)
  }, [])

  useFrame((state) => {
    const t = scrollProgress.current
    const isDesktop = state.viewport.aspect > 1
    // On mobile (portrait), push camera back to compensate for narrow viewport,
    // but keep it closer at the hero so the flamingo reads bigger and the head
    // is prominent
    const zMul = isDesktop
      ? 1
      : kf([[0, 1.15], [0.15, 1.6], [1, 1.6]], t)

    const lookX = kf([[0, 0], [0.15, 0], [0.40, 10], [0.65, -8], [1, 0]], t)
    const lookY = isDesktop
      ? kf([[0, 8], [0.15, 5], [0.40, 5], [0.65, 4], [1, 15]], t)
      : kf([[0, 5], [0.15, 5], [0.40, 5], [0.65, 4], [1, 15]], t)
    target.set(lookX, lookY, 0)

    const camX = kf([[0, 0], [0.15, 0], [0.40, -3], [0.65, 3], [1, 0]], t)
    const camY = kf([[0, 5], [0.15, 3], [0.40, 4], [0.65, 3], [1, 0]], t)
    const camZ = kf([[0, 100], [0.15, 80], [0.40, 85], [0.65, 80], [1, 250]], t) * zMul

    const parallax = kf([[0, 1], [0.85, 1], [1, 0.3]], t)

    // eslint-disable-next-line react-hooks/immutability -- R3F animation pattern
    camera.position.x = THREE.MathUtils.lerp(
      camera.position.x,
      camX + mouse.current.x * 5 * parallax,
      0.015
    )
    camera.position.y = THREE.MathUtils.lerp(
      camera.position.y,
      camY + mouse.current.y * -2.5 * parallax,
      0.015
    )
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, camZ, 0.02)
    camera.lookAt(target)
  })

  return null
}

// ─── 3D "GRACE" text (renders behind flamingo) ───

function GraceText({
  scrollProgress,
}: {
  scrollProgress: React.MutableRefObject<number>
}) {
  const groupRef = useRef<THREE.Group>(null)
  const textRef = useRef<THREE.Mesh>(null)
  const matRef = useRef<THREE.Material | null>(null)

  useFrame((state) => {
    if (!groupRef.current) return
    const t = scrollProgress.current
    const opacity = kf([[0, 0], [0.01, 0.15], [0.16, 0.15], [0.22, 0]], t)
    groupRef.current.visible = opacity > 0.001
    if (!matRef.current) {
      groupRef.current.traverse((child) => {
        if (child instanceof THREE.Mesh) matRef.current = child.material
      })
    }
    if (matRef.current) matRef.current.opacity = opacity
    // Responsive font size: shrink more aggressively on portrait viewports
    if (textRef.current) {
      const a = state.viewport.aspect
      const fs = a > 1 ? 18 : Math.min(18, Math.max(a * 14, 5))
      ;(textRef.current as unknown as { fontSize: number }).fontSize = fs
    }
  })

  return (
    <group ref={groupRef} visible={false}>
      <Text
        ref={textRef}
        position={[0, 5, -15]}
        fontSize={18}
        color="white"
        anchorX="center"
        anchorY="middle"
        letterSpacing={-0.05}
        material-transparent
      >
        GRACE
      </Text>
    </group>
  )
}

// ─── Flock (small flamingos during spacer zone) ───

const FLOCK_CONFIGS = [
  { pos: [-14, 8, -10] as const, s: 0.06, phase: 0.3, speed: 0.85, dark: 0.15 },
  { pos: [16, 11, -14] as const, s: 0.05, phase: 0.7, speed: 1.15, dark: 0.25 },
  { pos: [-24, 5, -6] as const, s: 0.05, phase: 0.1, speed: 0.70, dark: 0.10 },
  { pos: [26, 13, -18] as const, s: 0.04, phase: 0.5, speed: 1.30, dark: 0.35 },
]

function FlockBird({
  gltfScene,
  position,
  scale,
  phase,
  speed,
  dark,
  scrollProgress,
}: {
  gltfScene: THREE.Object3D
  position: readonly [number, number, number]
  scale: number
  phase: number
  speed: number
  dark: number
  scrollProgress: React.MutableRefObject<number>
}) {
  const groupRef = useRef<THREE.Group>(null)
  const tintApplied = useRef(false)

  useFrame((state) => {
    if (!groupRef.current) return
    const t = scrollProgress.current
    const opacity = Math.max(
      kf([[0.005, 0], [0.025, 1], [0.17, 1], [0.23, 0]], t),
      kf([[0.55, 0], [0.62, 1], [0.72, 1], [0.78, 0]], t)
    )
    groupRef.current.visible = opacity > 0.01
    if (opacity > 0.01) {
      // Pull birds closer to center on narrow viewports so they don't get cropped
      const isDesktop = state.viewport.aspect > 1
      const xMul = isDesktop ? 1 : 0.55
      groupRef.current.position.x = position[0] * xMul

      // Manual morph target animation — unique speed & phase per bird
      const wing = (Math.sin(state.clock.elapsedTime * speed * 4 + phase * Math.PI * 2) + 1) / 2
      groupRef.current.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          const mat = child.material as THREE.MeshStandardMaterial
          mat.transparent = true
          mat.opacity = opacity
          if (!tintApplied.current && dark > 0) {
            mat.color.multiplyScalar(1 - dark)
          }
          if (child.morphTargetInfluences) {
            child.morphTargetInfluences[0] = wing
          }
        }
      })
      tintApplied.current = true
    }
  })

  return (
    <group ref={groupRef} position={[position[0], position[1], position[2]]} visible={false}>
      <Clone object={gltfScene} deep scale={scale} rotation={[0, -1, 0]} castShadow={false} />
    </group>
  )
}

function Flock({
  scrollProgress,
}: {
  scrollProgress: React.MutableRefObject<number>
}) {
  const gltf = useGLTF("/models/Flamingo.glb")

  return (
    <>
      {FLOCK_CONFIGS.map(({ pos, s, phase, speed, dark }, i) => (
        <FlockBird
          key={i}
          gltfScene={gltf.scene}
          position={pos}
          scale={s}
          phase={phase}
          speed={speed}
          dark={dark}
          scrollProgress={scrollProgress}
        />
      ))}
    </>
  )
}

// ─── Scene ───

function Scene({
  onReady,
  scrollProgress,
}: {
  onReady: () => void
  scrollProgress: React.MutableRefObject<number>
}) {
  return (
    <>
      <CameraRig scrollProgress={scrollProgress} />
      <SceneLighting scrollProgress={scrollProgress} />
      <SceneEnvironment scrollProgress={scrollProgress} />
      <GraceText scrollProgress={scrollProgress} />
      <Flock scrollProgress={scrollProgress} />
      <Flamingo onReady={onReady} scrollProgress={scrollProgress} />
      <Ground scrollProgress={scrollProgress} />
      <fog attach="fog" args={["#050505", 40, 250]} />
    </>
  )
}

export function FlamingoScene({
  onLoaded,
  scrollProgress,
}: {
  onLoaded: () => void
  scrollProgress: React.MutableRefObject<number>
}) {
  return (
    <Canvas
      camera={{ position: [0, 5, 100], fov: 28 }}
      dpr={[1, 1.5]}
      shadows
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
    >
      <color attach="background" args={["#050505"]} />
      <Suspense fallback={null}>
        <Scene onReady={onLoaded} scrollProgress={scrollProgress} />
      </Suspense>
    </Canvas>
  )
}

useGLTF.preload("/models/Flamingo.glb")
