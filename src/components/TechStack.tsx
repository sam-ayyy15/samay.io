import * as THREE from "three";
import { useRef, useMemo, useState, useEffect, useCallback, MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { loadEnvMap } from "./utils/envMap";
import { Environment } from "@react-three/drei";
import { EffectComposer, N8AO } from "@react-three/postprocessing";
import {
  BallCollider,
  Physics,
  RigidBody,
  CylinderCollider,
  RapierRigidBody,
} from "@react-three/rapier";
import { tools } from "../data/techTools";
import TechPanel, { BallOrigin } from "./TechPanel";
import "./styles/TechStack.css";

const textureLoader = new THREE.TextureLoader();
// Every ball is white with the tool's logo, drawn twice so it shows from
// both sides of the sphere. Logos: Devicon (MIT), Simple Icons (CC0) and
// the Delta Lake project's own SVG, composed onto 1404x966 white textures.
const textures = tools.map((t) => textureLoader.load(t.image));

const sphereGeometry = new THREE.SphereGeometry(1, 28, 28);

// Exactly two balls per tool. (Picking each ball's logo at random left one
// or two tools missing on most page loads.)
const SIZES = [1, 0.8, 1, 0.7, 1, 0.9, 0.8];
const spheres = tools.flatMap((_, tool) => [tool, tool]).map((tool, i) => ({
  scale: SIZES[i % SIZES.length],
  tool,
}));

/** Shared with every ball: while a panel is open the scene is paused. */
type Control = { open: boolean };
type Bodies = MutableRefObject<(RapierRigidBody | null)[]>;

const scratchVec = new THREE.Vector3();

type SphereProps = {
  vec?: THREE.Vector3;
  scale: number;
  r?: typeof THREE.MathUtils.randFloatSpread;
  material: THREE.MeshPhysicalMaterial;
  isActive: boolean;
  index: number;
  bodies: Bodies;
  control: MutableRefObject<Control>;
};

function SphereGeo({
  vec = new THREE.Vector3(),
  scale,
  r = THREE.MathUtils.randFloatSpread,
  material,
  isActive,
  index,
  bodies,
  control,
}: SphereProps) {
  const api = useRef<RapierRigidBody | null>(null);

  useFrame((_state, delta) => {
    if (!isActive) return;
    if (!api.current) return;
    if (control.current.open) return;
    delta = Math.min(0.1, delta);
    const impulse = vec
      .copy(api.current.translation())
      .normalize()
      .multiply(
        scratchVec.set(-50 * delta * scale, -150 * delta * scale, -50 * delta * scale)
      );

    api.current?.applyImpulse(impulse, true);
  });

  return (
    <RigidBody
      linearDamping={0.75}
      angularDamping={0.15}
      friction={0.2}
      position={[r(20), r(20) - 25, r(20) - 10]}
      ref={(b) => {
        api.current = b;
        bodies.current[index] = b;
      }}
      colliders={false}
    >
      <BallCollider args={[scale]} />
      <CylinderCollider
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 0, 1.2 * scale]}
        args={[0.15 * scale, 0.275 * scale]}
      />
      <mesh
        scale={scale}
        geometry={sphereGeometry}
        material={material}
        rotation={[0.3, 1, 1]}
      />
    </RigidBody>
  );
}

type PointerProps = {
  vec?: THREE.Vector3;
  isActive: boolean;
};

function Pointer({ vec = new THREE.Vector3(), isActive }: PointerProps) {
  const ref = useRef<RapierRigidBody>(null);

  useFrame(({ pointer, viewport }) => {
    if (!isActive) return;
    const targetVec = vec.lerp(
      scratchVec.set(
        (pointer.x * viewport.width) / 2,
        (pointer.y * viewport.height) / 2,
        0
      ),
      0.2
    );
    ref.current?.setNextKinematicTranslation(targetVec);
  });

  return (
    <RigidBody
      position={[100, 100, 100]}
      type="kinematicPosition"
      colliders={false}
      ref={ref}
    >
      <BallCollider args={[2]} />
    </RigidBody>
  );
}

/**
 * Renders a few frames as soon as everything is mounted (env map included),
 * so all shaders - including the post-processing passes - compile now, while
 * the section is still off screen, instead of on the first visible frame.
 */
