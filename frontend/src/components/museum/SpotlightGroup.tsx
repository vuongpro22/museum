import React from "react";
import SpotLight from "./SpotLight";
import Light from "./light";

interface SpotlightGroupProps {
  roomHeight: number;
}

const TrackRail: React.FC<{
  position: [number, number, number];
  length: number;
  rotationY?: number;
}> = ({ position, length, rotationY = 0 }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Thanh ray chính */}
    <mesh receiveShadow>
      <boxGeometry args={[0.055, 0.035, length]} />
      <meshStandardMaterial color="#181c24" metalness={0.6} roughness={0.35} />
    </mesh>
    {/* Nắp bịt 2 đầu thanh ray */}
    <mesh position={[0, -0.005, length / 2]}>
      <boxGeometry args={[0.068, 0.042, 0.03]} />
      <meshStandardMaterial color="#11141a" metalness={0.7} roughness={0.3} />
    </mesh>
    <mesh position={[0, -0.005, -length / 2]}>
      <boxGeometry args={[0.068, 0.042, 0.03]} />
      <meshStandardMaterial color="#11141a" metalness={0.7} roughness={0.3} />
    </mesh>
  </group>
);

const SpotlightGroup: React.FC<SpotlightGroupProps> = ({ roomHeight }) => {
  const sideRailAngle = Math.atan2(1.5, 5.7);

  return (
    <>
      {/* Thanh ray gắn đèn trần */}
      <TrackRail
        position={[0, roomHeight - 0.018, 1.5]}
        length={4.0}
        rotationY={Math.PI / 2}
      />
      <TrackRail
        position={[-2.5, roomHeight - 0.018, 5.7]}
        length={6.9}
        rotationY={-sideRailAngle}
      />
      <TrackRail
        position={[2.5, roomHeight - 0.018, 5.7]}
        length={6.9}
        rotationY={sideRailAngle}
      />

      <SpotLight
        height={roomHeight}
        position={[-1.25, 0, 1.5]}
        rotation={[0, Math.PI, 0]}
      />
      <SpotLight
        height={roomHeight}
        position={[1.25, 0, 1.5]}
        rotation={[0, Math.PI, 0]}
      />
      <SpotLight
        height={roomHeight}
        position={[1.75, 0, 2.85]}
        rotation={[0, Math.PI / 2, 0]}
      />
      <SpotLight
        height={roomHeight}
        position={[2.5, 0, 5.75]}
        rotation={[0, Math.PI / 2, 0]}
      />
      <SpotLight
        height={roomHeight}
        position={[3.25, 0, 8.55]}
        rotation={[0, Math.PI / 2, 0]}
      />
      <SpotLight
        height={roomHeight}
        position={[-1.75, 0, 2.85]}
        rotation={[0, -Math.PI / 2, 0]}
      />
      <SpotLight
        height={roomHeight}
        position={[-2.5, 0, 5.75]}
        rotation={[0, -Math.PI / 2, 0]}
      />
      <SpotLight
        height={roomHeight}
        position={[-3.25, 0, 8.55]}
        rotation={[0, -Math.PI / 2, 0]}
      />
      {/* Center Lights */}
      <SpotLight
        height={roomHeight}
        position={[-1.7, 0, 1.5]}
        rotation={[0, Math.PI / 10, 0]}
        castShadow={false}
      />
      <SpotLight
        height={roomHeight}
        position={[1.7, 0, 1.5]}
        rotation={[0, -Math.PI / 10, 0]}
        castShadow={false}
      />
      <SpotLight
        height={roomHeight}
        position={[0, 0, 1.5]}
        rotation={[0, 0, 0]}
        lightAngle={0.6}
        castShadow={false}
      />
      
      <Light
          position={[0, 4.2, 6]}
          scale={1}
          rotation={[0, Math.PI / 2, 0]}
        />
    </>
  );
};

export default SpotlightGroup;
