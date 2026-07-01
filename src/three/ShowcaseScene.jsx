import { useRef, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { useTheme } from "../ThemeContext";
import FitCamera, { isMobile } from "./FitCamera";

/* ---- mesh helper ---- */
function Box({ size, pos, rot, mat }) {
  return (
    <mesh position={pos} rotation={rot}>
      <boxGeometry args={size} />
      <meshStandardMaterial {...mat} />
    </mesh>
  );
}

/* vertical glass slots on front (+z) and back (-z) of a volume */
function GlassFrontBack({ w, h, d, x, y, z, mat }) {
  return (
    <>
      <Box size={[w, h, 0.06]} pos={[x, y, z + d / 2 + 0.02]} mat={mat} />
      <Box size={[w, h, 0.06]} pos={[x, y, z - d / 2 - 0.02]} mat={mat} />
    </>
  );
}

/* A pentagon-shaped floor: a 5-sided prism + a glass window band */
function PentaFloor({ x, y, radius, height, rot, stoneMat, glassMat }) {
  return (
    <group position={[x, y, 0]} rotation={[0, rot, 0]}>
      <mesh>
        <cylinderGeometry args={[radius, radius, height, 5]} />
        <meshStandardMaterial {...stoneMat} />
      </mesh>
      {/* glass band wraps the middle of the floor */}
      <mesh>
        <cylinderGeometry args={[radius * 1.01, radius * 1.01, height * 0.42, 5]} />
        <meshStandardMaterial {...glassMat} />
      </mesh>
      {/* thin trim ledge on top */}
      <mesh position={[0, height / 2 + 0.04, 0]}>
        <cylinderGeometry args={[radius * 1.04, radius * 1.04, 0.08, 5]} />
        <meshStandardMaterial color="#c9c1b9" roughness={0.6} metalness={0.12} />
      </mesh>
    </group>
  );
}

function HBuilding({ container }) {
  const ref = useRef();
  const { scene } = useTheme();

  useFrame((state) => {
    if (!ref.current) return;
    let p = 0;
    if (container?.current) {
      const r = container.current.getBoundingClientRect();
      const vh = window.innerHeight;
      p = 1 - (r.top + r.height / 2) / (vh + r.height);
    }
    p = Math.max(0, Math.min(1, p));
    ref.current.rotation.y = -0.5 + p * Math.PI * 2;
    ref.current.rotation.x = -0.06 + Math.sin(state.clock.elapsedTime * 0.5) * 0.02;
  });

  /* ---- Colours matched to the photo ---- */
  const stone = { color: "#6c4a54", roughness: 0.82, metalness: 0.05 };
  const stoneDark = { color: "#553a43", roughness: 0.85, metalness: 0.05 };
  const glass = {
    color: "#3f5f86",
    roughness: 0.12,
    metalness: 0.75,
    emissive: scene.accents[0],
    emissiveIntensity: 0.14,
  };
  const trim = { color: "#c9c1b9", roughness: 0.6, metalness: 0.12 };

  const tw = 0.8, td = 0.95, th = 5.0;
  const Lx = -2.0, Rx = -0.78;
  const baseY = -2.4;
  const towerCY = baseY + th / 2;
  const midX = (Lx + Rx) / 2;

  // pentagon-stack knobs
  const floorH = 0.95;            // same height for every floor
  const twist = Math.PI / 9;      // 20° tilt per floor (try Math.PI/6 for more)
  const penR = 1.15;              // pentagon radius (same for all)
  const penX = 1.1;

  return (
    <group ref={ref} scale={0.62} position={[0.1, 0, 0]}>
      {/* ---------- TWIN TOWERS ---------- */}
      {[Lx, Rx].map((x, i) => (
        <group key={i}>
          <Box size={[tw, th, td]} pos={[x, towerCY, 0]} mat={stone} />
          <Box
            size={[tw * 0.62, 1.1, td]}
            pos={[x + (i === 0 ? -0.09 : 0.09), towerCY + th / 2 + 0.45, 0]}
            rot={[0, 0, i === 0 ? 0.16 : -0.16]}
            mat={stone}
          />
          <GlassFrontBack w={0.14} h={th * 0.78} d={td} x={x} y={towerCY + 0.2} z={0} mat={glass} />
        </group>
      ))}

      {/* ---------- UPPER SKY-DECK ---------- */}
      <Box size={[Math.abs(Rx - Lx) + tw, 0.7, td * 1.15]} pos={[midX, baseY + 4.0, 0]} mat={stoneDark} />
      <Box size={[Math.abs(Rx - Lx) + tw * 0.7, 0.2, td * 1.02]} pos={[midX, baseY + 3.6, 0]} mat={glass} />

      {/* ---------- LOWER WALKWAY ---------- */}
      <Box size={[Math.abs(Rx - Lx) + tw, 0.32, td * 0.7]} pos={[midX, baseY + 1.5, 0]} mat={trim} />
      <Box size={[0.7, 0.12, td * 1.4]} pos={[Lx - 0.55, baseY + 2.5, 0]} mat={trim} />
      <Box size={[0.7, 0.12, td * 1.4]} pos={[Rx + 0.55, baseY + 1.9, 0]} mat={trim} />

      {/* ---------- PENTAGON FLOOR STACK (equal height, each twisted) ---------- */}
      {Array.from({ length: 5 }).map((_, i) => (
        <PentaFloor
          key={i}
          x={penX}
          y={baseY + 0.6 + i * floorH}
          radius={penR}
          height={floorH * 0.9}
          rot={i * twist}
          stoneMat={i % 2 ? stoneDark : stone}
          glassMat={glass}
        />
      ))}

      {/* ---------- PODIUM ---------- */}
      <Box size={[6.4, 0.4, 3.0]} pos={[-0.2, baseY - 0.2, 0]} mat={stoneDark} />

      <ContactShadows position={[0, baseY - 0.42, 0]} opacity={0.45} scale={9} blur={2.4} far={4} />
    </group>
  );
}

export default function ShowcaseScene({ container }) {
  const { scene } = useTheme();
  return (
    <Canvas camera={{ position: [0, 0.4, 6.6], fov: 50 }} dpr={[1, isMobile() ? 1.4 : 2]}>
      <FitCamera baseZ={6.6} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 8, 5]} intensity={1.4} color="#fff4e0" />
      <pointLight position={[-5, 2, 4]} intensity={1.6} color={scene.accents[0]} />
      <pointLight position={[5, -2, 3]} intensity={1.1} color="#fff0d8" />
      <Suspense fallback={null}>
        <HBuilding container={container} />
      </Suspense>
    </Canvas>
  );
}
