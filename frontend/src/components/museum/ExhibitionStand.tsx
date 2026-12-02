import React from "react";
import { Text } from "@react-three/drei";

interface ExhibitionStandProps {
  position: [number, number, number];
  rotationY?: number;
  title?: string;
  subtitle?: string;
}

const ExhibitionStand: React.FC<ExhibitionStandProps> = ({
  position,
  rotationY = 0,
  title = "b1nh.vuong",
  subtitle = "PERSONAL ARCHIVE & 3D GALLERY\nClick any frame to inspect",
}) => {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Đế trụ */}
      <mesh position={[0, 0.02, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.42, 0.04, 0.34]} />
        <meshStandardMaterial color="#11151d" roughness={0.5} metalness={0.35} />
      </mesh>

      {/* Thân trụ đứng */}
      <mesh position={[0, 0.54, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.08, 1.02, 0.08]} />
        <meshStandardMaterial color="#181d27" roughness={0.45} metalness={0.4} />
      </mesh>

      {/* Mặt bảng nghiêng đọc lời giới thiệu */}
      <group position={[0, 1.06, 0.03]} rotation={[-0.45, 0, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.64, 0.42, 0.025]} />
          <meshStandardMaterial color="#131722" roughness={0.48} metalness={0.3} />
        </mesh>

        {/* Thanh nhấn đồng */}
        <mesh position={[0, 0.16, 0.014]}>
          <planeGeometry args={[0.56, 0.008]} />
          <meshStandardMaterial color="#c7a96b" roughness={0.35} metalness={0.7} />
        </mesh>

        <Text
          position={[0, 0.075, 0.016]}
          fontSize={0.055}
          color="#f3f4f6"
          anchorX="center"
          anchorY="middle"
          font="/fonts/Inter_28pt-SemiBold.ttf"
        >
          {title}
        </Text>

        <Text
          position={[0, -0.045, 0.016]}
          fontSize={0.028}
          color="#b4bcc8"
          anchorX="center"
          anchorY="middle"
          textAlign="center"
          maxWidth={0.54}
          lineHeight={1.5}
          font="/fonts/Inter_28pt-SemiBold.ttf"
        >
          {subtitle}
        </Text>
      </group>
    </group>
  );
};

export default ExhibitionStand;
