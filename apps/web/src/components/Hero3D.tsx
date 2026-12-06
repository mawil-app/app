"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, Sparkles } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";

/** نجمة ثمانية (رمز موئل) مجسّمة */
function useStarGeometry() {
  return useMemo(() => {
    const shape = new THREE.Shape();
    const points = 16;
    const outer = 1.35;
    const inner = 0.98;
    for (let i = 0; i <= points; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (i / points) * Math.PI * 2 + Math.PI / 8;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.5, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.28,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 6,
      curveSegments: 48,
    });
    geo.center();
    return geo;
  }, []);
}

function Emblem() {
  const group = useRef<THREE.Group>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const star = useStarGeometry();

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (group.current) {
      // يتمايل يميناً ويساراً بدل الدوران الكامل، حتى يبقى وجه النجمة ظاهراً
      group.current.rotation.y = Math.sin(t * 0.45) * 0.55 + state.pointer.x * 0.3;
      group.current.rotation.z += delta * 0.12;
      // يميل قليلاً مع حركة الفأرة
      group.current.rotation.x = THREE.MathUtils.lerp(
        group.current.rotation.x,
        state.pointer.y * 0.35,
        0.05,
      );
    }
    if (ringA.current) ringA.current.rotation.z = t * 0.25;
    if (ringB.current) ringB.current.rotation.z = -t * 0.18;
  });

  return (
    <Float speed={1.6} rotationIntensity={0.25} floatIntensity={0.8}>
      <group ref={group}>
        <mesh geometry={star} castShadow>
          <meshPhysicalMaterial
            color="#d9b26a"
            metalness={1}
            roughness={0.18}
            clearcoat={1}
            clearcoatRoughness={0.1}
          />
        </mesh>
        {/* قرص زجاجي داخل النجمة */}
        <mesh>
          <cylinderGeometry args={[0.5, 0.5, 0.18, 64]} />
          <meshPhysicalMaterial
            color="#0f4c45"
            metalness={0.2}
            roughness={0.05}
            transmission={0.6}
            thickness={0.5}
            clearcoat={1}
          />
        </mesh>
      </group>
      <mesh ref={ringA} rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[2.05, 0.012, 16, 200]} />
        <meshStandardMaterial color="#e8c98a" metalness={1} roughness={0.25} />
      </mesh>
      <mesh ref={ringB} rotation={[Math.PI / 1.8, 0.4, 0]}>
        <torusGeometry args={[2.45, 0.008, 16, 200]} />
        <meshStandardMaterial color="#7fb5a9" metalness={1} roughness={0.3} />
      </mesh>
    </Float>
  );
}

export default function Hero3D() {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0, 6.2], fov: 42 }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.3} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} color="#fff3dc" />
      <pointLight position={[-4, -2, 3]} intensity={30} color="#2bb39b" />
      <Emblem />
      <Sparkles count={60} scale={[7, 5, 3]} size={2.2} speed={0.35} color="#f1d9a2" opacity={0.7} />
      {/* إضاءة محيطية بدون تحميل ملفات خارجية */}
      <Environment resolution={256}>
        <Lightformer intensity={2.5} position={[0, 0, 8]} scale={[10, 10, 1]} color="#f7e2b0" />
        <Lightformer intensity={3} position={[0, 4, 3]} scale={[8, 2, 1]} color="#fff7e6" />
        <Lightformer intensity={2} position={[-5, 0, 2]} scale={[2, 6, 1]} color="#2bb39b" />
        <Lightformer intensity={2} position={[5, -1, 2]} scale={[2, 6, 1]} color="#f2c879" />
        <Lightformer intensity={1} position={[0, -4, -2]} scale={[10, 2, 1]} color="#ffffff" />
      </Environment>
    </Canvas>
  );
}