function WarmUp() {
  const { advance, gl, scene, camera } = useThree();
  useEffect(() => {
    // The spheres start off screen, so a normal render skips them. compile()
    // ignores visibility: it builds every shader and the env-map PMREM now.
    gl.compile(scene, camera);
    scene.traverse((obj) => {
      const mat = (obj as THREE.Mesh).material as THREE.MeshPhysicalMaterial | undefined;
      if (mat?.map) gl.initTexture(mat.map);
    });
    // Then a couple of real frames through the post-processing pipeline, with
    // culling off so the off-screen spheres are drawn (their render-target
    // shader variant differs from what compile() builds).
    const culled: THREE.Object3D[] = [];
    scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && o.frustumCulled) {
        o.frustumCulled = false;
        culled.push(o);
      }
    });
    const restore = () => culled.forEach((o) => (o.frustumCulled = true));
    let frames = 2;
    let id = 0;
    const step = () => {
      advance(performance.now());
      if (--frames > 0) id = requestAnimationFrame(step);
      else restore();
    };
    id = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(id);
      restore();
    };
  }, [advance, gl, scene, camera]);
  return null;
}

type Hit = { tool: number; x: number; y: number; r: number };
type PickFn = (x: number, y: number) => Hit | null;

/**
 * Finds the ball nearest a point on the canvas. The pointer pushes balls away
 * (radius 2), so the cursor is rarely exactly on one: any ball within about
 * that distance counts, and a ring + name shows which one a click will open.
 */
function Picker({
  bodies,
  pickRef,
  ringRef,
  inside,
  control,
}: {
  bodies: Bodies;
  pickRef: MutableRefObject<PickFn | null>;
  ringRef: MutableRefObject<HTMLDivElement | null>;
  inside: MutableRefObject<boolean>;
  control: MutableRefObject<Control>;
}) {
  const { camera, size } = useThree();
  const v = useMemo(() => new THREE.Vector3(), []);
  const shown = useRef(-1);

  pickRef.current = (px, py) => {
    const cam = camera as THREE.PerspectiveCamera;
    const k = size.height / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2));
    let best: Hit | null = null;
    let bestGap = Infinity;
    bodies.current.forEach((b, i) => {
      if (!b) return;
      const t = b.translation();
      const depth = cam.position.z - t.z;
      if (depth < 1) return;
      v.set(t.x, t.y, t.z).project(cam);
      const x = ((v.x + 1) / 2) * size.width;
      const y = ((1 - v.y) / 2) * size.height;
      const r = (spheres[i].scale * k) / depth;
      const gap = Math.hypot(x - px, y - py) - r;
      if (gap < bestGap) {
        bestGap = gap;
        best = { tool: spheres[i].tool, x, y, r };
      }
    });
    return bestGap < (2.4 * k) / cam.position.z ? best : null;
  };

  useFrame(({ pointer }) => {
    const ring = ringRef.current;
    if (!ring) return;
    const hit =
      inside.current && !control.current.open
        ? pickRef.current!(((pointer.x + 1) / 2) * size.width, ((1 - pointer.y) / 2) * size.height)
        : null;
    if (!hit) {
      if (shown.current !== -1) {
        ring.classList.remove("is-on");
        shown.current = -1;
      }
      return;
    }
    if (shown.current !== hit.tool) {
      shown.current = hit.tool;
      ring.querySelector("b")!.textContent = tools[hit.tool].name;
      ring.classList.add("is-on");
    }
    const d = hit.r * 2 + 12;
    ring.style.width = ring.style.height = `${d}px`;
    ring.style.transform = `translate(${hit.x - d / 2}px, ${hit.y - d / 2}px)`;
  });
  return null;
}

