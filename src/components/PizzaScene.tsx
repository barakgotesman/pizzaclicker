import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'

/**
 * The pizza is drawn in the game's printed-label language: flat toon colours in three steps,
 * and an ink outline around every piece (an inverted hull drawn behind each shape).
 */

/** Palette mirrors the CSS tokens so the 3D pizza belongs to the same print. */
const COLORS = {
  ink: '#2a1008',
  crust: '#eeb05a',
  crustBaked: '#c97a2c',
  sauce: '#d6361f',
  cheese: '#f6b92c',
  cheeseLight: '#ffe08a',
  cheeseBrowned: '#d9921a',
  goat: '#fff4de',
  garlic: '#f3d27f',
  garlicDeep: '#dba046',
  onionPale: '#f3dfe8',
  onionGold: '#e7c39a',
  olive: '#3b2a4a',
}

/** Total topping slots: two rings of eight, one set per slice. More are revealed as the player bakes. */
export const TOPPING_SLOTS = 16
/** Pooled jumping toppings for the tap effect. */
const JUMP_POOL = 14
/** How long each jumping topping lives, in seconds. */
const JUMP_LIFE = 0.95
/** Downward pull on jumping toppings, in world units per second squared. */
const GRAVITY = 15
/** Height of the pizza surface that jumping toppings land on. */
const LAND_Y = 0.32
/** How many toppings hop out per tap. */
const JUMPS_PER_TAP = 6

/** Pizza top surface height; toppings sit on this. */
const TOP_Y = 0.25
/** How much bigger the ink hull is than the shape it outlines. */
const HULL = 1.14

/**
 * Tiny seeded random generator (mulberry32), so decoration looks the same on every load.
 * @param seed - integer seed
 * @returns a function returning numbers in [0, 1)
 */
function seeded(seed: number): () => number {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type Topping = { x: number; z: number; rot: number; tilt: number; scale: number; kind: 'garlic' | 'onion' | 'olive' | 'goat' }

/** The pizza is cut into 8 slices; toppings go at slice mid-angles so they never sit on a cut line. */
const SLICES = 8
/** Fill order of the slices, spread out so the first few toppings are already spread around. */
const SLICE_ORDER = [0, 3, 6, 1, 4, 7, 2, 5]
const KINDS = ['goat', 'olive', 'onion', 'garlic'] as const

/**
 * Deterministic topping layout: an outer ring (first 8) and an inner ring (next 8).
 * With this order neighbouring slices always get different toppings, and the inner ring
 * is shifted by two so it never repeats the outer topping in the same slice.
 */
const TOPPINGS: Topping[] = (() => {
  const rnd = seeded(99)
  return Array.from({ length: TOPPING_SLOTS }, (_, i) => {
    const ring = Math.floor(i / SLICES)
    const j = i % SLICES
    const angle = ((SLICE_ORDER[j] + 0.5) * Math.PI * 2) / SLICES
    const r = ring === 0 ? 0.98 : 0.5
    return {
      x: Math.cos(angle) * r,
      z: Math.sin(angle) * r,
      rot: rnd() * Math.PI * 2,
      tilt: 0,
      // inner toppings are smaller so they fit between the cut lines
      scale: ring === 0 ? 1.0 : 0.78,
      kind: KINDS[(j + ring * 2) % 4],
    }
  })
})()

let gradient: THREE.DataTexture | null = null

/**
 * Three-step ramp that turns smooth lighting into flat bands, like a printed illustration.
 * Created once and shared by every material.
 * @returns the toon gradient texture
 */
function toonGradient(): THREE.DataTexture {
  if (!gradient) {
    gradient = new THREE.DataTexture(new Uint8Array([120, 195, 255]), 3, 1, THREE.RedFormat)
    gradient.minFilter = THREE.NearestFilter
    gradient.magFilter = THREE.NearestFilter
    gradient.needsUpdate = true
  }
  return gradient
}

/**
 * Toon material in one flat colour, or painted with an optional photo.
 * @param props.color - base colour (ignored when a map is given)
 * @param props.map - optional texture painted on the surface
 */
function Toon({ color, map }: { color: string; map?: THREE.Texture | null }) {
  // with a photo map the colour must be white, otherwise it would tint the picture
  return <meshToonMaterial color={map ? '#ffffff' : color} map={map ?? null} gradientMap={toonGradient()} />
}

/** Flat ink material for outlines. */
function Ink() {
  return <meshBasicMaterial color={COLORS.ink} />
}

// Shared unit geometries: one sphere and a few rings, scaled per use instead of rebuilt per piece.
const SPHERE = new THREE.SphereGeometry(1, 20, 14)

/**
 * One outlined piece: the shape in toon colour plus a slightly larger ink hull drawn behind it
 * (back faces only), which is how the print-style outline is made in 3D.
 * @param props.geometry - the shape
 * @param props.color - toon colour
 * @param props.position - position inside the parent
 * @param props.rotation - rotation inside the parent
 * @param props.scale - non-uniform scale (squashed spheres, ellipses)
 * @param props.hull - hull size factor (1 = no outline)
 * @param props.hullGeometry - dedicated outline shape; needed for rings, whose radius would grow if scaled
 */
function Piece({
  geometry,
  color,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = [1, 1, 1],
  hull = HULL,
  hullGeometry,
}: {
  geometry: THREE.BufferGeometry
  color: string
  position?: [number, number, number]
  rotation?: [number, number, number]
  scale?: [number, number, number]
  hull?: number
  hullGeometry?: THREE.BufferGeometry
}) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={geometry}>
        <Toon color={color} />
      </mesh>
      {(hull > 1 || hullGeometry) && (
        <mesh geometry={hullGeometry ?? geometry} scale={hullGeometry ? 1 : hull}>
          <meshBasicMaterial color={COLORS.ink} side={THREE.BackSide} />
        </mesh>
      )}
    </group>
  )
}

