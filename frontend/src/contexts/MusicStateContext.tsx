import React, { createContext, useContext, useState } from "react";

interface MusicStateContextType {
  isMusicPlaying: boolean;
  setIsMusicPlaying: (playing: boolean) => void;
}

const MusicStateContext = createContext<MusicStateContextType>({
  isMusicPlaying: false,
  setIsMusicPlaying: () => {},
});

export const MusicStateProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);

  return (
    <MusicStateContext.Provider value={{ isMusicPlaying, setIsMusicPlaying }}>
      {children}
    </MusicStateContext.Provider>
  );
};

export const useMusicState = () => useContext(MusicStateContext);
