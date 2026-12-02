import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Chair } from "./Chair";
import { useRoomMood } from "../../contexts/RoomMoodContext";
import { useMusicState } from "../../contexts/MusicStateContext";

interface ChairStageProps {
  position?: [number, number, number];
  roomHeight: number;
}

const ChairStage: React.FC<ChairStageProps> = ({
  position = [0, 0, 9],
  roomHeight,
}) => {
  const spotRef = useRef<THREE.SpotLight>(null);
  const targetRef = useRef<THREE.Object3D>(null);
  const { mood } = useRoomMood();
  const { isMusicPlaying } = useMusicState();

  useEffect(() => {
    if (spotRef.current && targetRef.current) {
      spotRef.current.target = targetRef.current;
    }
  }, []);

  useFrame(({ clock }) => {
    const pulse = isMusicPlaying ? 0.5 + 0.5 * Math.sin(clock.getElapsedTime() * 3.2) : 0;
    if (spotRef.current) {
      spotRef.current.intensity = 55 + pulse * 12;
    }
  });

  return (
    <group position={position}>
      {/* Chiếc ghế nhựa đỏ đặt trực tiếp trên sàn phản chiếu */}
      <Chair position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} />

      {/* Đèn spotlight riêng chiếu thẳng từ trần xuống tâm điểm ghế */}
      <group position={[0, roomHeight - 0.05, 0]}>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.1, 16]} />
          <meshStandardMaterial color="#181c24" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, -0.035, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.01, 16]} />
          <meshBasicMaterial color={mood.spotColor} />
        </mesh>
        <mesh position={[0, -1.65, 0]} raycast={() => null}>
          <coneGeometry args={[1.05, 3.2, 24, 1, true]} />
          <meshBasicMaterial
            color={mood.beamColor}
            transparent
            opacity={0.022}
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <spotLight
          ref={spotRef}
          position={[0, -0.06, 0]}
          color={mood.spotColor}
          intensity={55}
          angle={0.42}
          penumbra={0.85}
          decay={1.8}
          distance={8}
        />
      </group>

      <object3D ref={targetRef} position={[0, 0.2, 0]} />
    </group>
  );
};

export default ChairStage;
