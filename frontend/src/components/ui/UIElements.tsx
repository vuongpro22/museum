import React from "react";
import { Instagram, Palette } from "lucide-react";
import Controls from "./Controls";
import TourControls from "./TourControls";
import { useAnimation } from "../../contexts/AnimationContext";
import { useRoomMood, ROOM_MOODS, RoomMoodId } from "../../contexts/RoomMoodContext";
import LoadingScreen from "./LoadingScreen";
import TitleScreen from "./TitleOverlay";

interface LoadingScreenWrapperProps {
  assetsReady: boolean;
  onComplete: () => void;
}

const LoadingScreenWrapper: React.FC<LoadingScreenWrapperProps> = ({
  assetsReady,
  onComplete,
}) => {
  const setIsLoading = (isLoading: boolean) => {
    if (!isLoading) {
      onComplete();
    }
  };

  return (
    <LoadingScreen setIsLoading={setIsLoading} assetsReady={assetsReady} />
  );
};

const UIElements: React.FC = () => {
  const {
    currentScreen,
    assetsReady,
    handleLoadingComplete,
    handleTitleFading,
    handleTitleComplete,
  } = useAnimation();
  const { moodId, setMoodId } = useRoomMood();

  return (
    <>
      {/* Black screen when loading */}
      {currentScreen === "loading" && (
        <div className="fixed inset-0 bg-black z-20" />
      )}

      {/* Loading screen */}
      {currentScreen === "loading" && (
        <LoadingScreenWrapper
          assetsReady={assetsReady}
          onComplete={handleLoadingComplete}
        />
      )}

      {/* Title screen - with blurred scene in background */}
      {currentScreen === "title" && (
        <TitleScreen
          onFading={handleTitleFading}
          onComplete={handleTitleComplete}
        />
      )}

      {/* UI controls (visible only in scene mode) */}
      {currentScreen === "scene" && (
        <>
          <a
            className="absolute top-0 left-0 p-4 text-white flex items-center hover:scale-105 transition-all duration-300 z-40"
            href="https://www.instagram.com/b1nh.vuong/"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              animation: "fadeIn 1s ease-out forwards",
            }}
          >
            <Instagram className="mr-2" />
            <h1 className="text-xl font-bold">b1nh.vuong</h1>
          </a>

          {/* Bộ chuyển Mood ánh sáng căn phòng */}
          <div
            className="fixed top-4 right-20 flex items-center gap-1.5 bg-white/10 backdrop-blur-md px-2.5 py-1.5 rounded-full z-40 border border-white/10"
            style={{
              animation: "fadeIn 1s ease-out forwards",
            }}
          >
            <Palette size={15} className="text-white/80 mr-0.5 hidden sm:block" />
            {(Object.keys(ROOM_MOODS) as RoomMoodId[]).map((id) => {
              const preset = ROOM_MOODS[id];
              const active = moodId === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    setMoodId(id);
                  }}
                  title={`Mood: ${preset.label}`}
                  className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium transition-all ${
                    active
                      ? "bg-white/25 text-white shadow-sm"
                      : "text-white/70 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-white/40"
                    style={{ backgroundColor: preset.swatch }}
                  />
                  <span className="hidden md:inline">{preset.label}</span>
                </button>
              );
            })}
          </div>

          <Controls
            style={{
              animation: "fadeIn 1s ease-out forwards",
            }}
          />

          <TourControls
            style={{
              animation: "fadeIn 1s ease-out forwards",
            }}
          />
        </>
      )}
    </>
  );
};

export default UIElements;
