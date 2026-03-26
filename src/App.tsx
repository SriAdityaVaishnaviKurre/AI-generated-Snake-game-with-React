/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Trophy, Music, Gamepad2, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Constants ---
const GRID_SIZE = 20;
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 100;

const TRACKS = [
  {
    id: 1,
    title: "Neon Pulse",
    artist: "AI Synth",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover: "https://picsum.photos/seed/neon1/400/400"
  },
  {
    id: 2,
    title: "Cyber Drift",
    artist: "Digital Ghost",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    cover: "https://picsum.photos/seed/neon2/400/400"
  },
  {
    id: 3,
    title: "Synth Wave",
    artist: "Retro Future",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    cover: "https://picsum.photos/seed/neon3/400/400"
  }
];

export default function App() {
  // --- Game State ---
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  // --- Music State ---
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  // --- Music Logic ---
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  
  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  // --- Game Logic ---
  const generateFood = useCallback(() => {
    const newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    setFood(newFood);
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setIsGameOver(false);
    setIsPaused(false);
    generateFood();
  };

  const moveSnake = useCallback(() => {
    if (isPaused || isGameOver) return;

    setSnake((prevSnake) => {
      const head = prevSnake[0];
      const newHead = {
        x: (head.x + direction.x + GRID_SIZE) % GRID_SIZE,
        y: (head.y + direction.y + GRID_SIZE) % GRID_SIZE,
      };

      // Check collision with self
      if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
        setIsGameOver(true);
        setIsPaused(true);
        if (score > highScore) setHighScore(score);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check collision with food
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore((s) => s + 10);
        generateFood();
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, isPaused, isGameOver, score, highScore, generateFood]);

  useEffect(() => {
    gameLoopRef.current = setInterval(moveSnake, GAME_SPEED);
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [moveSnake]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          if (direction.y === 0) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
          if (direction.y === 0) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
          if (direction.x === 0) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
          if (direction.x === 0) setDirection({ x: 1, y: 0 });
          break;
        case ' ':
          setIsPaused((p) => !p);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#00ffff] font-mono selection:bg-[#ff00ff]/30 overflow-hidden flex flex-col md:flex-row relative">
      {/* CRT & Noise Overlays */}
      <div className="noise-overlay" />
      <div className="scanline" />
      <div className="crt-overlay" />

      {/* Sidebar / Audio Terminal */}
      <aside className="w-full md:w-80 border-b md:border-b-0 md:border-r border-[#00ffff]/20 p-6 flex flex-col gap-6 relative z-10 bg-black/80">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 border-2 border-[#00ffff] flex items-center justify-center shadow-[4px_4px_0_#ff00ff]">
            <Music className="text-[#00ffff] w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xs font-pixel leading-tight glitch-text" data-text="AUDIO_CORE">AUDIO_CORE</h1>
            <p className="text-[8px] text-[#ff00ff] mt-1 font-pixel">V_2.0.4_STABLE</p>
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-center gap-6">
          <motion.div 
            key={currentTrack.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="relative aspect-square border-2 border-[#ff00ff] overflow-hidden group shadow-[4px_4px_0_#00ffff]"
          >
            <img 
              src={currentTrack.cover} 
              alt={currentTrack.title}
              className="w-full h-full object-cover grayscale contrast-150 brightness-75 group-hover:grayscale-0 transition-all duration-500"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-[#ff00ff]/10 mix-blend-overlay" />
            <div className="absolute bottom-0 left-0 right-0 bg-black/90 p-4 border-t-2 border-[#ff00ff]">
              <p className="text-[8px] font-pixel text-[#00ffff] mb-1">STREAMING_DATA...</p>
              <h2 className="text-xs font-pixel text-white truncate">{currentTrack.title}</h2>
              <p className="text-[#ff00ff] text-[8px] mt-1 font-pixel">{currentTrack.artist}</p>
            </div>
          </motion.div>

          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between px-4">
              <button onClick={prevTrack} className="text-[#00ffff] hover:text-[#ff00ff] transition-colors">
                <SkipBack size={20} />
              </button>
              <button 
                onClick={togglePlay}
                className="w-12 h-12 border-2 border-[#00ffff] text-[#00ffff] flex items-center justify-center hover:bg-[#00ffff] hover:text-black transition-all shadow-[4px_4px_0_#ff00ff] active:translate-x-1 active:translate-y-1 active:shadow-none"
              >
                {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
              </button>
              <button onClick={nextTrack} className="text-[#00ffff] hover:text-[#ff00ff] transition-colors">
                <SkipForward size={20} />
              </button>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[8px] font-pixel text-[#ff00ff]">
                <span>00:00</span>
                <span>03:45</span>
              </div>
              <div className="h-2 bg-[#00ffff]/10 border border-[#00ffff]/30 relative overflow-hidden">
                <motion.div 
                  className="h-full bg-[#ff00ff]"
                  animate={{ width: isPlaying ? '100%' : '30%' }}
                  transition={{ duration: 225, ease: "linear" }}
                />
                <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent,transparent_2px,rgba(0,0,0,0.5)_2px,rgba(0,0,0,0.5)_4px)]" />
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 border-2 border-[#00ffff]/20 bg-black/50">
          <p className="text-[8px] font-pixel text-[#00ffff]/60 mb-2">SYSTEM_LOG:</p>
          <div className="text-[7px] font-pixel text-[#ff00ff]/60 leading-relaxed">
            {">"} BUFFER_READY<br/>
            {">"} FREQ_SYNC_OK<br/>
            {">"} ENCRYPT_ENABLED
          </div>
        </div>
      </aside>

      {/* Main Game / Neural Interface */}
      <main className="flex-1 relative flex flex-col items-center justify-center p-6 z-10">
        {/* Game Header */}
        <div className="w-full max-w-[500px] flex justify-between items-end mb-6">
          <div>
            <div className="flex items-center gap-2 text-[#ff00ff] mb-2">
              <Gamepad2 size={14} />
              <span className="text-[8px] font-pixel">NEURAL_LINK</span>
            </div>
            <h2 className="text-xl font-pixel text-[#00ffff] glitch-text" data-text="SNAKE_PROCESS">SNAKE_PROCESS</h2>
          </div>
          <div className="text-right">
            <div className="flex items-center justify-end gap-2 text-[#00ffff] mb-2">
              <Trophy size={14} />
              <span className="text-[8px] font-pixel">MAX_DATA</span>
            </div>
            <div className="relative inline-block">
              <p 
                className="text-2xl font-pixel text-[#ff00ff] glitch-text" 
                data-text={highScore.toString().padStart(4, '0')}
              >
                {highScore.toString().padStart(4, '0')}
              </p>
            </div>
          </div>
        </div>

        {/* Game Board Container */}
        <div className="relative">
          <div className="absolute -inset-2 border-2 border-[#00ffff]/30 animate-pulse" />
          <div className="absolute -inset-4 border border-[#ff00ff]/20" />
          
          <div 
            className="relative bg-black border-4 border-[#00ffff] shadow-[8px_8px_0_#ff00ff] overflow-hidden"
            style={{
              width: 'min(85vw, 480px)',
              height: 'min(85vw, 480px)',
              display: 'grid',
              gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
              gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`,
            }}
          >
            {/* Grid Lines */}
            <div className="absolute inset-0 opacity-10 pointer-events-none bg-[linear-gradient(rgba(0,255,255,0.2)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,255,0.2)_1px,transparent_1px)] bg-[size:24px_24px]" />

            {/* Snake Body & Trail */}
            {snake.map((segment, i) => {
              const isHead = i === 0;
              const opacity = Math.max(0.3, 1 - (i / snake.length) * 0.7);
              
              return (
                <div
                  key={`${segment.x}-${segment.y}-${i}`}
                  className={`
                    ${isHead ? 'bg-[#00ffff] z-10' : 'bg-[#ff00ff]'}
                    m-[1px]
                  `}
                  style={{
                    gridColumnStart: segment.x + 1,
                    gridRowStart: segment.y + 1,
                    opacity: opacity,
                    boxShadow: isHead ? '0 0 10px #00ffff' : 'none',
                  }}
                />
              );
            })}

            {/* Food */}
            <motion.div
              animate={{ 
                opacity: [1, 0.5, 1],
                scale: [1, 1.1, 1]
              }}
              transition={{ repeat: Infinity, duration: 0.5 }}
              className="bg-[#ff00ff] m-[2px] shadow-[0_0_15px_#ff00ff]"
              style={{
                gridColumnStart: food.x + 1,
                gridRowStart: food.y + 1,
              }}
            />

            {/* Overlay */}
            <AnimatePresence>
              {(isPaused || isGameOver) && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center p-8 text-center z-20"
                >
                  {isGameOver ? (
                    <>
                      <h3 className="text-xl font-pixel text-[#ff00ff] mb-4 glitch-text" data-text="CRITICAL_FAILURE">CRITICAL_FAILURE</h3>
                      <p className="text-[#00ffff] mb-8 font-pixel text-[10px]">DATA_LOST: {score}</p>
                      <button 
                        onClick={resetGame}
                        className="pixel-btn"
                      >
                        REBOOT_SYSTEM
                      </button>
                    </>
                  ) : (
                    <>
                      <h3 className="text-xl font-pixel text-[#00ffff] mb-8 glitch-text" data-text="SYSTEM_IDLE">SYSTEM_IDLE</h3>
                      <button 
                        onClick={() => setIsPaused(false)}
                        className="pixel-btn mb-6"
                      >
                        RESUME_LINK
                      </button>
                      <p className="text-[#ff00ff] text-[8px] font-pixel animate-pulse">WAITING_FOR_INPUT...</p>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Score Display */}
        <div className="mt-8 flex flex-col items-center">
          <div className="text-[8px] font-pixel text-[#00ffff]/40 mb-3 tracking-widest">DATA_COLLECTED</div>
          <div className="text-5xl font-pixel text-[#00ffff] glitch-text" data-text={score.toString().padStart(4, '0')}>
            {score.toString().padStart(4, '0')}
          </div>
        </div>

        {/* Controls Hint */}
        <div className="mt-10 flex gap-6 text-[7px] font-pixel text-[#ff00ff]/40">
          <div className="flex items-center gap-2">
            <span className="px-2 py-1 border border-[#ff00ff]/20">DIR_KEYS</span>
            <span>NAVIGATE</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-1 border border-[#ff00ff]/20">SPACE_BAR</span>
            <span>INTERRUPT</span>
          </div>
        </div>
      </main>

      {/* Hidden Audio Element */}
      <audio 
        ref={audioRef}
        src={currentTrack.url}
        onEnded={nextTrack}
      />
    </div>
  );
}