/**
 * Loads an optional photo from /public/textures; null until loaded and forever if it does not exist.
 * @param url - path such as "/textures/cheese.jpg"
 * @returns the texture, or null
 */
function useOptionalTexture(url: string): THREE.Texture | null {
  const [tex, setTex] = useState<THREE.Texture | null>(null)
  useEffect(() => {
    let cancelled = false
    new THREE.TextureLoader().load(
      url,
      (loaded) => {
        loaded.colorSpace = THREE.SRGBColorSpace
        loaded.wrapS = loaded.wrapT = THREE.RepeatWrapping
        loaded.anisotropy = 4
        if (!cancelled) setTex(loaded)
      },
      undefined,
      () => {
        // no photo supplied: the flat colour stays
      },
    )
    return () => {
      cancelled = true
    }
  }, [url])
  return tex
}

/** The toppings that can jump, in the order their drawings are stacked inside each pooled item. */
const JUMP_KINDS = ['mozzarella', 'olive', 'garlic', 'onion', 'goat'] as const

/**
 * The tap effect, in the game's printed style: a few random toppings (mozzarella, olives, garlic,
 * onion, goat cheese) hop up off the pizza, tumble, bounce once and shrink away. Each one has a small shadow on the pizza that shrinks as
 * it rises, which is what makes the height readable from a top-down camera.
 * Uses fixed pools, so a tap never allocates.
 * @param props.spawnRef - receives a function that fires the effect at a point on the pizza
 */
