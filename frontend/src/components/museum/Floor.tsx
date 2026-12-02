import { MeshReflectorMaterial, useDetectGPU } from "@react-three/drei";
import React, { useEffect, useRef } from "react";
import { MeshStandardMaterial } from "three";
import { useRoomMood } from "../../contexts/RoomMoodContext";

interface FloorProps {
  width: number;
  length: number;
  position: [number, number, number];
}

const LOW_BLUR: [number, number] = [100, 50];
const HIGH_BLUR: [number, number] = [300, 100];

const Floor: React.FC<FloorProps> = ({ width, length, position }) => {
  const GPUTier = useDetectGPU();
  const lowConfig = GPUTier.isMobile || GPUTier.tier <= 2;
  const { mood } = useRoomMood();
  const matRef = useRef<MeshStandardMaterial>(null);

  useEffect(() => {
    if (matRef.current) {
      matRef.current.color.set(mood.floorColor);
    }
  }, [mood.floorColor]);

  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[width, length]} />
      <MeshReflectorMaterial
        ref={matRef}
        blur={lowConfig ? LOW_BLUR : HIGH_BLUR}
        mirror={0.85}
        resolution={lowConfig ? 256 : 512}
        mixBlur={1}
        mixStrength={lowConfig ? 18 : 28}
        roughness={0.95}
        depthScale={1.4}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.4}
        color={mood.floorColor}
        metalness={0.35}
      />
    </mesh>
  );
};

export default Floor;
