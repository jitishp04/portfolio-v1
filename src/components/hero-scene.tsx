"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";
import { useTheme } from "@/lib/theme";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(reducedMotionQuery);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(reducedMotionQuery).matches,
    () => true,
  );
}

/** Points on a tilted ring, like samples orbiting the shape. */
function useRingPositions(count: number, radius: number) {
  return useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      // Deterministic jitter so the ring looks sampled, not drawn.
      const jitter = Math.sin(i * 12.9898) * 0.06;
      positions[i * 3] = Math.cos(angle) * (radius + jitter);
      positions[i * 3 + 1] = Math.sin(i * 0.7) * 0.04;
      positions[i * 3 + 2] = Math.sin(angle) * (radius + jitter);
    }
    return positions;
  }, [count, radius]);
}

function Shape({ dark, still }: { dark: boolean; still: boolean }) {
  const group = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Points>(null);
  const positions = useRingPositions(160, 2.25);

  useFrame((state, delta) => {
    if (!group.current || !ring.current || still) return;
    const { x, y } = state.pointer;
    const clampedX = THREE.MathUtils.clamp(x, -1, 1);
    const clampedY = THREE.MathUtils.clamp(y, -1, 1);
    group.current.rotation.y += delta * 0.12;
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -clampedY * 0.3, 2.5, delta);
    group.current.rotation.z = THREE.MathUtils.damp(group.current.rotation.z, clampedX * 0.15, 2.5, delta);
    ring.current.rotation.y -= delta * 0.08;
  });

  const ink = dark ? "#f2f2f0" : "#141414";

  return (
    <group ref={group}>
      <mesh>
        <icosahedronGeometry args={[1.3, 20]} />
        <MeshDistortMaterial
          color={dark ? "#3a3a38" : "#e4e4e0"}
          roughness={0.35}
          metalness={dark ? 0.6 : 0.25}
          distort={0.32}
          speed={still ? 0 : 1.4}
        />
      </mesh>
      <mesh scale={1.7}>
        <icosahedronGeometry args={[1, 1]} />
        <meshBasicMaterial color={ink} wireframe transparent opacity={dark ? 0.14 : 0.1} />
      </mesh>
      <points ref={ring} rotation={[0.45, 0, 0.2]}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial color={ink} size={0.025} sizeAttenuation transparent opacity={0.55} />
      </points>
    </group>
  );
}

export default function HeroScene() {
  const dark = useTheme() === "dark";
  const still = usePrefersReducedMotion();
  const container = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  // Stop rendering while the figure is scrolled out of view.
  useEffect(() => {
    const el = container.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={container} className="size-full">
      <Canvas
        camera={{ position: [0, 0, 6.2], fov: 40 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        frameloop={!visible ? "never" : still ? "demand" : "always"}
        eventSource={typeof document !== "undefined" ? document.body : undefined}
        eventPrefix="client"
      >
        <ambientLight intensity={dark ? 0.5 : 0.9} />
        <directionalLight position={[4, 5, 3]} intensity={dark ? 2.2 : 2.6} />
        <directionalLight position={[-5, -2, -3]} intensity={dark ? 1.2 : 0.6} />
        <Shape dark={dark} still={still} />
      </Canvas>
    </div>
  );
}
