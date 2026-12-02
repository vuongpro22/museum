import React from "react";

interface GalleryPlantProps {
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
}

const LEAF_CONFIGS: Array<{
  pos: [number, number, number];
  rot: [number, number, number];
  scale: [number, number, number];
  color: string;
}> = [
  { pos: [0.14, 0.88, 0.08], rot: [0.45, 0.3, -0.4], scale: [0.22, 0.03, 0.34], color: "#27543c" },
  { pos: [-0.16, 0.94, 0.05], rot: [0.4, -0.4, 0.45], scale: [0.21, 0.03, 0.32], color: "#2f6447" },
  { pos: [0.04, 1.05, -0.15], rot: [-0.5, 0.2, 0.1], scale: [0.2, 0.03, 0.31], color: "#224a34" },
  { pos: [-0.08, 1.15, 0.14], rot: [0.55, -0.15, 0.2], scale: [0.19, 0.03, 0.29], color: "#326b4c" },
  { pos: [0.17, 1.22, -0.06], rot: [-0.25, 0.8, -0.5], scale: [0.18, 0.03, 0.28], color: "#2a5a40" },
  { pos: [-0.15, 1.3, -0.12], rot: [-0.45, -0.6, 0.35], scale: [0.17, 0.03, 0.26], color: "#367352" },
  { pos: [0.02, 1.42, 0.05], rot: [0.3, 0.1, -0.15], scale: [0.15, 0.028, 0.23], color: "#3c7e5a" },
];

const GalleryPlant: React.FC<GalleryPlantProps> = ({
  position,
  rotationY = 0,
  scale = 1,
}) => {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Đĩa lót chậu */}
      <mesh position={[0, 0.015, 0]} receiveShadow>
        <cylinderGeometry args={[0.25, 0.23, 0.03, 24]} />
        <meshStandardMaterial color="#141821" roughness={0.55} metalness={0.2} />
      </mesh>

      {/* Chậu gốm tối giản */}
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.18, 0.44, 24]} />
        <meshStandardMaterial color="#252b36" roughness={0.75} metalness={0.08} />
      </mesh>

      {/* Viền miệng chậu */}
      <mesh position={[0, 0.46, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.235, 0.014, 10, 32]} />
        <meshStandardMaterial color="#1b2029" roughness={0.65} metalness={0.15} />
      </mesh>

      {/* Lớp đất mặt */}
      <mesh position={[0, 0.43, 0]}>
        <cylinderGeometry args={[0.215, 0.215, 0.02, 20]} />
        <meshStandardMaterial color="#2a2119" roughness={0.95} />
      </mesh>

      {/* Thân cây chính & nhánh */}
      <mesh position={[0, 0.88, 0]} rotation={[0.04, 0, -0.03]} castShadow>
        <cylinderGeometry args={[0.018, 0.032, 0.92, 10]} />
        <meshStandardMaterial color="#4b3a2b" roughness={0.85} />
      </mesh>
      <mesh position={[0.07, 0.95, 0.03]} rotation={[0.2, 0, -0.38]} castShadow>
        <cylinderGeometry args={[0.01, 0.018, 0.42, 8]} />
        <meshStandardMaterial color="#4b3a2b" roughness={0.85} />
      </mesh>
      <mesh position={[-0.07, 1.05, -0.02]} rotation={[-0.15, 0, 0.34]} castShadow>
        <cylinderGeometry args={[0.009, 0.016, 0.44, 8]} />
        <meshStandardMaterial color="#4b3a2b" roughness={0.85} />
      </mesh>

      {/* Tán lá xanh bản rộng */}
      {LEAF_CONFIGS.map((leaf, idx) => (
        <mesh
          key={idx}
          position={leaf.pos}
          rotation={leaf.rot}
          scale={leaf.scale}
          castShadow
          receiveShadow
        >
          <sphereGeometry args={[1, 14, 10]} />
          <meshStandardMaterial
            color={leaf.color}
            roughness={0.55}
            metalness={0.04}
          />
        </mesh>
      ))}
    </group>
  );
};

export default GalleryPlant;
