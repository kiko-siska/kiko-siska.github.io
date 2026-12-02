"use client";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { BOARD, CAM, CHIPS, COLORS, PWR_LED, along, drawBoard, ledOf, netLength, pinsOf, to3, type Chip } from "./board";
import { asset } from "@/lib/asset";

/** Mutable bridge between the DOM (ScrollTrigger, pointer) and the render loop. Never React state. */
export type Store = {
  /** 0..1 progress through the pinned hero */
  progress: number;
  /** -1..1 pointer position over the stage */
  pointer: { x: number; y: number };
  /** index into CHIPS of the chip in focus, -1 for none */
  active: number;
  /** callout anchor in viewport px, for the leader line */
  anchor: { x: number; y: number };
  leader: SVGLineElement | null;
  leaderDot: SVGCircleElement | null;
  /** the DOM silkscreen block (h1 + role) that is projected onto the board */
  silk: HTMLElement | null;
};

/** Silkscreen area for the DOM title, in board mm: left, top, width. Height follows the element. */
const SILK = { x: 6, y: 73, w: 74 };

/** Unit square to quad (Heckbert), returned as a CSS matrix3d for an element of size w x h. */
function quadMatrix(p: number[][], w: number, h: number) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = p;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = den ? (dx3 * dy2 - dx2 * dy3) / den : 0;
  const hh = den ? (dx1 * dy3 - dx3 * dy1) / den : 0;
  const a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, c = x0;
  const d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3, f = y0;
  const m = [a / w, d / w, 0, g / w, b / h, e / h, 0, hh / h, 0, 0, 1, 0, c, f, 0, 1];
  return `matrix3d(${m.map((v) => +v.toFixed(8)).join(",")})`;
}

const HEIGHT: Record<Chip["pkg"], number> = { qfp: 0.15, qfn: 0.09, soic: 0.17, tssop: 0.11 };
const FOV = 26;
const SPEED = 70; // mm per second for the power-on current

