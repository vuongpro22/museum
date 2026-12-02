import React, { createContext, useContext, useState } from "react";

export type RoomMoodId = "midnight" | "warm" | "noir";

export interface RoomMood {
  id: RoomMoodId;
  label: string;
  swatch: string;
  wallColor: string;
  ceilingColor: string;
  trimColor: string;
  seamColor: string;
  floorColor: string;
  ambientColor: string;
  ambientIntensity: number;
  spotColor: string;
  spotIntensity: number;
  beamColor: string;
  sparkleColor: string;
}

export const ROOM_MOODS: Record<RoomMoodId, RoomMood> = {
  midnight: {
    id: "midnight",
    label: "Midnight",
    swatch: "#384a66",
    wallColor: "#384a66",
    ceilingColor: "#32435d",
    trimColor: "#141a24",
    seamColor: "#1b2433",
    floorColor: "#111722",
    ambientColor: "#dbeafe",
    ambientIntensity: 0.35,
    spotColor: "#fff4dc",
    spotIntensity: 80,
    beamColor: "#fff1cf",
    sparkleColor: "#ffe9b8",
  },
  warm: {
    id: "warm",
    label: "Warm",
    swatch: "#8c7a6b",
    wallColor: "#8c7a6b",
    ceilingColor: "#78685a",
    trimColor: "#261d17",
    seamColor: "#5c4d42",
    floorColor: "#1f1915",
    ambientColor: "#ffedd5",
    ambientIntensity: 0.42,
    spotColor: "#ffe3b3",
    spotIntensity: 85,
    beamColor: "#ffdca0",
    sparkleColor: "#ffdca0",
  },
  noir: {
    id: "noir",
    label: "Noir",
    swatch: "#1e2229",
    wallColor: "#1e2229",
    ceilingColor: "#171a20",
    trimColor: "#0b0d11",
    seamColor: "#111419",
    floorColor: "#0d0f14",
    ambientColor: "#e2e8f0",
    ambientIntensity: 0.25,
    spotColor: "#f3f7ff",
    spotIntensity: 95,
    beamColor: "#dce8ff",
    sparkleColor: "#cfe0ff",
  },
};

interface RoomMoodContextType {
  moodId: RoomMoodId;
  mood: RoomMood;
  setMoodId: (id: RoomMoodId) => void;
  cycleMood: () => void;
}

const RoomMoodContext = createContext<RoomMoodContextType>({
  moodId: "midnight",
  mood: ROOM_MOODS.midnight,
  setMoodId: () => {},
  cycleMood: () => {},
});

const MOOD_ORDER: RoomMoodId[] = ["midnight", "warm", "noir"];

export const RoomMoodProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [moodId, setMoodId] = useState<RoomMoodId>("midnight");

  const cycleMood = () => {
    setMoodId((prev) => {
      const idx = MOOD_ORDER.indexOf(prev);
      return MOOD_ORDER[(idx + 1) % MOOD_ORDER.length];
    });
  };

  return (
    <RoomMoodContext.Provider
      value={{
        moodId,
        mood: ROOM_MOODS[moodId],
        setMoodId,
        cycleMood,
      }}
    >
      {children}
    </RoomMoodContext.Provider>
  );
};

export const useRoomMood = () => useContext(RoomMoodContext);
