import React, { useMemo } from "react";
import Floor from "./Floor";
import ChairStage from "./ChairStage";
import ExhibitionStand from "./ExhibitionStand";
import { MetalBench } from "./Bench";
import { createPlasterTextures } from "../../utils/proceduralTextures";
import { useRoomMood } from "../../contexts/RoomMoodContext";

interface RoomProps {
  width: number;
  length: number;
  height: number;
  wallTiltAngle: number;
}

const WallTrims: React.FC<{
  wallLength: number;
  wallHeight: number;
  trimColor: string;
  seamColor: string;
  panelCount?: number;
}> = ({ wallLength, wallHeight, trimColor, seamColor, panelCount = 4 }) => {
  const seamOffsets = useMemo(() => {
    const offsets: number[] = [];
    for (let i = 1; i < panelCount; i++) {
      offsets.push(-wallLength / 2 + (wallLength / panelCount) * i);
    }
    return offsets;
  }, [wallLength, panelCount]);

  return (
    <group>
      {/* Len chân tường (Baseboard) */}
      <mesh position={[0, -wallHeight / 2 + 0.06, 0.015]} receiveShadow>
        <boxGeometry args={[wallLength, 0.12, 0.03]} />
        <meshStandardMaterial color={trimColor} metalness={0.25} roughness={0.5} />
      </mesh>

      {/* Đường chỉ mảnh trên len chân tường */}
      <mesh position={[0, -wallHeight / 2 + 0.125, 0.01]}>
        <boxGeometry args={[wallLength, 0.012, 0.02]} />
        <meshStandardMaterial color="#0b0e14" metalness={0.4} roughness={0.4} />
      </mesh>

      {/* Phào trần (Crown / shadow-gap molding) */}
      <mesh position={[0, wallHeight / 2 - 0.035, 0.014]} receiveShadow>
        <boxGeometry args={[wallLength, 0.07, 0.028]} />
        <meshStandardMaterial color={trimColor} metalness={0.25} roughness={0.55} />
      </mesh>

      {/* Đường rãnh phân mảng tường tinh tế */}
      {seamOffsets.map((xPos, idx) => (
        <mesh
          key={idx}
          position={[xPos, 0, 0.004]}
          receiveShadow
        >
          <boxGeometry args={[0.014, wallHeight - 0.19, 0.008]} />
          <meshStandardMaterial
            color={seamColor}
            metalness={0.1}
            roughness={0.85}
          />
        </mesh>
      ))}
    </group>
  );
};

const Room: React.FC<RoomProps> = ({
  width,
  length,
  height,
  wallTiltAngle = 0.15,
}) => {
  const { mood } = useRoomMood();
  const { wallColor, ceilingColor, trimColor, seamColor } = mood;
  const frontWidth = width - 1 * (length * Math.sin(wallTiltAngle));
  const frontTrimWidth = width - length * Math.tan(wallTiltAngle);
  const ceilingWidth = width + 1 * (length * Math.tan(wallTiltAngle));
  const sideWallLength = length / Math.cos(wallTiltAngle);

  const sideTextures = useMemo(() => createPlasterTextures(8, 2), []);
  const frontTextures = useMemo(() => createPlasterTextures(3, 2), []);
  const ceilingTextures = useMemo(() => createPlasterTextures(5, 8), []);

  return (
    <group>
      {/* Floor */}
      <Floor
        width={ceilingWidth}
        length={length}
        position={[0, 0, length / 2]}
      />

      {/* Ceiling */}
      <mesh
        position={[0, height, length / 2]}
        rotation={[Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[ceilingWidth, length]} />
        <meshStandardMaterial
          color={ceilingColor}
          metalness={0}
          roughness={0.92}
          bumpMap={ceilingTextures.bumpMap}
          bumpScale={0.012}
          roughnessMap={ceilingTextures.roughnessMap}
        />
      </mesh>

      {/* Left Wall */}
      <group
        position={[-width / 2, height / 2, length / 2]}
        rotation={[0, Math.PI / 2 - wallTiltAngle, 0]}
      >
        <mesh receiveShadow>
          <planeGeometry args={[sideWallLength, height]} />
          <meshStandardMaterial
            color={wallColor}
            metalness={0}
            roughness={0.9}
            bumpMap={sideTextures.bumpMap}
            bumpScale={0.015}
            roughnessMap={sideTextures.roughnessMap}
          />
        </mesh>
        <WallTrims
          wallLength={sideWallLength}
          wallHeight={height}
          trimColor={trimColor}
          seamColor={seamColor}
          panelCount={5}
        />
      </group>

      {/* Tâm điểm trung tâm: Ghế nhựa đỏ đặt trực tiếp trên sàn & đèn rọi riêng */}
      <ChairStage position={[0, 0, 9]} roomHeight={height} />

      {/* Bảng giới thiệu triển lãm & ghế băng khu vực lối vào */}
      <ExhibitionStand position={[-3.3, 0, 11.4]} rotationY={Math.PI / 6} />
      <MetalBench position={[3.6, 0, 11.4]} rotation={[0, wallTiltAngle, 0]} />

      {/* Right Wall */}
      <group
        position={[width / 2, height / 2, length / 2]}
        rotation={[0, -Math.PI / 2 + wallTiltAngle, 0]}
      >
        <mesh receiveShadow>
          <planeGeometry args={[sideWallLength, height]} />
          <meshStandardMaterial
            color={wallColor}
            metalness={0}
            roughness={0.9}
            bumpMap={sideTextures.bumpMap}
            bumpScale={0.015}
            roughnessMap={sideTextures.roughnessMap}
          />
        </mesh>
        <WallTrims
          wallLength={sideWallLength}
          wallHeight={height}
          trimColor={trimColor}
          seamColor={seamColor}
          panelCount={5}
        />
      </group>

      {/* Front Wall */}
      <group position={[0, height / 2, 0]}>
        <mesh receiveShadow>
          <planeGeometry args={[frontWidth, height]} />
          <meshStandardMaterial
            color={wallColor}
            metalness={0}
            roughness={0.82}
            bumpMap={frontTextures.bumpMap}
            bumpScale={0.015}
            roughnessMap={frontTextures.roughnessMap}
          />
        </mesh>
        <WallTrims
          wallLength={frontTrimWidth}
          wallHeight={height}
          trimColor={trimColor}
          seamColor={seamColor}
          panelCount={3}
        />
      </group>
    </group>
  );
};

export default Room;