function chipTopTexture(c: Chip, mono: string) {
  const px = 48;
  const cv = document.createElement("canvas");
  cv.width = Math.round(c.w * px);
  cv.height = Math.round(c.h * px);
  const g = cv.getContext("2d")!;
  g.fillStyle = COLORS.epoxy;
  g.fillRect(0, 0, cv.width, cv.height);
  // faint mould texture
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(255,255,255,${Math.random() * 0.025})`;
    g.fillRect(Math.random() * cv.width, Math.random() * cv.height, 2, 2);
  }
  g.fillStyle = "#3b3c41";
  g.beginPath();
  g.arc(1.7 * px, 1.7 * px, 0.6 * px, 0, Math.PI * 2);
  g.fill();
  let size = Math.min(c.h * 0.24, 3.3);
  const font = () => `600 ${size * px}px ${mono}`;
  g.font = font();
  while (g.measureText(c.mark).width > (c.w - 2.4) * px && size > 0.8) {
    size -= 0.1;
    g.font = font();
  }
  g.fillStyle = "#C3C5CB";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(c.mark, cv.width / 2, cv.height / 2 - (c.h > 12 ? size * px * 0.35 : 0));
  if (c.h > 12) {
    g.font = `400 ${Math.min(1.5, size * 0.45) * px}px ${mono}`;
    g.fillStyle = "#8d9096";
    g.fillText(`${c.ref}  2026.12`, cv.width / 2, cv.height / 2 + size * px * 0.75);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function ChipMesh({ c, mono }: { c: Chip; mono: string }) {
  const h = HEIGHT[c.pkg];
  const [x, y] = to3(c.x, c.y);
  const mats = useMemo(() => {
    const side = new THREE.MeshStandardMaterial({ color: COLORS.epoxy, roughness: 0.72 });
    const top = new THREE.MeshStandardMaterial({ map: chipTopTexture(c, mono), roughness: 0.62 });
    return [side, side, side, side, top, side];
  }, [c, mono]);
  useEffect(
    () => () => {
      mats[4].map?.dispose();
      mats[4].dispose();
      mats[0].dispose();
    },
    [mats],
  );
  return (
    <mesh position={[x, y, h / 2 + 0.01]} castShadow material={mats}>
      <boxGeometry args={[c.w / 10, c.h / 10, h]} />
    </mesh>
  );
}

function Pins() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const list = useMemo(() => CHIPS.flatMap((c) => pinsOf(c).map((p) => ({ c, p }))), []);
  useEffect(() => {
    const m = ref.current;
    if (!m) return;
    const d = new THREE.Object3D();
    list.forEach(({ c, p }, i) => {
      const [x, y] = to3(c.x + p.x, c.y + p.y);
      d.position.set(x, y, 0.025);
      d.scale.set(p.w / 10, p.h / 10, 0.035);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  }, [list]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, list.length]} castShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#D8B464" metalness={1} roughness={0.28} />
    </instancedMesh>
  );
}

function Led({ x, y, matRef }: { x: number; y: number; matRef: (m: THREE.MeshStandardMaterial | null) => void }) {
  const [px, py] = to3(x, y);
  return (
    <mesh position={[px, py, 0.04]}>
      <boxGeometry args={[0.18, 0.1, 0.07]} />
      <meshStandardMaterial ref={matRef} color="#6b1318" emissive="#ff2b35" emissiveIntensity={0} roughness={0.3} />
    </mesh>
  );
}

function Board({ store, mono, children }: { store: Store; mono: string; children?: ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const { camera, size } = useThree();
  const corner = useRef(new THREE.Vector3());
  const tex = useMemo(() => {
    const S = 14;
    const cv = document.createElement("canvas");
    cv.width = BOARD.w * S;
    cv.height = BOARD.h * S;
    drawBoard(cv.getContext("2d")!, S, { chips: false, mono, display: mono });
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [mono]);
  useEffect(() => () => tex.dispose(), [tex]);

  const portrait = useMemo(() => {
    const t = new THREE.TextureLoader().load(asset("/assets/portrait-head-380.webp"));
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useEffect(() => () => portrait.dispose(), [portrait]);

  // LEDs: one per chip + the camera module, then the power LED
  const ledMats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const pwrMat = useRef<THREE.MeshStandardMaterial | null>(null);
  const hiMats = useRef<THREE.MeshBasicMaterial[][]>(CHIPS.map(() => []));
  const pulses = useRef<(THREE.Mesh | null)[]>([]);
  const nets = useMemo(() => [...CHIPS.map((c) => c.net), CAM.net], []);
  const lens = useMemo(() => nets.map(netLength), [nets]);
  const t0 = useRef<number | null>(null);
  const hiLevel = useRef<number[]>(CHIPS.map(() => 0));

  useFrame((state, dt) => {
    const now = state.clock.elapsedTime;
    if (t0.current === null) t0.current = now;
    const t = now - t0.current;
    const g = group.current;
    if (g) {
      const k = 1 - Math.exp(-3 * dt);
      g.rotation.x += (store.pointer.y * 0.07 - g.rotation.x) * k;
      g.rotation.y += (store.pointer.x * 0.09 - g.rotation.y) * k;
    }
    // power LED: three blinks, then steady
    if (pwrMat.current) {
      const blink = t < 0.95 ? (Math.floor(t / 0.16) % 2 === 0 ? 2.6 : 0) : 2.6;
      pwrMat.current.emissiveIntensity = blink;
    }
    // current runs from J1 to each chip, chip LEDs light on arrival, then pulses repeat slowly
    nets.forEach((net, i) => {
      const start = 1.0 + i * 0.2;
      const travel = lens[i] / SPEED;
      const local = t - start;
      const m = pulses.current[i];
      let lit = local >= travel;
      if (m) {
        let phase = local;
        if (local > travel) {
          const period = travel + 3.2 + (i % 4) * 0.7;
          phase = (local - travel) % period;
          phase = phase - (period - travel);
        }
        const on = phase >= 0 && phase <= travel;
        m.visible = on;
        if (on) {
          const d = (phase / travel) * lens[i];
          const [px, py] = along(net, d);
          const [ahx, ahy] = along(net, Math.min(lens[i], d + 0.5));
          const [x, y] = to3(px, py);
          m.position.set(x, y, 0.02);
          m.rotation.z = Math.abs(ahy - py) > Math.abs(ahx - px) ? Math.PI / 2 : 0;
        }
      }
      const mat = ledMats.current[i];
      if (mat) {
        const target = lit ? 2.2 : 0;
        mat.emissiveIntensity += (target - mat.emissiveIntensity) * Math.min(1, dt * 14);
      }
    });
    // project the DOM silkscreen (the real h1) onto the board plane
    const silk = store.silk;
    if (silk && g) {
      const w = silk.offsetWidth || 1;
      const h = silk.offsetHeight || 1;
      const mmH = (SILK.w * h) / w;
      const pts: number[][] = [];
      let behind = false;
      for (const [mx, my] of [[SILK.x, SILK.y], [SILK.x + SILK.w, SILK.y], [SILK.x + SILK.w, SILK.y + mmH], [SILK.x, SILK.y + mmH]]) {
        const [lx, ly] = to3(mx, my);
        const v = corner.current.set(lx, ly, 0.003);
        g.localToWorld(v);
        v.project(camera);
        if (v.z > 1) behind = true;
        pts.push([((v.x + 1) / 2) * size.width, ((1 - v.y) / 2) * size.height]);
      }
      silk.style.transform = behind ? "scale(0)" : quadMatrix(pts, w, h);
      silk.style.opacity = "1";
    }
    // net highlight for the chip in focus
    CHIPS.forEach((_, i) => {
      const goal = store.active === i ? 0.92 : 0;
      hiLevel.current[i] += (goal - hiLevel.current[i]) * Math.min(1, dt * 6);
      for (const m of hiMats.current[i]) m.opacity = hiLevel.current[i];
    });
  });

  const [cx, cy] = to3(CAM.x, CAM.y);
  const [jx, jy] = to3(4.5, 40);
  return (
    <group ref={group}>
      {/* FR4 core with white mask on top */}
      <RoundedBox args={[BOARD.w / 10, BOARD.h / 10, 0.16]} radius={0.06} smoothness={3} position={[0, 0, -0.081]} receiveShadow>
        <meshStandardMaterial color={COLORS.fr4} roughness={0.8} />
      </RoundedBox>
      <mesh position={[0, 0, 0.0015]} receiveShadow>
        <planeGeometry args={[BOARD.w / 10 - 0.02, BOARD.h / 10 - 0.02]} />
        <meshStandardMaterial map={tex} roughness={0.55} metalness={0} />
      </mesh>
      {CHIPS.map((c) => (
        <ChipMesh key={c.id} c={c} mono={mono} />
      ))}
      <Pins />
      {/* J1 USB-C receptacle, overhanging the board edge */}
      <RoundedBox args={[0.95, 0.9, 0.34]} radius={0.12} smoothness={3} position={[jx - 0.08, jy, 0.17]} castShadow>
        <meshStandardMaterial color="#C9CCD2" metalness={1} roughness={0.25} />
      </RoundedBox>
      <mesh position={[jx - 0.56, jy, 0.17]}>
        <boxGeometry args={[0.02, 0.62, 0.16]} />
        <meshStandardMaterial color="#1c1d20" />
      </mesh>
      {/* CAM1: the portrait as a camera module */}
      <mesh position={[cx, cy, 0.14]} castShadow>
        <boxGeometry args={[CAM.w / 10, CAM.h / 10, 0.26]} />
        <meshStandardMaterial color="#1b1c1f" roughness={0.5} />
      </mesh>
      <mesh position={[cx, cy, 0.272]}>
        <planeGeometry args={[CAM.w / 10 - 0.22, CAM.h / 10 - 0.22]} />
        <meshStandardMaterial map={portrait} roughness={0.35} />
      </mesh>
      {CHIPS.map((c, i) => {
        const l = ledOf(c);
        return <Led key={c.id} x={l.x} y={l.y} matRef={(m) => void (ledMats.current[i] = m)} />;
      })}
      {(() => {
        const l = ledOf(CAM);
        return <Led x={l.x} y={l.y} matRef={(m) => void (ledMats.current[CHIPS.length] = m)} />;
      })()}
      <Led x={PWR_LED.x} y={PWR_LED.y} matRef={(m) => void (pwrMat.current = m)} />
      {nets.map((_, i) => (
        <mesh key={i} ref={(m) => void (pulses.current[i] = m)} visible={false}>
          <boxGeometry args={[0.34, 0.11, 0.025]} />
          <meshBasicMaterial color="#ff3a43" />
        </mesh>
      ))}
      {CHIPS.map((c, i) => (
        <NetHighlightGroup key={c.id} net={c.net} register={(m) => m && !hiMats.current[i].includes(m) && hiMats.current[i].push(m)} />
      ))}
      {children}
    </group>
  );
}

function NetHighlightGroup({ net, register }: { net: [number, number][]; register: (m: THREE.MeshBasicMaterial | null) => void }) {
  const segs = useMemo(
    () =>
      net.slice(1).map((b, i) => {
        const a = net[i];
        const [ax, ay] = to3(a[0], a[1]);
        const [bx, by] = to3(b[0], b[1]);
        const len = Math.hypot(bx - ax, by - ay) + 0.075;
        const horiz = Math.abs(by - ay) < 1e-6;
        return { pos: [(ax + bx) / 2, (ay + by) / 2, 0.006] as [number, number, number], w: horiz ? len : 0.075, h: horiz ? 0.075 : len };
      }),
    [net],
  );
  return (
    <group>
      {segs.map((sg, i) => (
        <mesh key={i} position={sg.pos}>
          <planeGeometry args={[sg.w, sg.h]} />
          <meshBasicMaterial ref={register} color="#c41f2a" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

/** Camera rig: overview, then one stop per chip, then back out. Damped toward the scroll goal. */
function Rig({ store }: { store: Store }) {
  const { camera, size } = useThree();
  const look = useRef(new THREE.Vector3(0, 0, 0));
  const goalPos = useRef(new THREE.Vector3());
  const goalLook = useRef(new THREE.Vector3());
  const tmp = useRef(new THREE.Vector3());
  const first = useRef(true);

  const poses = useMemo(() => {
    const aspect = size.width / size.height;
    const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    // overview: board in the upper ~76% of the frame, the HUD band below
    const dV = (BOARD.h / 10 / 2 + 0.3) / (tan * 0.76);
    const dH = (BOARD.w / 10 / 2 + 0.6) / (tan * aspect);
    const d = Math.max(dV, dH);
    const overview = { pos: new THREE.Vector3(0, -0.22 * d - 1.2, d * 0.97), look: new THREE.Vector3(0, -1.35, 0) };
    const stops = CHIPS.map((c) => {
      const [x, y] = to3(c.x, c.y);
      const dist = 5.2 + Math.max(c.w, c.h) / 10 * 1.4;
      const shift = (dist * tan * aspect) * 0.42;
      return { pos: new THREE.Vector3(x + shift, y - dist * 0.42, dist), look: new THREE.Vector3(x + shift, y + 0.1, 0) };
    });
    const outro = { pos: new THREE.Vector3(0, -0.5 * d, d * 0.92), look: new THREE.Vector3(0, -0.4, 0) };
    return [overview, ...stops, outro];
  }, [size.width, size.height]);

  useFrame((_, dt) => {
    const n = poses.length - 1;
    const sPos = Math.min(Math.max(store.progress, 0), 1) * n;
    const i = Math.min(Math.floor(sPos), n - 1);
    const f = sPos - i;
    const e = THREE.MathUtils.smootherstep(f, 0.18, 0.82);
    goalPos.current.lerpVectors(poses[i].pos, poses[i + 1].pos, e);
    goalLook.current.lerpVectors(poses[i].look, poses[i + 1].look, e);
    if (first.current) {
      camera.position.copy(goalPos.current).add(tmp.current.set(0, -1.5, 3));
      look.current.copy(goalLook.current);
      first.current = false;
    }
    const k = 1 - Math.exp(-3.2 * dt);
    camera.position.lerp(goalPos.current, k);
    look.current.lerp(goalLook.current, k);
    camera.lookAt(look.current);

    // leader line from the callout to the chip in focus
    const ln = store.leader;
    if (ln) {
      const c = CHIPS[store.active];
      if (c) {
        const [x, y] = to3(c.x + c.w / 2, c.y);
        tmp.current.set(x, y, HEIGHT[c.pkg]);
        const g = tmp.current.project(camera);
        const px = ((g.x + 1) / 2) * size.width;
        const py = ((1 - g.y) / 2) * size.height;
        ln.setAttribute("x1", px.toFixed(1));
        ln.setAttribute("y1", py.toFixed(1));
        ln.setAttribute("x2", store.anchor.x.toFixed(1));
        ln.setAttribute("y2", store.anchor.y.toFixed(1));
        store.leaderDot?.setAttribute("cx", px.toFixed(1));
        store.leaderDot?.setAttribute("cy", py.toFixed(1));
      }
    }
  });
  return null;
}

export default function Scene3D({ store, running, mono }: { store: Store; running: boolean; mono: string }) {
  return (
    <Canvas
      className="v4-canvas"
      dpr={[1, 1.75]}
      frameloop={running ? "always" : "never"}
      shadows
      flat
      camera={{ fov: FOV, position: [0, -8, 30], near: 0.1, far: 200 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <ambientLight intensity={1.05} />
      <directionalLight
        position={[-7, 9, 16]}
        intensity={1.5}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
      />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={3} position={[0, 6, 8]} scale={[12, 3, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[-8, -2, 5]} scale={[4, 8, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[8, 0, 5]} scale={[4, 8, 1]} />
      </Environment>
      <Board store={store} mono={mono} />
      <ContactShadows position={[0, 0, -0.2]} rotation={[Math.PI / 2, 0, 0]} scale={[26, 18]} blur={2.6} far={2} opacity={0.5} />
      <Rig store={store} />
    </Canvas>
  );
}
