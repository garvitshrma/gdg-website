import { useRef, useMemo, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial, Icosahedron, Octahedron, Tetrahedron } from "@react-three/drei";
import { useTheme } from "../ThemeContext";
import FitCamera, { isMobile } from "./FitCamera";

function Starfield({ count, color }) {
  const ref = useRef();
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 22;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 22;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 22;
    }
    return arr;
  }, [count]);

  useFrame((_, d) => {
    if (ref.current) {
      ref.current.rotation.y += d * 0.02;
      ref.current.rotation.x += d * 0.008;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.03} color={color} sizeAttenuation transparent opacity={0.85} />
    </points>
  );
}

function Core({ mouse, scene }) {
  const ref = useRef();
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.x = state.clock.elapsedTime * 0.15;
    ref.current.rotation.y = state.clock.elapsedTime * 0.2;
    ref.current.position.x += (mouse.current.x * 0.5 - ref.current.position.x) * 0.05;
    ref.current.position.y += (mouse.current.y * 0.35 - ref.current.position.y) * 0.05;
  });
  return (
    <Float speed={1.4} rotationIntensity={0.5} floatIntensity={1.1}>
      <Icosahedron ref={ref} args={[1.35, 6]}>
        <MeshDistortMaterial
          color={scene.core}
          emissive={scene.emissive}
          emissiveIntensity={0.18}
          roughness={0.15}
          metalness={0.7}
          distort={0.42}
          speed={2.2}
        />
      </Icosahedron>
    </Float>
  );
}

function Orbiter({ radius, speed, offset, shape, color }) {
  const ref = useRef();
  useFrame((state) => {
    const t = state.clock.elapsedTime * speed + offset;
    if (ref.current) {
      ref.current.position.set(Math.cos(t) * radius, Math.sin(t * 1.3) * 0.9, Math.sin(t) * radius);
      ref.current.rotation.x = t;
      ref.current.rotation.y = t * 0.7;
    }
  });
  const mat = <meshStandardMaterial color={color} roughness={0.3} metalness={0.6} wireframe />;
  return (
    <group ref={ref}>
      {shape === "oct" && <Octahedron args={[0.32]}>{mat}</Octahedron>}
      {shape === "tet" && <Tetrahedron args={[0.36]}>{mat}</Tetrahedron>}
      {shape === "ico" && <Icosahedron args={[0.3]}>{mat}</Icosahedron>}
    </group>
  );
}

export default function HeroScene({ mouse }) {
  const { scene } = useTheme();
  const orbiters = [
    { radius: 2.8, speed: 0.5, offset: 0, shape: "oct", color: scene.accents[0] },
    { radius: 3.2, speed: 0.35, offset: 2, shape: "tet", color: scene.accents[1] },
    { radius: 2.5, speed: 0.6, offset: 4, shape: "ico", color: scene.accents[2] },
    { radius: 3.5, speed: 0.28, offset: 1, shape: "oct", color: scene.accents[3] },
  ];
  return (
    <Canvas camera={{ position: [0, 0, 6], fov: 50 }} dpr={[1, isMobile() ? 1.4 : 2]}>
      <FitCamera baseZ={6} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 3, 3]} intensity={1.2} color={scene.accents[2]} />
      <pointLight position={[-4, -2, -2]} intensity={2} color={scene.accents[3]} />
      <Suspense fallback={null}>
        <Starfield count={isMobile() ? 700 : 1800} color={scene.star} />
        <Core mouse={mouse} scene={scene} />
        {(isMobile() ? orbiters.slice(0, 2) : orbiters).map((o, i) => (
          <Orbiter key={i} {...o} />
        ))}
      </Suspense>
    </Canvas>
  );
}
