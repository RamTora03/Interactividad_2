import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Canvas, extend, useThree, useFrame } from '@react-three/fiber';
import { Physics, useSphere, useBox, useCylinder } from '@react-three/cannon';
// @ts-ignore
import { HalftonePass } from 'three/examples/jsm/postprocessing/HalftonePass.js';
// @ts-ignore
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
// @ts-ignore
import { EffectComposer as ThreeEffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { Environment, ContactShadows, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

extend({ HalftonePass, RenderPass });

const Effects = () => {
  const { gl, scene, camera, size } = useThree();
  const [composer] = useState(() => new ThreeEffectComposer(gl));

  useEffect(() => {
    const renderPass = new RenderPass(scene, camera);
    // @ts-ignore
    const halftonePass = new HalftonePass(size.width, size.height, {
      radius: 5.82,
      blending: 0.2,
      scatter: 0,
      shape: 1, // Circle
      greyscale: false,
      disable: false
    });
    
    composer.addPass(renderPass);
    composer.addPass(halftonePass);
    
    return () => {
      composer.passes.forEach(p => (p as any).dispose?.());
      composer.passes = [];
    };
  }, [composer, scene, camera, size.width, size.height]);

  useFrame(() => {
    composer.render();
  }, 1);

  return null;
};

// --- Physics Objects ---

const SHAPE_CONFIG = {
  linearFactor: [1, 1, 0] as [number, number, number],
  angularFactor: [0, 0, 1] as [number, number, number],
  mass: 10, // Slightly heavier for more physical presence
  friction: 0.05, // Lower friction for more sliding
  restitution: 0.1,
  linearDamping: 0.4,
  angularDamping: 0.4,
};

const Box = ({ position, color }: any) => {
  const [ref] = useBox(() => ({ ...SHAPE_CONFIG, position, args: [1.5, 1.5, 1.5] }));
  return (
    <mesh ref={ref as any} castShadow>
      <boxGeometry args={[1.5, 1.5, 1.5]} />
      <meshStandardMaterial color={color} roughness={0.1} />
    </mesh>
  );
};

const Brick = ({ position, color }: any) => {
  const [ref] = useBox(() => ({ ...SHAPE_CONFIG, position, args: [3, 1, 1.5] }));
  return (
    <mesh ref={ref as any} castShadow>
      <boxGeometry args={[3, 1, 1.5]} />
      <meshStandardMaterial color={color} roughness={0.1} />
    </mesh>
  );
};

const Diamond = ({ position, color }: any) => {
  const [ref] = useBox(() => ({ 
    ...SHAPE_CONFIG, 
    position, 
    args: [1.6, 1.6, 1.5],
    rotation: [0, 0, Math.PI / 4]
  }));
  return (
    <mesh ref={ref as any} castShadow>
      <boxGeometry args={[1.6, 1.6, 1.5]} />
      <meshStandardMaterial color={color} roughness={0.1} />
    </mesh>
  );
};

const MouseInteraction = () => {
  const { viewport, mouse } = useThree();
  const [ref, api] = useSphere(() => ({ 
    type: 'Kinematic', 
    args: [3.5], // Larger interaction radius
    position: [0, 0, 0]
  }));

  useFrame(() => {
    const x = (mouse.x * viewport.width) / 2;
    const y = (mouse.y * viewport.height) / 2;
    api.position.set(x, y, 0); // Put exactly at Z=0 for direct hits
  });

  return (
    <mesh ref={ref as any}>
      <sphereGeometry args={[3.5, 32, 32]} />
      <meshStandardMaterial transparent opacity={0.0} />
    </mesh>
  );
};

const Stage = () => {
  const { viewport } = useThree();
  
  // Align physical boundaries to the actual screen edges
  const floorY = -viewport.height / 2 - 0.5;
  const wallX = viewport.width / 2 + 1;
  
  useBox(() => ({ position: [0, floorY, 0], args: [viewport.width + 10, 1, 10], type: 'Static' }));
  useBox(() => ({ position: [-wallX, 0, 0], args: [2, viewport.height + 20, 10], type: 'Static' }));
  useBox(() => ({ position: [wallX, 0, 0], args: [2, viewport.height + 20, 10], type: 'Static' }));
  
  return (
    <group>
      {/* Floor Visual */}
      <mesh position={[0, floorY - 0.25, 0]} receiveShadow>
        <boxGeometry args={[viewport.width + 10, 0.5, 5]} />
        <meshStandardMaterial color="#110055" roughness={0.8} />
      </mesh>
    </group>
  );
};

const PhysicsCanvas3D: React.FC<{ color: string }> = ({ color }) => {
  const [items, setItems] = useState<any[]>([]);
  const idCounter = useRef(0);
  
  return (
    <div className="w-full h-full touch-none">
      <Canvas 
        shadows 
        gl={{ antialias: true, toneMapping: THREE.NoToneMapping }} 
        camera={{ position: [0, 0, 20], fov: 45 }}
      >
        <color attach="background" args={['#2800ab']} />
        <ambientLight intensity={0.7} />
        <directionalLight 
          position={[10, 20, 10]} 
          intensity={2.8} 
          castShadow 
          shadow-mapSize={[1024, 1024]}
        />
        <pointLight position={[-10, -10, 5]} intensity={1.5} color={color} />
        
        <Physics 
          gravity={[0, -35, 0]} 
          iterations={20} 
          tolerance={0.001}
          allowSleep={false}
          defaultContactMaterial={{ 
            friction: 0.1, 
            restitution: 0.2,
          }}
        >
          <SceneContent color={color} items={items} setItems={setItems} idCounter={idCounter} />
        </Physics>

        <OrbitControls 
          makeDefault 
          enableRotate={false}
          enableZoom={false}
          enablePan={false}
        />
        <ContactShadows opacity={0.6} scale={40} blur={2.5} far={20} resolution={512} color="#000" />
        <Environment preset="city" />
        <Effects />
      </Canvas>
    </div>
  );
};

// Internal component to handle hooks needing viewport
const SceneContent = ({ color, items, setItems, idCounter }: any) => {
  const { viewport } = useThree();

  const spawn = useCallback(() => {
    const types = ['box', 'brick', 'diamond'];
    const type = types[Math.floor(Math.random() * types.length)];
    const id = idCounter.current++;
    
    const x = (Math.random() - 0.5) * viewport.width;
    const y = viewport.height / 2 + 10;
    
    setItems((prev: any[]) => {
      const next = [...prev, { id, type, position: [x, y, 0] }];
      // Increased cap to 400 to allow filling the whole screen as requested
      if (next.length > 400) return next.slice(next.length - 400);
      return next;
    });
  }, [viewport.width, viewport.height, setItems, idCounter]);

  useEffect(() => {
    const interval = setInterval(spawn, 200); // Faster spawn rate
    return () => clearInterval(interval);
  }, [spawn]);

  return (
    <>
      <Stage />
      <MouseInteraction />
      {items.map((item: any) => {
        if (item.type === 'box') return <Box key={item.id} position={item.position} color={color} />;
        if (item.type === 'brick') return <Brick key={item.id} position={item.position} color={color} />;
        if (item.type === 'diamond') return <Diamond key={item.id} position={item.position} color={color} />;
        return null;
      })}
    </>
  );
};

export default PhysicsCanvas3D;

