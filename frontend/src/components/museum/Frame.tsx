import React, { useState, useRef, useContext, forwardRef, useEffect } from "react";
import { useTexture, Text, useCursor, useFont } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ImageMetadata } from "../../types/museum";
import { ZoomContext } from "../../contexts/ZoomContext";

const LIKES_STORAGE_KEY = "museum_frame_likes_v1";

interface FrameLikesMap {
  [key: string]: { liked: boolean; count: number };
}

function readStoredLike(key: string): { liked: boolean; count: number } {
  try {
    const raw = localStorage.getItem(LIKES_STORAGE_KEY);
    if (!raw) return { liked: false, count: 0 };
    const parsed = JSON.parse(raw) as FrameLikesMap;
    return parsed[key] || { liked: false, count: 0 };
  } catch {
    return { liked: false, count: 0 };
  }
}

function writeStoredLike(key: string, value: { liked: boolean; count: number }) {
  try {
    const raw = localStorage.getItem(LIKES_STORAGE_KEY);
    const parsed: FrameLikesMap = raw ? JSON.parse(raw) : {};
    parsed[key] = value;
    localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // Ignore storage quota errors
  }
}

interface FrameProps {
  position: [number, number, number];
  rotation: [number, number, number];
  image: ImageMetadata;
  index: number;
  onFrameClick?: (index: number) => void;
}

useFont.preload("/fonts/Inter_28pt-SemiBold.ttf");

