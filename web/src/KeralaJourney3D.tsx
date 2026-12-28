import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Sky } from "@react-three/drei";
import * as THREE from "three";

const STAGES = [
  {
    tab: "Enrol",
    title: "Start Your Journey",
    text: "Visit the Goodluck Driving School entrance, complete admission and pick your batch.",
  },
  {
    tab: "Train",
    title: "Learn with Experts",
    text: "Practice on calm Kerala countryside roads lined with palms and gentle curves.",
  },
  {
    tab: "Test",
    title: "Get Test Ready",
    text: "Master cones, H-tracks and parking zones before your official RTO driving test.",
  },
  {
    tab: "Get Licensed",
    title: "Drive with Confidence",
    text: "Cruise out onto open golden-hour roads as a confident, licensed driver.",
  },
];

const ROAD_WIDTH = 7.2;

function createRoadCurve() {
  return new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, 0.05, 10),
      new THREE.Vector3(0, 0.05, -20),
      new THREE.Vector3(4, 0.2, -55),
      new THREE.Vector3(-3, 0.35, -95),
      new THREE.Vector3(-6, 0.25, -135),
      new THREE.Vector3(2, 0.4, -175),
      new THREE.Vector3(8, 0.55, -220),
    ],
    false,
    "catmullrom",
    0.5
  );
}

function createAsphaltTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#2b2e33";
  ctx.fillRect(0, 0, 512, 512);

  // Subtle asphalt grain
  for (let i = 0; i < 14000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 34 + Math.floor(Math.random() * 34);
    ctx.fillStyle = `rgb(${v},${v},${v + 2})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Edge boundary lines
  ctx.fillStyle = "rgba(240,240,235,0.85)";
  ctx.fillRect(22, 0, 10, 512);
  ctx.fillRect(480, 0, 10, 512);

  // Dashed center line
  ctx.fillStyle = "rgba(245,242,230,0.9)";
  ctx.fillRect(250, 32, 12, 190);
  ctx.fillRect(250, 290, 12, 190);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 34);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function buildRoadGeometry(curve: THREE.CatmullRomCurve3, width: number, segments = 240) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const pt = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(tangent, up).normalize();

    const leftPt = pt.clone().addScaledVector(right, -width / 2);
    const rightPt = pt.clone().addScaledVector(right, width / 2);

    positions.push(leftPt.x, leftPt.y, leftPt.z, rightPt.x, rightPt.y, rightPt.z);
    uvs.push(0, t, 1, t);

    if (i < segments) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function CoconutTree({ position, scale = 1, lean = 0.08 }: { position: [number, number, number]; scale?: number; lean?: number }) {
  const fronds = useMemo(() => Array.from({ length: 7 }, (_, i) => (i / 7) * Math.PI * 2), []);
  return (
    <group position={position} scale={scale} rotation={[0, position[0] * 1.3, lean]}>
      <mesh position={[0, 3.2, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.24, 6.4, 8]} />
        <meshStandardMaterial color="#7a5f47" roughness={0.92} />
      </mesh>
      <group position={[0, 6.3, 0]}>
        {fronds.map((ang, i) => (
          <group key={i} rotation={[0, ang, 0.38 + (i % 2) * 0.14]}>
            <mesh position={[1.45, 0, 0]} rotation={[0, 0, -0.25]} castShadow>
              <boxGeometry args={[2.9, 0.08, 0.55]} />
              <meshStandardMaterial color={i % 2 ? "#2f6b3a" : "#3a7d44"} roughness={0.8} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

function KeralaHouse({ position, rotationY = 0, wall = "#f2eadb" }: { position: [number, number, number]; rotationY?: number; wall?: string }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 3.6, 5.2]} />
        <meshStandardMaterial color={wall} roughness={0.85} />
      </mesh>
      {/* Sloped terracotta tiled roof */}
      <mesh position={[0, 4.3, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[5.4, 2.2, 4]} />
        <meshStandardMaterial color="#9e4233" roughness={0.78} />
      </mesh>
      {/* Door & windows */}
      <mesh position={[0, 1.0, 2.62]}>
        <boxGeometry args={[1.1, 2.0, 0.08]} />
        <meshStandardMaterial color="#573926" roughness={0.7} />
      </mesh>
      {[-1.9, 1.9].map((x) => (
        <mesh key={x} position={[x, 1.9, 2.62]}>
          <boxGeometry args={[1.0, 1.0, 0.08]} />
          <meshStandardMaterial color="#87b3c9" roughness={0.18} metalness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function SchoolBuilding({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, Math.PI / 2, 0]}>
      <mesh position={[0, 2.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[11, 5.2, 6]} />
        <meshStandardMaterial color="#f5f3ef" roughness={0.7} />
      </mesh>
      {/* Racing red fascia */}
      <mesh position={[0, 4.8, 3.1]}>
        <boxGeometry args={[11.4, 1.1, 0.4]} />
        <meshStandardMaterial color="#d7192d" roughness={0.45} />
      </mesh>
      {/* Glass storefront */}
      <mesh position={[-2.2, 1.7, 3.04]}>
        <boxGeometry args={[4.4, 2.6, 0.08]} />
        <meshStandardMaterial color="#7da8bf" roughness={0.1} metalness={0.65} />
      </mesh>
      <mesh position={[3.0, 1.7, 3.04]}>
        <boxGeometry args={[3.0, 2.6, 0.08]} />
        <meshStandardMaterial color="#7da8bf" roughness={0.1} metalness={0.65} />
      </mesh>
    </group>
  );
}

function TrafficCone({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.04, 0]}>
        <boxGeometry args={[0.5, 0.08, 0.5]} />
        <meshStandardMaterial color="#222" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.36, 0]} castShadow>
        <coneGeometry args={[0.2, 0.65, 10]} />
        <meshStandardMaterial color="#f2671d" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.11, 0.14, 0.12, 10]} />
        <meshStandardMaterial color="#f8f8f8" roughness={0.4} />
      </mesh>
    </group>
  );
}

function StreetLight({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 2.8, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.1, 5.6, 8]} />
        <meshStandardMaterial color="#4c5159" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh position={[0.45, 5.55, 0]}>
        <boxGeometry args={[1.0, 0.1, 0.12]} />
        <meshStandardMaterial color="#4c5159" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh position={[0.85, 5.42, 0]}>
        <boxGeometry args={[0.35, 0.12, 0.24]} />
        <meshStandardMaterial color="#fff3cf" emissive="#ffd98a" emissiveIntensity={0.8} />
      </mesh>
    </group>
  );
}

function RedSedan({ curve, progressRef }: { curve: THREE.CatmullRomCurve3; progressRef: React.MutableRefObject<number> }) {
  const carRef = useRef<THREE.Group>(null);
  const wheelRefs = useRef<(THREE.Mesh | null)[]>([]);
  const { camera } = useThree();
  const desiredCam = useMemo(() => new THREE.Vector3(), []);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  useFrame((_, delta) => {
    const t = THREE.MathUtils.clamp(progressRef.current, 0.01, 0.98);
    const pos = curve.getPointAt(t);
    const tan = curve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(tan, up).normalize();

    if (carRef.current) {
      // Keep car in the left lane slightly offset for realism
      const lanePos = pos.clone().addScaledVector(right, 1.45);
      carRef.current.position.lerp(lanePos, 1 - Math.exp(-delta * 10));
      const targetLook = lanePos.clone().add(tan);
      carRef.current.lookAt(targetLook);
    }

    // Spin wheels smoothly
    const spin = progressRef.current * 45;
    wheelRefs.current.forEach((w) => {
      if (w) w.rotation.x = spin;
    });

    // Cinematic third-person follow camera
    if (carRef.current) {
      desiredCam
        .copy(carRef.current.position)
        .addScaledVector(tan, -9.2)
        .addScaledVector(right, 1.2)
        .add(new THREE.Vector3(0, 3.6, 0));
      camera.position.lerp(desiredCam, 1 - Math.exp(-delta * 5));
      lookTarget.copy(carRef.current.position).addScaledVector(tan, 8).add(new THREE.Vector3(0, 1.0, 0));
      camera.lookAt(lookTarget);
    }
  });

  return (
    <group ref={carRef}>
      {/* Main lower body */}
      <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.82, 0.62, 4.35]} />
        <meshPhysicalMaterial color="#d7192d" metalness={0.55} roughness={0.22} clearcoat={1} clearcoatRoughness={0.1} />
      </mesh>
      {/* Cabin */}
      <mesh position={[0, 1.16, -0.25]} castShadow>
        <boxGeometry args={[1.54, 0.56, 2.25]} />
        <meshPhysicalMaterial color="#1f2530" metalness={0.3} roughness={0.12} clearcoat={1} />
      </mesh>
      {/* Roof */}
      <mesh position={[0, 1.45, -0.25]} castShadow>
        <boxGeometry args={[1.48, 0.08, 2.1]} />
        <meshPhysicalMaterial color="#d7192d" metalness={0.55} roughness={0.22} clearcoat={1} />
      </mesh>
      {/* Learner L sign */}
      <mesh position={[0, 1.62, -0.1]}>
        <boxGeometry args={[0.38, 0.26, 0.08]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
      </mesh>
      {/* Headlights */}
      {[-0.62, 0.62].map((x) => (
        <mesh key={x} position={[x, 0.66, 2.19]}>
          <boxGeometry args={[0.36, 0.14, 0.05]} />
          <meshStandardMaterial color="#fff9df" emissive="#ffeaa0" emissiveIntensity={1.6} />
        </mesh>
      ))}
      {/* Taillights */}
      {[-0.62, 0.62].map((x) => (
        <mesh key={x} position={[x, 0.68, -2.19]}>
          <boxGeometry args={[0.4, 0.14, 0.05]} />
          <meshStandardMaterial color="#ff2424" emissive="#ff1111" emissiveIntensity={1.5} />
        </mesh>
      ))}
      {/* Wheels */}
      {[
        [-0.92, 0.34, 1.32],
        [0.92, 0.34, 1.32],
        [-0.92, 0.34, -1.32],
        [0.92, 0.34, -1.32],
      ].map(([x, y, z], i) => (
        <mesh
          key={i}
          ref={(el) => {
            wheelRefs.current[i] = el;
          }}
          position={[x, y, z]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.34, 0.34, 0.24, 16]} />
          <meshStandardMaterial color="#18191d" roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
}

function KeralaScene({ progressRef }: { progressRef: React.MutableRefObject<number> }) {
  const curve = useMemo(() => createRoadCurve(), []);
  const roadGeo = useMemo(() => buildRoadGeometry(curve, ROAD_WIDTH), [curve]);
  const shoulderGeo = useMemo(() => buildRoadGeometry(curve, ROAD_WIDTH + 2.4), [curve]);
  const asphaltTex = useMemo(() => createAsphaltTexture(), []);

  useEffect(() => {
    return () => {
      roadGeo.dispose();
      shoulderGeo.dispose();
      asphaltTex.dispose();
    };
  }, [roadGeo, shoulderGeo, asphaltTex]);

  const trees = useMemo(() => {
    const arr: { pos: [number, number, number]; scale: number; lean: number }[] = [];
    for (let i = 0; i < 42; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const z = 5 - i * 5.2;
      const curvePt = curve.getPointAt(THREE.MathUtils.clamp((10 - z) / 230, 0, 1));
      const x = curvePt.x + side * (7.5 + (i % 5) * 2.2);
      arr.push({ pos: [x, 0, z], scale: 0.85 + (i % 4) * 0.16, lean: side * -0.09 });
    }
    return arr;
  }, [curve]);

  const cones = useMemo(() => {
    const arr: [number, number, number][] = [];
    for (let i = 0; i < 10; i++) {
      const t = 0.5 + i * 0.022;
      const pt = curve.getPointAt(t);
      arr.push([pt.x - 4.2, pt.y, pt.z]);
    }
    return arr;
  }, [curve]);

  return (
    <>
      <color attach="background" args={["#d7e8ee"]} />
      <fog attach="fog" args={["#d9e6e2", 45, 190]} />
      <Sky sunPosition={[90, 28, -120]} turbidity={4} rayleigh={1.2} />
      <Environment preset="sunset" />

      <hemisphereLight args={["#e8f3ff", "#49633c", 0.75]} />
      <directionalLight
        position={[35, 28, 25]}
        intensity={1.85}
        color="#ffe8c2"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      {/* Lush Kerala ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -110]} receiveShadow>
        <planeGeometry args={[260, 320]} />
        <meshStandardMaterial color="#4a6e3e" roughness={0.95} />
      </mesh>

      {/* Distant green hills */}
      {[
        [-55, -180, 38],
        [52, -210, 44],
        [-10, -255, 52],
        [68, -125, 32],
        [-64, -95, 30],
      ].map(([x, z, r], i) => (
        <mesh key={i} position={[x, -6, z]} scale={[1.4, 0.55, 1.1]}>
          <sphereGeometry args={[r, 20, 14]} />
          <meshStandardMaterial color={i % 2 ? "#355c37" : "#3f6940"} roughness={0.98} />
        </mesh>
      ))}

      {/* Road shoulder (laterite/gravel edge) */}
      <mesh geometry={shoulderGeo} position={[0, -0.03, 0]} receiveShadow>
        <meshStandardMaterial color="#7d6b56" roughness={0.96} />
      </mesh>

      {/* Asphalt two-lane road */}
      <mesh geometry={roadGeo} receiveShadow>
        <meshStandardMaterial map={asphaltTex} roughness={0.82} metalness={0.08} />
      </mesh>

      {/* Zone 01: Enrolment – Driving School Building */}
      <SchoolBuilding position={[-11.5, 0, -14]} />

      {/* Zone 02: Training – Kerala Houses */}
      <KeralaHouse position={[12, 0, -52]} rotationY={-Math.PI / 2} wall="#f4ebdc" />
      <KeralaHouse position={[-14, 0, -82]} rotationY={Math.PI / 2} wall="#e8efe6" />

      {/* Zone 03: Testing – Traffic Cones */}
      {cones.map((p, i) => (
        <TrafficCone key={i} position={p} />
      ))}

      {/* Street lights */}
      {[-12, -48, -88, -128, -168].map((z, i) => {
        const pt = curve.getPointAt(THREE.MathUtils.clamp((10 - z) / 230, 0, 1));
        return <StreetLight key={i} position={[pt.x + (i % 2 ? -5.0 : 5.0), pt.y, z]} />;
      })}

      {/* Tropical Coconut Palms */}
      {trees.map((t, i) => (
        <CoconutTree key={i} position={t.pos} scale={t.scale} lean={t.lean} />
      ))}

      {/* Red Sedan driving along the road */}
      <RedSedan curve={curve} progressRef={progressRef} />
    </>
  );
}

export function KeralaJourney3D() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      progressRef.current = p;
      setStage(Math.min(3, Math.floor(p * 4)));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const jumpTo = (idx: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const top = window.scrollY + el.getBoundingClientRect().top;
    window.scrollTo({
      top: top + ((idx + 0.5) / 4) * (el.offsetHeight - window.innerHeight),
      behavior: "smooth",
    });
  };

  return (
    <section id="steps" ref={sectionRef} className="relative h-[320vh] bg-[#F8F6F2]">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto mb-4 max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#D7192D]">Interactive 3D Journey</p>
          <h2 className="font-display mt-1 text-2xl font-extrabold tracking-tight text-[#191A20] sm:text-4xl">
            From Enrolment to Licence
          </h2>
        </div>

        <div className="relative mx-auto w-full max-w-6xl overflow-hidden rounded-2xl border border-[#EDE7E0] bg-[#d7e8ee] shadow-xl">
          <div className="h-[52vh] min-h-[320px] max-h-[540px] w-full">
            <Canvas shadows camera={{ fov: 46, near: 0.2, far: 320, position: [2, 3.8, 18] }}>
              <KeralaScene progressRef={progressRef} />
            </Canvas>
          </div>

          {/* Compact overlay card in top-left sky area */}
          <div className="pointer-events-none absolute left-3 top-3 max-w-[290px] rounded-xl bg-white/90 p-3.5 shadow-md backdrop-blur sm:left-4 sm:top-4 sm:max-w-sm sm:p-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#D7192D]">
              Stage 0{stage + 1} · {STAGES[stage].tab}
            </p>
            <h3 className="font-display mt-0.5 text-base font-bold text-[#191A20] sm:text-lg">
              {STAGES[stage].title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#6b6d75]">{STAGES[stage].text}</p>
          </div>
        </div>

        {/* Clickable 4-Step Tracker */}
        <div className="mx-auto mt-5 grid w-full max-w-4xl grid-cols-4 gap-2">
          {STAGES.map((st, i) => {
            const active = i === stage;
            const done = i < stage;
            return (
              <button
                key={st.tab}
                type="button"
                onClick={() => jumpTo(i)}
                className="flex flex-col items-center gap-1.5 text-center"
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full border text-xs font-bold transition ${
                    active
                      ? "scale-110 border-[#D7192D] bg-[#D7192D] text-white"
                      : done
                      ? "border-[#D7192D] bg-white text-[#D7192D]"
                      : "border-[#ddd8d0] bg-white text-[#6b6d75]"
                  }`}
                >
                  0{i + 1}
                </span>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider sm:text-xs ${
                    active || done ? "text-[#D7192D]" : "text-[#6b6d75]"
                  }`}
                >
                  {st.tab}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
