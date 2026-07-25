import React, { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Particle Star Background — uses BufferGeometry directly (no maath dep)
function StarField() {
  const ref = useRef();

  // Generate 2000 random points in a sphere
  const positions = useMemo(() => {
    const arr = new Float32Array(2000 * 3);
    for (let i = 0; i < 2000; i++) {
      const r = 2.5 * Math.cbrt(Math.random());
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3 + 0] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.x -= delta / 18;
      ref.current.rotation.y -= delta / 28;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          array={positions}
          count={2000}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#34d399"
        size={0.012}
        sizeAttenuation
        transparent
        depthWrite={false}
      />
    </points>
  );
}

// Floating central geometric object with mouse parallax
function FloatingObject() {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (!meshRef.current) return;

    // Smooth bobbing up and down
    meshRef.current.position.y = Math.sin(state.clock.getElapsedTime() * 0.8) * 0.15;

    // Mouse-driven parallax tilt
    const targetRotX = state.mouse.y * 0.6;
    const targetRotY = state.mouse.x * 0.6;
    meshRef.current.rotation.x += (targetRotX - meshRef.current.rotation.x) * 0.04;
    meshRef.current.rotation.y += (targetRotY - meshRef.current.rotation.y) * 0.04;
    meshRef.current.rotation.z += 0.004;
  });

  return (
    <mesh
      ref={meshRef}
      scale={hovered ? 1.12 : 1.0}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <torusKnotGeometry args={[1, 0.3, 128, 16]} />
      <meshPhysicalMaterial
        color={hovered ? '#34d399' : '#10b981'}
        emissive={hovered ? '#059669' : '#047857'}
        emissiveIntensity={0.5}
        roughness={0.1}
        metalness={0.85}
        clearcoat={1}
        clearcoatRoughness={0.1}
        transmission={0.5}
        thickness={1.5}
      />
    </mesh>
  );
}

// Floating secondary rings
function OrbitRing({ radius = 1.7, speed = 0.4, color = '#10b981' }) {
  const ref = useRef();
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.x += delta * speed;
  });
  return (
    <mesh ref={ref}>
      <torusGeometry args={[radius, 0.015, 8, 80]} />
      <meshBasicMaterial color={color} transparent opacity={0.35} />
    </mesh>
  );
}

export default function Hero3D() {
  const [disabled, setDisabled] = useState(false);

  return (
    <div className="absolute inset-0 w-full h-full -z-10 bg-zinc-950 overflow-hidden select-none">
      {/* Performance toggle */}
      <button
        onClick={() => setDisabled(p => !p)}
        className="absolute bottom-5 left-5 z-20 px-3 py-1.5 rounded-lg bg-zinc-900/80 border border-zinc-800 text-zinc-500 font-mono text-[9px] tracking-widest hover:text-emerald-400 hover:border-emerald-500/30 transition-all cursor-pointer"
      >
        {disabled ? '⬡ ENABLE 3D' : '⬡ DISABLE 3D (LOW POWER)'}
      </button>

      {!disabled ? (
        <Canvas
          camera={{ position: [0, 0, 3.5], fov: 60 }}
          gl={{ antialias: true, alpha: false }}
          style={{ background: 'transparent' }}
        >
          {/* Lighting */}
          <ambientLight intensity={0.4} />
          <pointLight position={[10, 10, 10]} intensity={1.8} color="#10b981" />
          <pointLight position={[-10, -8, -10]} intensity={0.6} color="#ffffff" />
          <directionalLight position={[0, 6, 2]} intensity={0.9} />

          {/* Scene objects */}
          <FloatingObject />
          <OrbitRing radius={1.75} speed={0.3} color="#10b981" />
          <OrbitRing radius={2.1} speed={-0.18} color="#34d399" />
          <StarField />
        </Canvas>
      ) : (
        // Minimal static fallback
        <div className="w-full h-full flex items-center justify-center opacity-15">
          <div className="w-48 h-48 rounded-full border border-emerald-500/30 animate-ping" />
        </div>
      )}
    </div>
  );
}
