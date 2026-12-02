import React, { useRef } from "react";
import * as THREE from "three";
import Frame from "./museum/Frame";
import Room from "./museum/Room";
import { calculateFramePositions } from "../utils/framePositioning";
import { defaultRoomDimensions } from "../config/roomConfig";
import { ImageMetadata } from "../types/museum";
import { BakeShadows, Sparkles } from "@react-three/drei";
import { ZoomProvider } from "../contexts/ZoomContext";
import { CameraManager } from "./museum/CameraManager";
import SpotlightGroup from "./museum/SpotlightGroup";
import { useTour } from "../contexts/TourContext";
import { useRoomMood } from "../contexts/RoomMoodContext";

interface MuseumProps {
  images: ImageMetadata[];
}

const Museum: React.FC<MuseumProps> = ({ images }) => {
  const { currentFrameIndex, setCurrentFrameIndex, startTour, quitTour } =
    useTour();
  const { mood } = useRoomMood();
  const frameRefs = useRef<(THREE.Mesh | null)[]>([]);

  React.useEffect(() => {
    frameRefs.current = frameRefs.current.slice(0, images.length);
    while (frameRefs.current.length < images.length) {
      frameRefs.current.push(null);
    }
  }, [images.length]);

  const { framePositions, frameRotations } = calculateFramePositions(
    defaultRoomDimensions,
    images.length
  );

  return (
    <ZoomProvider>
      <CameraManager
        onFrameChange={setCurrentFrameIndex}
        currentFrameIndex={currentFrameIndex}
        frameRefs={frameRefs as React.MutableRefObject<THREE.Mesh[]>}
        imagesCount={images.length}
      />
      <BakeShadows />

      <group>
        <Room
          width={defaultRoomDimensions.width}
          length={defaultRoomDimensions.length}
          height={defaultRoomDimensions.height}
          wallTiltAngle={defaultRoomDimensions.wallTiltAngle}
        />

        {images.map((image, index) => {
          if (index < framePositions.length) {
            return (
              <React.Fragment key={index}>
                <Frame
                  position={framePositions[index]}
                  rotation={frameRotations[index]}
                  image={image}
                  index={index}
                  ref={(el) => {
                    frameRefs.current[index] = el;
                  }}
                  onFrameClick={(idx) => {
                    if (setCurrentFrameIndex) {
                      if (idx === currentFrameIndex) {
                        quitTour();
                        setCurrentFrameIndex(-1);
                      } else {
                        startTour();
                        setCurrentFrameIndex(idx);
                      }
                    }
                  }}
                />
              </React.Fragment>
            );
          }
          return null;
        })}

        <ambientLight color={mood.ambientColor} intensity={mood.ambientIntensity} />
        <directionalLight intensity={2.5} position={[0, -100, 5]} />

        {/* Hạt bụi sáng lơ lửng tạo chiều sâu không khí */}
        <Sparkles
          count={55}
          scale={[6.2, 3.1, 13.5]}
          position={[0, 2.1, 7.2]}
          size={1.6}
          speed={0.2}
          opacity={0.42}
          color={mood.sparkleColor}
          noise={0.45}
        />

        <SpotlightGroup roomHeight={defaultRoomDimensions.height} />


       
        
        
        
      </group>
    </ZoomProvider>
  );
};

export default Museum;
