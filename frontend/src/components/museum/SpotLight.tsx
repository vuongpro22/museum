import { useRef, useEffect } from "react";
import * as THREE from "three";
import { useRoomMood } from "../../contexts/RoomMoodContext";

type SpotLightProps = {
  height: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  lightAngle?: number;
  castShadow?: boolean;
};

export default function SpotLight({
  height,
  position = [-2, 0, 0],
  rotation = [0, 0, 0],
  lightAngle = 0.5,
  castShadow = true,
}: SpotLightProps) {
  const spotLightRef = useRef<THREE.SpotLight>(null);
  const targetRef = useRef<THREE.Object3D>(null);
  const { mood } = useRoomMood();

  useEffect(() => {
    if (spotLightRef.current && targetRef.current) {
      spotLightRef.current.target = targetRef.current;
    }
  }, []);

  const finalPosition: [number, number, number] = [
    position[0],
    height - 0.05,
    position[2],
  ];

  const beamHeight = 2.6;
  const beamRadius = Math.tan(lightAngle * 0.72) * beamHeight;

  return (
    <group position={finalPosition} rotation={rotation}>
      <mesh position={[0, -0.1, 0.01]} rotation={[-Math.PI / 4, 0, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.2, 16]} />
        <meshStandardMaterial color="#e5e7eb" metalness={0.35} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.2, 16]} />
        <meshStandardMaterial color="#d1d5db" metalness={0.4} roughness={0.5} />
      </mesh>
      <mesh position={[0, -0.17, 0.08]} rotation={[-Math.PI / 4, 0, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.01, 16]} />
        <meshBasicMaterial color={mood.spotColor} />
      </mesh>

      {/* Luồng sáng volumetric dịu nhẹ */}
      <group position={[0, -0.18, 0.08]} rotation={[-Math.PI / 4, 0, 0]}>
        <mesh position={[0, -beamHeight / 2, 0]} raycast={() => null}>
          <coneGeometry args={[beamRadius, beamHeight, 24, 1, true]} />
          <meshBasicMaterial
            color={mood.beamColor}
            transparent
            opacity={0.022}
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>

      <object3D ref={targetRef} position={[0, -5, 5]} />

      <spotLight
        ref={spotLightRef}
        position={[0, -0.2, 0.07]}
        color={mood.spotColor}
        intensity={mood.spotIntensity}
        angle={lightAngle}
        penumbra={1}
        decay={2}
        distance={20}
        castShadow={castShadow}
      />
    </group>
  );
}
