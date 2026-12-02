import React, { useState, useEffect, useRef } from "react";
import { Keyboard, Info, Volume2, VolumeX, Play, Pause, SkipForward, Music } from "lucide-react";
import { useDetectGPU } from "@react-three/drei";
import { useMusicState } from "../../contexts/MusicStateContext";

interface ControlsProps {
  style?: React.CSSProperties;
}

interface MusicTrackResponse {
  name?: string;
  url?: string;
}

const Controls: React.FC<ControlsProps> = ({ style }) => {
  const { isMobile } = useDetectGPU();
  const { setIsMusicPlaying } = useMusicState();
  const fallbackSongs: { name: string; path: string }[] = [
    {
      name: "Music 1",
      path: "https://res.cloudinary.com/di6soogtn/video/upload/t0c9o1fbm8s0rxwfnb3q.mp3"
    },
    {
      name: "Music 2",
      path: "https://res.cloudinary.com/di6soogtn/video/upload/okbarlrlavryftf4ovdq.mp3"
    }
  ];
  const [displaySettings, setDisplaySettings] = useState<
    "none" | "information" | "settings"
  >("none");
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [songs, setSongs] = useState<{ name: string; path: string }[]>([]);
  const [musicReady, setMusicReady] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showMusicControls, setShowMusicControls] = useState(false);
  const [showSongList, setShowSongList] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  useEffect(() => {
    const loadSongs = async () => {
      try {
        const response = await fetch("/api/music?sync=true");
        if (!response.ok) {
          setSongs(fallbackSongs);
          setCurrentSongIndex(0);
          setMusicReady(true);
          return;
        }

        const tracks: MusicTrackResponse[] = await response.json();
        if (!Array.isArray(tracks) || tracks.length === 0) {
          setSongs(fallbackSongs);
          setCurrentSongIndex(0);
          setMusicReady(true);
          return;
        }

        const mappedSongs = tracks
          .filter((track: MusicTrackResponse) => typeof track.url === "string" && track.url.length > 0)
          .map((track, index) => ({
            name: (typeof track.name === "string" && track.name.length > 0)
              ? track.name
              : `Music ${index + 1}`,
            path: track.url as string
          }));

        setSongs(mappedSongs.length > 0 ? mappedSongs : fallbackSongs);
        setCurrentSongIndex(0);
        setMusicReady(true);
      } catch (error) {
        console.error("Failed to load music tracks", error);
        setSongs(fallbackSongs);
        setCurrentSongIndex(0);
        setMusicReady(true);
      }
    };

    loadSongs();
  }, []);

  useEffect(() => {
    if (!musicReady || songs.length === 0) return;
    if (currentSongIndex < 0 || currentSongIndex >= songs.length) {
      setCurrentSongIndex(0);
      return;
    }
    const audio = new Audio(songs[currentSongIndex].path);
    audio.loop = false;
    audio.volume = isMuted ? 0 : 0.06;
    audioRef.current = audio;

    const updateTime = () => {
      if (audioRef.current) {
        setCurrentTime(audioRef.current.currentTime);
        setDuration(audioRef.current.duration);
      }
    };

    const handlePlayState = () => {
      setIsMusicPlaying(!audio.paused && !isMuted);
    };
    const handleEnded = () => {
      playNextSong();
    };

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateTime);
    audio.addEventListener('play', handlePlayState);
    audio.addEventListener('pause', handlePlayState);
    audio.addEventListener('ended', handleEnded);

    const playAudio = () => {
      if (audioRef.current) {
        audioRef.current.play().catch((error) => {
          setIsMusicPlaying(false);
          console.error(
            "Error playing audio waiting for user interaction",
            error
          );
        });
      }
    };

    playAudio();

    const handleUserInteraction = () => {
      playAudio();
      document.removeEventListener("click", handleUserInteraction);
      document.removeEventListener("keydown", handleUserInteraction);
    };

    document.addEventListener("click", handleUserInteraction);
    document.addEventListener("keydown", handleUserInteraction);

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeEventListener('timeupdate', updateTime);
        audioRef.current.removeEventListener('loadedmetadata', updateTime);
        audioRef.current.removeEventListener('play', handlePlayState);
        audioRef.current.removeEventListener('pause', handlePlayState);
        audioRef.current.removeEventListener('ended', handleEnded);
        audioRef.current = null;
      }
      setIsMusicPlaying(false);
      document.removeEventListener("click", handleUserInteraction);
      document.removeEventListener("keydown", handleUserInteraction);
    };
  }, [currentSongIndex, musicReady, songs.length, isMuted]);

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (audioRef.current) {
      const nextMuted = !isMuted;
      audioRef.current.volume = nextMuted ? 0 : 0.06;
      setIsMuted(nextMuted);
      setIsMusicPlaying(!audioRef.current.paused && !nextMuted);
    }
  };

  const playNextSong = () => {
    if (songs.length === 0) return;
    setCurrentSongIndex((prevIndex) => (prevIndex + 1) % songs.length);
    setIsPlaying(true);
  };

  return (
    <div style={style}>
      {/* Floating Music Button */}
      <button
        onClick={() => setShowMusicControls(!showMusicControls)}
        className={`fixed ${isMobile ? 'bottom-20 right-4' : 'bottom-4 right-4'} bg-white/10 backdrop-blur-md p-3 rounded-full hover:bg-white/20 transition-colors z-50`}
        aria-label="Music Controls"
      >
        <Music size={20} className="text-white" />
      </button>

      {/* Music Controls Panel */}
      {showMusicControls && (
        <div className={`fixed ${isMobile ? 'bottom-32 right-4' : 'bottom-16 right-4'} bg-black/80 backdrop-blur-md p-4 rounded-lg text-white z-50 opacity-60`}>
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="text-white text-sm">
                {songs.length > 0 ? songs[currentSongIndex]?.name : "Loading music..."}
              </span>
              <span className="text-white/70 text-xs">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>
            
            <input
              type="range"
              min="0"
              max={duration || 100}
              value={currentTime}
              onChange={handleSeek}
              disabled={songs.length === 0}
              className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, white ${(currentTime / (duration || 100)) * 100}%, rgba(255, 255, 255, 0.2) ${(currentTime / (duration || 100)) * 100}%)`
              }}
            />

            <div className="flex items-center gap-2">
              <button
                onClick={togglePlay}
                disabled={songs.length === 0}
                className="bg-white/10 backdrop-blur-md p-2 rounded-full hover:bg-white/20 transition-colors"
                aria-label={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? (
                  <Pause size={16} className="text-white" />
                ) : (
                  <Play size={16} className="text-white" />
                )}
              </button>

              <button
                onClick={playNextSong}
                disabled={songs.length === 0}
                className="bg-white/10 backdrop-blur-md p-2 rounded-full hover:bg-white/20 transition-colors"
                aria-label="Next song"
              >
                <SkipForward size={16} className="text-white" />
              </button>

              <button
                onClick={toggleMute}
                disabled={songs.length === 0}
                className="bg-white/10 backdrop-blur-md p-2 rounded-full hover:bg-white/20 transition-colors"
                aria-label={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? (
                  <VolumeX size={16} className="text-white" />
                ) : (
                  <Volume2 size={16} className="text-white" />
                )}
              </button>

              <button
                onClick={() => setShowSongList(!showSongList)}
                className="bg-white/10 backdrop-blur-md p-2 rounded-full hover:bg-white/20 transition-colors"
                aria-label="Show song list"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
                  <line x1="8" y1="6" x2="21" y2="6"></line>
                  <line x1="8" y1="12" x2="21" y2="12"></line>
                  <line x1="8" y1="18" x2="21" y2="18"></line>
                  <line x1="3" y1="6" x2="3.01" y2="6"></line>
                  <line x1="3" y1="12" x2="3.01" y2="12"></line>
                  <line x1="3" y1="18" x2="3.01" y2="18"></line>
                </svg>
              </button>
            </div>

            {/* Song List */}
            {showSongList && (
              <div className="max-h-40 overflow-y-auto mt-2 border-t border-white/20 pt-2">
                {songs.map((song, index) => (
                  <div key={index} className="flex items-center justify-between py-2 px-2 hover:bg-white/10 rounded">
                    <span className="text-white text-sm">{song.name}</span>
                    <button
                      onClick={() => {
                        setCurrentSongIndex(index);
                        setIsPlaying(true);
                      }}
                      disabled={songs.length === 0}
                      className="bg-white/10 backdrop-blur-md p-2 rounded-full hover:bg-white/20 transition-colors"
                      aria-label={`Play ${song.name}`}
                    >
                      <Play size={16} className="text-white" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Settings and Information Panels */}
      {displaySettings === "settings" && (
        <div className="absolute bottom-20 right-4 bg-black/80 backdrop-blur-md p-4 rounded-lg text-white w-96">
          <h3 className="text-lg font-semibold mb-2">Controls</h3>

          <h5 className="font-semibold">Starting the Tour</h5>
          <ul className="text-sm">
            <li>• Click "Start the Tour" to view the first artwork.</li>
            <li>
              • Use the left (←) and right (→) arrow keys or the on-screen
              buttons to navigate between artworks.
            </li>
          </ul>
          <h5 className="mt-3 font-semibold">Exploring Freely</h5>
          <ul className="text-sm">
            <li>• Click on any artwork to display it directly.</li>
            <li>
              • From there, navigate using the arrow keys or buttons as in the
              guided tour.
            </li>
          </ul>

          <h5 className="mt-3 font-semibold">Exiting the Tour</h5>
          <ul className="text-sm">
            <li>
              • Press Esc or click on the displayed artwork to return to the
              beginning.
            </li>
          </ul>

          <h5 className="mt-3 font-semibold">Audio</h5>
          <ul className="text-sm">
            <li>• Click the sound icon to mute/unmute the background music.</li>
          </ul>
        </div>
      )}

      {displaySettings === "information" && (
        <div className="absolute bottom-20 right-4 bg-black/80 backdrop-blur-md p-4 rounded-lg text-white w-96">
          <h3 className="text-lg font-semibold mb-2">Information</h3>

          <p>
            Welcome to my interactive 3D museum! This project was created to
            showcase my drawings in an immersive way using Three.js and React.
          </p>
          <br />
          <p>
            "Metal Bench" 3D model by{" "}
            <a
              href="https://sketchfab.com/JanStano"
              target="_blank"
              className="underline"
            >
              JanStano
            </a>
          </p>
          <br />
          <p>
            Developed by{" "}
            <a
              href="https://x.com/tymek_dev"
              target="_blank"
              className="underline"
            >
              @tymek_dev
            </a>
          </p>
        </div>
      )}
    </div>
  );
};

export default Controls;