const Frame = forwardRef<THREE.Mesh, FrameProps>(
  ({ position, rotation, image, index, onFrameClick }, ref) => {
    const [hovered, setHovered] = useState(false);
    const [linkHovered, setLinkHovered] = useState(false);
    const [heartHovered, setHeartHovered] = useState(false);

    const likeKey = image.url || `frame-${index}`;
    const [likeState, setLikeState] = useState<{ liked: boolean; count: number }>(() =>
      readStoredLike(likeKey)
    );

    const [error, setError] = useState(false);
    const internalRef = useRef<THREE.Mesh>(null);
    const frameMatRef = useRef<THREE.MeshStandardMaterial>(null);

    const { zoomedFrameId } = useContext(ZoomContext);
    const isZoomed = zoomedFrameId === index;

    useCursor(hovered || heartHovered || linkHovered);

    useEffect(() => {
      setLikeState(readStoredLike(likeKey));
    }, [likeKey]);

    useFrame((_, delta) => {
      if (internalRef.current) {
        const targetZ = hovered && !isZoomed ? 0.045 : 0;
        internalRef.current.position.z = THREE.MathUtils.lerp(
          internalRef.current.position.z,
          targetZ,
          Math.min(1, delta * 10)
        );
      }
      if (frameMatRef.current) {
        const targetEmissive = hovered && !isZoomed ? 0.14 : 0;
        frameMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
          frameMatRef.current.emissiveIntensity,
          targetEmissive,
          Math.min(1, delta * 10)
        );
      }
    });

    const texture = useTexture(image.url);

    React.useEffect(() => {
      const handleError = () => {
        console.warn(`Failed to load image ${index + 1}`);
        setError(true);
      };

      if (texture && texture.source) {
        texture.source.data.addEventListener("error", handleError);
        return () => {
          texture.source.data.removeEventListener("error", handleError);
        };
      }
    }, [texture, index]);

    if (texture) {
      texture.minFilter = THREE.LinearFilter;
    }

    const aspectRatio =
      texture && texture.image ? texture.image.width / texture.image.height : 1;
    const width = 1.5;
    const height = width / aspectRatio;

    React.useEffect(() => {
      if (!internalRef.current) return;

      if (typeof ref === "function") {
        ref(internalRef.current);
      } else if (ref) {
        (ref as React.MutableRefObject<THREE.Mesh>).current =
          internalRef.current;
      }
    }, [ref]);

    const handleClick = () => {
      if (onFrameClick) {
        onFrameClick(index);
      }
    };

    const handleToggleLike = (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      setLikeState((prev) => {
        const next = prev.liked
          ? { liked: false, count: Math.max(0, prev.count - 1) }
          : { liked: true, count: prev.count + 1 };
        writeStoredLike(likeKey, next);
        return next;
      });
    };

    const labelText = [image.title, image.description]
      .filter((s) => s && s.trim().length > 0)
      .join("\n");

    return (
      <group position={position} rotation={rotation}>
        <mesh
          ref={internalRef}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
          onClick={handleClick}
          castShadow
          receiveShadow
        >
          {/* Khung ngoài satin tối */}
          <boxGeometry args={[width + 0.26, height + 0.26, 0.09]} />
          <meshStandardMaterial
            ref={frameMatRef}
            color="#151820"
            emissive="#c7a96b"
            emissiveIntensity={0}
            roughness={0.42}
            metalness={0.25}
          />

          {/* Lớp bo viền trắng (Matboard / Passe-partout) */}
          <mesh position={[0, 0, 0.046]} receiveShadow>
            <planeGeometry args={[width + 0.15, height + 0.15]} />
            <meshStandardMaterial
              color="#eceae4"
              roughness={0.88}
              metalness={0.02}
            />
          </mesh>

          {/* Viền mảnh tạo chiều sâu quanh tranh */}
          <mesh position={[0, 0, 0.048]}>
            <planeGeometry args={[width + 0.024, height + 0.024]} />
            <meshStandardMaterial
              color="#1b1f28"
              roughness={0.6}
              metalness={0.15}
            />
          </mesh>

          {/* Mặt tranh */}
          <mesh position={[0, 0, 0.051]}>
            <planeGeometry args={[width, height]} />
            {error ? (
              <meshBasicMaterial color="#444">
                <Text
                  position={[0, 0, 0.01]}
                  fontSize={0.1}
                  color="white"
                  anchorX="center"
                  anchorY="middle"
                  font="Times New Roman"
                >
                  Image not available
                </Text>
              </meshBasicMaterial>
            ) : (
              <meshStandardMaterial
                map={texture}
                emissiveMap={texture}
                emissive="#ffffff"
                emissiveIntensity={0.48}
                roughness={0.28}
                metalness={0.04}
                color="#e5e5e5"
                toneMapped={true}
              />
            )}
          </mesh>
        </mesh>

        {/* Bảng chú thích kiểu bảo tàng & nút thả tim */}
        <group position={[width / 2 + 0.24, height / 2 - 0.14, -0.085]}>
          {labelText && (
            <>
              <mesh position={[0.24, -0.06, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.52, 0.22, 0.02]} />
                <meshStandardMaterial
                  color="#121620"
                  roughness={0.5}
                  metalness={0.3}
                />
              </mesh>
              {/* Đường viền nhấn mảnh phía trên bảng tên */}
              <mesh position={[0.24, 0.045, 0.011]}>
                <planeGeometry args={[0.48, 0.006]} />
                <meshStandardMaterial
                  color="#c7a96b"
                  roughness={0.35}
                  metalness={0.65}
                />
              </mesh>
              <Text
                position={[0.02, -0.01, 0.013]}
                fontSize={0.048}
                color="#eceef2"
                anchorX="left"
                anchorY="top"
                maxWidth={0.44}
                textAlign="left"
                lineHeight={1.45}
                font="/fonts/Inter_28pt-SemiBold.ttf"
              >
                {labelText}
              </Text>
            </>
          )}

          {/* Nút thả tim tương tác trực tiếp cạnh tranh */}
          <group
            position={[0.14, labelText ? -0.25 : -0.06, 0]}
            onClick={handleToggleLike}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHeartHovered(true);
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              setHeartHovered(false);
            }}
          >
            <mesh>
              <boxGeometry args={[0.3, 0.11, 0.02]} />
              <meshStandardMaterial
                color={likeState.liked ? "#3b1724" : "#121620"}
                roughness={0.45}
                metalness={0.25}
              />
            </mesh>
            <Text
              position={[0, 0, 0.013]}
              fontSize={0.045}
              color={likeState.liked ? "#fb7185" : heartHovered ? "#fda4af" : "#cbd5e1"}
              anchorX="center"
              anchorY="middle"
              font="/fonts/Inter_28pt-SemiBold.ttf"
            >
              {likeState.count > 0 ? `<3 ${likeState.count}` : "<3"}
            </Text>
          </group>
        </group>

        {isZoomed && (
          <mesh
            position={[0, -height / 2 - 0.2, -0.04]}
            onClick={() => {
              window.open(image.link, "_blank", "noopener, noreferrer");
            }}
            onPointerOver={() => setLinkHovered(true)}
            onPointerOut={() => setLinkHovered(false)}
          >
            <group position={[0, 0, 0.06]}>
              {/* <Text
                fontSize={0.08}
                color={linkHovered ? "#fff" : "#aaa"}
                font="/fonts/Inter_28pt-SemiBold.ttf"
              >
                Open in instagram →
              </Text> */}
            </group>
            <boxGeometry args={[1, 0.2, 0.1]} />
            <meshBasicMaterial transparent opacity={0} />
          </mesh>
        )}
      </group>
    );
  }
);

export default Frame;