function Burst({ spawnRef }: { spawnRef: React.MutableRefObject<((x: number, z: number) => void) | null> }) {
  const itemRefs = useRef<(THREE.Group | null)[]>([])
  const shadowRefs = useRef<(THREE.Mesh | null)[]>([])
  const items = useRef(
    Array.from({ length: JUMP_POOL }, () => ({ life: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, sx: 0, sy: 0, sz: 0, bounced: false })),
  )
  const geos = useMemo(
    () => ({
      olive: new THREE.TorusGeometry(0.1, 0.055, 12, 24),
      oliveHull: new THREE.TorusGeometry(0.1, 0.077, 12, 24),
      onion: new THREE.TorusGeometry(0.15, 0.034, 8, 30, Math.PI * 1.5),
      onionHull: new THREE.TorusGeometry(0.15, 0.054, 8, 30, Math.PI * 1.5),
    }),
    [],
  )
  const shadowMat = useMemo(() => new THREE.MeshBasicMaterial({ color: COLORS.ink, transparent: true, opacity: 0.35, depthWrite: false }), [])

  spawnRef.current = (x, z) => {
    let launched = 0
    items.current.forEach((it, i) => {
      if (it.life > 0 || launched >= JUMPS_PER_TAP) return
      launched++
      const g = itemRefs.current[i]
      if (!g) return
      // a random topping each time, so no two taps look alike
      const kind = Math.floor(Math.random() * JUMP_KINDS.length)
      g.children.forEach((c, idx) => (c.visible = idx === kind))
      const a = Math.random() * Math.PI * 2
      const sideways = 0.5 + Math.random() * 1.3
      it.life = JUMP_LIFE
      it.x = x + Math.cos(a) * 0.1
      it.z = z + Math.sin(a) * 0.1
      it.y = LAND_Y
      it.vx = Math.cos(a) * sideways
      it.vz = Math.sin(a) * sideways
      it.vy = 3.4 + Math.random() * 2
      it.sx = (Math.random() - 0.5) * 14
      it.sy = (Math.random() - 0.5) * 14
      it.sz = (Math.random() - 0.5) * 14
      it.bounced = false
      g.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3)
    })
  }

  useFrame((_, dt) => {
    const h = Math.min(dt, 1 / 30)
    items.current.forEach((it, i) => {
      const g = itemRefs.current[i]
      const sh = shadowRefs.current[i]
      if (!g || !sh) return
      if (it.life <= 0) {
        g.visible = false
        sh.visible = false
        return
      }
      it.life -= h
      it.vy -= GRAVITY * h
      it.x += it.vx * h
      it.z += it.vz * h
      it.y += it.vy * h
      if (it.y <= LAND_Y && it.vy < 0) {
        it.y = LAND_Y
        if (!it.bounced) {
          // one small bounce, losing most of its energy and sliding speed
          it.vy *= -0.36
          it.vx *= 0.55
          it.vz *= 0.55
          it.bounced = true
        } else {
          it.vy = 0
          it.vx *= 0.8
          it.vz *= 0.8
          it.sx *= 0.8
          it.sy *= 0.8
          it.sz *= 0.8
        }
      }
      const age = 1 - Math.max(0, it.life) / JUMP_LIFE
      // clamp so a topping can never grow huge, however high it flies
      const rise = Math.min(it.y - LAND_Y, 1.1)
      // pop in, hold, then shrink away over the last quarter of its life
      const life = age < 0.08 ? age / 0.08 : age > 0.75 ? Math.max(0, (1 - age) / 0.25) : 1
      g.visible = true
      g.position.set(it.x, it.y + 0.12, it.z)
      g.rotation.x += it.sx * h
      g.rotation.y += it.sy * h
      g.rotation.z += it.sz * h
      // closer to the camera means bigger: exaggerate it slightly so the jump reads from above
      g.scale.setScalar(life * (1 + rise * 0.45) * 1.25)
      // the shadow stays on the pizza and shrinks and fades as the topping rises
      sh.visible = true
      sh.position.set(it.x, LAND_Y - 0.04, it.z)
      sh.scale.setScalar(life * 0.17 / (1 + rise * 1.2))
    })

  })

  return (
    <>
      {Array.from({ length: JUMP_POOL }, (_, i) => (
        <group key={`j${i}`}>
          <mesh
            ref={(el) => {
              shadowRefs.current[i] = el
            }}
            rotation={[-Math.PI / 2, 0, 0]}
            material={shadowMat}
            visible={false}
          >
            <circleGeometry args={[1, 20]} />
          </mesh>
          {/* children are in JUMP_KINDS order; the spawn function shows exactly one */}
          <group
            ref={(el) => {
              itemRefs.current[i] = el
            }}
            visible={false}
          >
            <group visible={false}>
              <Piece geometry={SPHERE} color={COLORS.goat} scale={[0.13, 0.13, 0.13]} />
            </group>
            <group visible={false}>
              <Piece geometry={geos.olive} hullGeometry={geos.oliveHull} color={COLORS.olive} />
            </group>
            <group visible={false}>
              <Piece geometry={SPHERE} color={COLORS.garlic} scale={[0.17, 0.11, 0.11]} />
            </group>
            <group visible={false}>
              <Piece geometry={geos.onion} hullGeometry={geos.onionHull} color={COLORS.onionGold} />
            </group>
            <group visible={false}>
              <Piece geometry={SPHERE} color={COLORS.goat} scale={[0.09, 0.07, 0.09]} />
              <Piece geometry={SPHERE} position={[0.1, 0, 0.04]} color={COLORS.goat} scale={[0.07, 0.055, 0.07]} />
            </group>
          </group>
        </group>
      ))}
    </>
  )
}