const TechStack = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isActive, setIsActive] = useState(false);
  const bodies = useRef<(RapierRigidBody | null)[]>([]);
  const control = useRef<Control>({ open: false });
  const pickRef = useRef<PickFn | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const inside = useRef(false);
  const down = useRef<{ x: number; y: number } | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [origin, setOrigin] = useState<BallOrigin | null>(null);
  // While the panel fully covers the page, stop rendering the scene.
  const [covered, setCovered] = useState(false);

  const open = useCallback((tool: number, from: BallOrigin | null) => {
    control.current.open = true;
    setOrigin(from);
    setSelected(tool);
  }, []);
  const onCovered = useCallback(() => setCovered(true), []);
  const onClosing = useCallback(() => {
    control.current.open = false;
    setCovered(false);
  }, []);
  const onClosed = useCallback(() => setSelected(null), []);

  // A click or tap (not a drag or a scroll swipe) opens the nearest ball.
  const onPointerUp = (e: React.PointerEvent) => {
    const d = down.current;
    down.current = null;
    if (!d || selected !== null) return;
    // Only "didn't move" counts: a time limit failed on slow devices, where
    // a busy frame can delay pointerup by over half a second.
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) return;
    const canvas = containerRef.current?.querySelector("canvas");
    if (!canvas || !pickRef.current) return;
    const rect = canvas.getBoundingClientRect();
    const hit = pickRef.current(e.clientX - rect.left, e.clientY - rect.top);
    if (hit) open(hit.tool, { x: rect.left + hit.x, y: rect.top + hit.y, r: hit.r });
  };
  const [envMap, setEnvMap] = useState<THREE.Texture | null>(null);

  // Reuse the HDR the character already decoded instead of parsing it again.
  useEffect(() => {
    let alive = true;
    loadEnvMap().then((tex) => alive && setEnvMap(tex));
    return () => {
      alive = false;
    };
  }, []);

  // Run physics + rendering only while the section is on screen.
  // (Before: a scroll listener + the canvas rendered every frame forever.)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsActive(entry.isIntersecting),
      { rootMargin: "100px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const materials = useMemo(() => {
    return textures.map(
      (texture) =>
        new THREE.MeshPhysicalMaterial({
          map: texture,
          emissive: "#ffffff",
          emissiveMap: texture,
          emissiveIntensity: 0.25,
          metalness: 0.5,
          roughness: 1,
          clearcoat: 0.1,
        })
    );
  }, []);

  return (
    <div
      className="techstack"
      ref={containerRef}
      onPointerDown={(e) => (down.current = { x: e.clientX, y: e.clientY })}
      onPointerUp={onPointerUp}
      onPointerEnter={() => (inside.current = true)}
      onPointerLeave={() => (inside.current = false)}
    >
      <h2>
        My <span>Techstack</span>
      </h2>

      <div className="ts-ring" ref={ringRef} aria-hidden="true">
        <b />
      </div>

      <p className="ts-hint">
        <i aria-hidden="true" />
        <span className="ts-hint-fine">Click a ball to see how I use that tool</span>
        <span className="ts-hint-touch">Tap a ball to see how I use that tool</span>
      </p>

      {/* Keyboard and screen-reader route to the same panels */}
      <ul className="ts-keys" aria-label="Open a tool">
        {tools.map((t, i) => (
          <li key={t.id}>
            <button onClick={() => open(i, null)}>{t.name}</button>
          </li>
        ))}
      </ul>

      {selected !== null && (
        <TechPanel
          index={selected}
          origin={origin}
          onNavigate={setSelected}
          onCovered={onCovered}
          onClosing={onClosing}
          onClosed={onClosed}
        />
      )}

      <Canvas
        frameloop={isActive && !covered ? "always" : "never"}
        // Don't re-measure on scroll: ScrollSmoother moves the page with
        // transforms, so every scroll looked like a "resize" and R3F called
        // gl.setSize(), reallocating the whole drawing buffer mid-scroll.
        resize={{ scroll: false, debounce: { scroll: 0, resize: 150 } }}
        dpr={[1, 1.5]}
        gl={{
          alpha: true,
          stencil: false,
          depth: false,
          antialias: false,
          powerPreference: "high-performance",
        }}
        camera={{ position: [0, 0, 20], fov: 32.5, near: 1, far: 100 }}
        onCreated={(state) => (state.gl.toneMappingExposure = 1.5)}
        className="tech-canvas"
      >
        <ambientLight intensity={1} />
        <spotLight
          position={[20, 20, 25]}
          penumbra={1}
          angle={0.2}
          color="white"
        />
        <directionalLight position={[0, 5, -4]} intensity={2} />
        <Physics gravity={[0, 0, 0]}>
          <Pointer isActive={isActive} />
          {spheres.map((props, i) => (
            <SphereGeo
              key={i}
              index={i}
              scale={props.scale}
              material={materials[props.tool]}
              isActive={isActive}
              bodies={bodies}
              control={control}
            />
          ))}
        </Physics>
        <Picker bodies={bodies} pickRef={pickRef} ringRef={ringRef} inside={inside} control={control} />
        {envMap && (
          <>
            <Environment
              map={envMap}
              environmentIntensity={0.5}
              environmentRotation={[0, 4, 2]}
            />
            <WarmUp />
          </>
        )}
        <EffectComposer enableNormalPass={false}>
          <N8AO color="#3d0512" aoRadius={2} intensity={1.15} halfRes />
        </EffectComposer>
      </Canvas>
    </div>
  );
};

export default TechStack;
