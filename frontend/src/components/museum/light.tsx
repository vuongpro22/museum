import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef, useEffect } from "react";
import * as THREE from "three";
import { Group, SpotLight, Object3D, MeshBasicMaterial } from "three";
import { useRoomMood } from "../../contexts/RoomMoodContext";
import { useMusicState } from "../../contexts/MusicStateContext";

type LightProps = {
  position?: [number, number, number];
  scale?: number;
  rotation?: [number, number, number];
};

const Light: React.FC<LightProps> = ({ position = [0, 0, 0], scale = 1, rotation = [0, 0, 0] }) => {
  const groupRef = useRef<Group>(null);
  const swingRef = useRef<Group>(null);
  const targetRef = useRef<Object3D>(null);
  const lightRef = useRef<SpotLight>(null);
  const haloMatRef = useRef<MeshBasicMaterial>(null);
  const { scene } = useGLTF("/models/light.glb");
  const { mood } = useRoomMood();
  const { isMusicPlaying } = useMusicState();

  useEffect(() => {
    if (lightRef.current && targetRef.current) {
      lightRef.current.target = targetRef.current;
    }
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (swingRef.current) {
      swingRef.current.rotation.y = Math.sin(t * 0.35) * 0.05;
      swingRef.current.rotation.z = Math.sin(t * 0.5) * 0.012;
      swingRef.current.position.y = Math.sin(t * 0.7) * 0.012;
    }

    const pulse = isMusicPlaying ? 0.5 + 0.5 * Math.sin(t * 3.2) : 0;
    if (lightRef.current) {
      lightRef.current.intensity = 50 + pulse * 14;
    }
    if (haloMatRef.current) {
      haloMatRef.current.opacity = 0.042 + pulse * 0.028;
    }
  });

  return (
    <group ref={groupRef} position={position} scale={scale} rotation={rotation}>
      <group ref={swingRef}>
        <primitive object={scene} />

        {/* Quầng sáng dịu quanh đèn chùm */}
        <mesh position={[0, -0.45, 0]} raycast={() => null}>
          <sphereGeometry args={[1.15, 24, 24]} />
          <meshBasicMaterial
            ref={haloMatRef}
            color={mood.beamColor}
            transparent
            opacity={0.045}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>

      {/* Target để ánh sáng chiếu tới */}
      <object3D ref={targetRef} position={[0, -2, 0]} />

      {/* Ánh sáng phát ra từ đèn chùm */}
      <spotLight
        ref={lightRef}
        position={[0, -0.1, 0]} // đặt sát dưới đèn
        color={mood.spotColor}
        intensity={50}          // tăng độ sáng tùy ý
        angle={Math.PI / 2}
        distance={10}
        penumbra={0.5}
        decay={1.5}
        castShadow
      />
    </group>
  );
};

export default Light;

useGLTF.preload("/models/light.glb");