/**
 * Everything that spins with the pizza, built to read as a pizza at a glance:
 * a smooth golden crust, a red sauce ring, melted cheese cut into 8 slices, and big toppings.
 * Drop photos into public/textures (cheese.jpg, crust.jpg) to paint those layers.
 * @param props.toppings - how many topping slots to show
 */
function PizzaBody({ toppings }: { toppings: number }) {
  const cheesePhoto = useOptionalTexture('/textures/cheese.jpg')
  const crustPhoto = useOptionalTexture('/textures/crust.jpg')

  // geometry shared by many pieces; hulls are separate, thicker rings (scaling a ring would grow its radius)
  const geo = useMemo(
    () => ({
      crust: new THREE.TorusGeometry(1.6, 0.15, 24, 96),
      crustHull: new THREE.TorusGeometry(1.6, 0.185, 24, 96),
      onionRings: [0.27, 0.19, 0.11].map((r, i) => new THREE.TorusGeometry(r, 0.036, 8, 30, Math.PI * (1.5 - i * 0.15))),
      onionHulls: [0.27, 0.19, 0.11].map((r, i) => new THREE.TorusGeometry(r, 0.056, 8, 30, Math.PI * (1.5 - i * 0.15))),
      olive: new THREE.TorusGeometry(0.12, 0.068, 12, 24),
      oliveHull: new THREE.TorusGeometry(0.12, 0.088, 12, 24),
    }),
    [],
  )

  // a few baked blisters on the crust and an uneven melted cheese edge
  const blisters = useMemo(() => {
    const rnd = seeded(13)
    return Array.from({ length: 9 }, (_, i) => {
      const a = (i / 9) * Math.PI * 2 + rnd() * 0.4
      return { x: Math.cos(a) * 1.6, z: Math.sin(a) * 1.6, s: 0.05 + rnd() * 0.05 }
    })
  }, [])
  const edge = useMemo(() => {
    const rnd = seeded(21)
    return Array.from({ length: 11 }, (_, k) => {
      const a = (k / 11) * Math.PI * 2 + rnd() * 0.2
      const r = 1.32 + rnd() * 0.04
      return { x: Math.cos(a) * r, z: Math.sin(a) * r, s: 0.15 + rnd() * 0.1 }
    })
  }, [])
  const shine = useMemo(() => {
    const rnd = seeded(5)
    return Array.from({ length: 10 }, () => {
      const r = Math.sqrt(rnd()) * 1.2
      const a = rnd() * Math.PI * 2
      return { x: Math.cos(a) * r, z: Math.sin(a) * r, s: 0.06 + rnd() * 0.07 }
    })
  }, [])

  return (
    <>
      {/* ink outline: a slightly larger dark disc under the whole pizza */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[1.88, 1.88, 0.14, 64]} />
        <Ink />
      </mesh>
      <mesh position={[0, 0.07, 0]}>
        <cylinderGeometry args={[1.6, 1.6, 0.14, 64]} />
        <Toon color={COLORS.crust} map={crustPhoto} />
      </mesh>
      {/* the crust: one smooth golden ring, outlined in ink */}
      <group position={[0, 0.17, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.8]}>
        <mesh geometry={geo.crust}>
          <Toon color={COLORS.crust} map={crustPhoto} />
        </mesh>
        <mesh geometry={geo.crustHull}>
          <meshBasicMaterial color={COLORS.ink} side={THREE.BackSide} />
        </mesh>
      </group>
      {blisters.map((b, i) => (
        <Piece key={i} geometry={SPHERE} position={[b.x, 0.292, b.z]} scale={[b.s, b.s * 0.3, b.s]} color={COLORS.crustBaked} hull={1} />
      ))}
      {/* sauce: a red ring between the crust and the cheese */}
      <mesh position={[0, 0.158, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.48, 64]} />
        <Toon color={COLORS.sauce} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[1.36, 1.36, 0.07, 64]} />
        <Toon color={COLORS.cheese} map={cheesePhoto} />
      </mesh>
      {edge.map((p, i) => (
        <Piece key={i} geometry={SPHERE} position={[p.x, 0.215, p.z]} scale={[p.s, p.s * 0.42, p.s]} color={COLORS.cheese} hull={1.12} />
      ))}
      {!cheesePhoto &&
        shine.map((c, i) => (
          <Piece key={i} geometry={SPHERE} position={[c.x, TOP_Y - 0.012, c.z]} scale={[c.s, c.s * 0.3, c.s]} color={COLORS.cheeseLight} hull={1} />
        ))}
      {/* the cuts: four lines through the centre make eight slices, the strongest "this is a pizza" signal */}
      {[0, 1, 2, 3].map((k) => (
        <mesh key={k} position={[0, 0.2395, 0]} rotation={[0, (k * Math.PI) / 4, 0]}>
          <boxGeometry args={[2.72, 0.006, 0.035]} />
          <meshBasicMaterial color="#8a4f0a" />
        </mesh>
      ))}

      {TOPPINGS.slice(0, toppings).map((t, k) => (
        <group key={k} position={[t.x, TOP_Y, t.z]} rotation={[t.tilt, t.rot, t.tilt]} scale={t.scale}>
          {t.kind === 'garlic' && (
            <>
              {/* confit garlic: two plump golden cloves */}
              <Piece geometry={SPHERE} position={[-0.09, 0.08, 0.02]} rotation={[0.2, 0.5, 0.35]} scale={[0.2, 0.125, 0.125]} color={COLORS.garlic} />
              <Piece geometry={SPHERE} position={[0.1, 0.08, -0.05]} rotation={[0.2, -0.4, 0.35]} scale={[0.18, 0.115, 0.115]} color={COLORS.garlicDeep} />
            </>
          )}
          {t.kind === 'onion' && (
            <>
              {/* sliced onion: nested partial rings, alternating pale and caramelised */}
              {geo.onionRings.map((g, i) => (
                <group key={i} rotation={[0, i * 1.3, 0]}>
                  <Piece geometry={g} position={[0, 0.04 + i * 0.004, 0]} rotation={[Math.PI / 2, 0, 0]} color={i % 2 ? COLORS.onionPale : COLORS.onionGold} hullGeometry={geo.onionHulls[i]} />
                </group>
              ))}
            </>
          )}
          {t.kind === 'olive' && (
            <Piece geometry={geo.olive} hullGeometry={geo.oliveHull} position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]} color={COLORS.olive} />
          )}
          {t.kind === 'goat' && (
            <>
              {/* goat cheese: a little cluster of white crumbles */}
              {[
                [0, 0, 0.17],
                [0.13, 0.07, 0.12],
                [-0.1, 0.1, 0.11],
                [0.02, -0.13, 0.1],
                [-0.12, -0.06, 0.09],
              ].map(([x, z, s], i) => (
                <Piece key={i} geometry={SPHERE} position={[x, 0.045, z]} scale={[s, s * 0.62, s]} color={COLORS.goat} />
              ))}
            </>
          )}
        </group>
      ))}
    </>
  )
}

/**
 * The pizza with its tap behaviour: squish, tilt toward the finger, spin and a burst of toppings.
 * @param props.toppings - how many topping slots to show
 * @param props.reducedMotion - skip the idle spin when the user prefers less motion
 * @param props.onTap - called with the pointer's screen position on every tap
 */
function Pizza({
  toppings,
  reducedMotion,
  onTap,
}: {
  toppings: number
  reducedMotion: boolean
  onTap: (clientX: number, clientY: number) => void
}) {
  const outer = useRef<THREE.Group>(null)
  const inner = useRef<THREE.Group>(null)
  // two springs: the press (scale) and a small twist toward the side you tapped
  const press = useRef({ x: 0, v: 0 })
  const twist = useRef({ x: 0, v: 0 })
  const burst = useRef<((x: number, z: number) => void) | null>(null)

  useFrame((_, dt) => {
    const o = outer.current
    const i = inner.current
    if (!o || !i) return
    // cap the step so a slow frame cannot make the springs explode
    const h = Math.min(dt, 1 / 30)
    // damped springs: stiff enough to snap back fast, loose enough to overshoot once (that is the "bounce")
    press.current.v += (-320 * press.current.x - 15 * press.current.v) * h
    press.current.x += press.current.v * h
    twist.current.v += (-110 * twist.current.x - 7 * twist.current.v) * h
    twist.current.x += twist.current.v * h

    i.rotation.y += (reducedMotion ? 0 : 0.2 * h)
    // the camera looks down on the pizza, so the press reads as a uniform shrink and rebound
    const s = 1 + press.current.x
    o.scale.set(s, 1 + press.current.x * 0.5, s)
    o.rotation.y = twist.current.x
  })

  const onPress = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    const local = outer.current ? outer.current.worldToLocal(e.point.clone()) : e.point
    // jump straight to the pressed state so the tap feels instant, then let the spring rebound
    press.current.x = -0.07
    press.current.v = 0
    // twist away from the finger: tapping the left side nudges the pizza clockwise and vice versa
    twist.current.v += (local.x > 0 ? 1 : -1) * 0.9
    burst.current?.(local.x, local.z)
    onTap(e.nativeEvent.clientX, e.nativeEvent.clientY)
  }

  return (
    <group ref={outer}>
      {/* generous invisible hit target: easier to tap on a phone than the visible disc */}
      <mesh onPointerDown={onPress} position={[0, 0.15, 0]}>
        <cylinderGeometry args={[1.95, 1.95, 0.6, 32]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <group ref={inner}>
        <PizzaBody toppings={toppings} />
      </group>

      <Burst spawnRef={burst} />
    </group>
  )
}

/**
 * The 3D pizza canvas. Fills its parent and routes taps up as screen coordinates.
 * @param props.toppings - number of toppings to show (grows with lifetime pizzas)
 * @param props.onTap - called with the pointer's screen position on every tap
 */
export function PizzaScene({ toppings, onTap }: { toppings: number; onTap: (clientX: number, clientY: number) => void }) {
  const reducedMotion = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  return (
    <Canvas
      dpr={[1, 2]}
      // a tight near/far range keeps depth precision high, which stops layers from flickering
      camera={{ position: [0, 7.4, 2.5], fov: 29, near: 2, far: 18 }}
      // flat = no tone mapping, so the flat label colours stay as saturated as the CSS ones
      flat
      gl={{ antialias: true, alpha: true }}
      style={{ touchAction: 'manipulation' }}
      onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
    >
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 6, 2]} intensity={1.6} />
      <Pizza toppings={toppings} reducedMotion={reducedMotion} onTap={onTap} />
    </Canvas>
  )
}
