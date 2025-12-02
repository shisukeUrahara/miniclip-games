
import React, { useState, useEffect, useCallback } from 'react';
import { Volume2, VolumeX, Pause, X } from 'lucide-react';
import GameCanvas from './components/GameCanvas';
import MainMenu from './components/MainMenu';
import GameOverlay from './components/GameOverlay';
import { GameState, GameSettings } from './types';
import { STORAGE_KEY_HIGHSCORE } from './constants';
import { audioManager } from './audioManager';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(0);
  const [settings, setSettings] = useState<GameSettings>({ soundEnabled: true });
  const [showHowTo, setShowHowTo] = useState<boolean>(false);
  const [gameKey, setGameKey] = useState<number>(0);

  // Load High Score
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY_HIGHSCORE);
    if (saved) {
      setHighScore(parseInt(saved, 10));
    }
    // Initialize audio system (muted by default until user interaction usually, but we set explicit state)
    audioManager.init();
    audioManager.setMute(!settings.soundEnabled);
  }, []);

  // Sync settings with audio manager
  useEffect(() => {
    audioManager.setMute(!settings.soundEnabled);
  }, [settings.soundEnabled]);

  const handleStart = () => {
    audioManager.init(); // Ensure init on user gesture
    audioManager.resume();
    audioManager.startMusic();
    setScore(0);
    setGameKey(prev => prev + 1);
    setGameState(GameState.PLAYING);
  };

  const handlePause = () => {
    if (gameState === GameState.PLAYING) {
      setGameState(GameState.PAUSED);
      audioManager.stopMusic();
    } else if (gameState === GameState.PAUSED) {
      setGameState(GameState.PLAYING);
      audioManager.startMusic();
    }
  };

  const handleGameOver = useCallback((finalScore: number) => {
    setGameState(GameState.GAME_OVER);
    audioManager.stopMusic();
    if (finalScore > highScore) {
      setHighScore(finalScore);
      localStorage.setItem(STORAGE_KEY_HIGHSCORE, finalScore.toString());
    }
  }, [highScore]);

  const handleRestart = () => {
    audioManager.resume();
    audioManager.startMusic();
    setScore(0);
    setGameKey(prev => prev + 1);
    setGameState(GameState.PLAYING);
  };

  const handleQuit = () => {
    audioManager.stopMusic();
    setGameState(GameState.MENU);
  };

  const toggleSound = () => {
    setSettings(prev => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  // Sound triggers
  const playCollectSound = useCallback(() => {
    audioManager.playCollect();
  }, []);

  const playCrashSound = useCallback(() => {
    audioManager.playCrash();
  }, []);

  return (
    <div className="w-full h-screen bg-slate-950 flex items-center justify-center overflow-hidden">
      {/* Game Container - Fixed Aspect Ratio or Full on Mobile */}
      <div 
        className="relative w-full h-full md:max-w-[600px] md:max-h-[800px] bg-slate-900 shadow-2xl overflow-hidden border-0 md:border-4 border-slate-800 md:rounded-xl"
        style={{ aspectRatio: '3/4' }}
      >
        
        {/* HUD Layer (Always visible when playing/paused) */}
        {gameState !== GameState.MENU && (
          <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-start z-10 pointer-events-none">
            <div className="pointer-events-auto">
               {/* Pause Button */}
               {gameState === GameState.PLAYING && (
                 <button 
                   onClick={handlePause}
                   className="p-2 bg-slate-800/80 rounded-lg text-white hover:bg-slate-700 transition-colors border border-slate-600"
                 >
                   <Pause className="w-6 h-6" />
                 </button>
               )}
            </div>
            
            <div className="flex flex-col items-end">
              <span className="text-4xl font-arcade text-white text-glow drop-shadow-md">{Math.floor(score)}</span>
              {score > highScore && (
                 <span className="text-xs text-yellow-400 font-bold uppercase animate-pulse">New High Score!</span>
              )}
            </div>
          </div>
        )}

        {/* Sound Toggle (Always accessible) */}
        <div className="absolute bottom-4 left-4 z-40">
           <button 
             onClick={toggleSound}
             className="p-3 bg-slate-800/50 rounded-full text-white hover:bg-slate-700/80 transition-colors backdrop-blur-sm"
           >
             {settings.soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
           </button>
        </div>

        {/* Main Canvas Layer */}
        <GameCanvas 
          key={gameKey}
          gameState={gameState} 
          onScoreUpdate={setScore} 
          onGameOver={handleGameOver}
          playCollectSound={playCollectSound}
          playCrashSound={playCrashSound}
        />

        {/* UI Overlays */}
        {gameState === GameState.MENU && (
          <MainMenu 
            onStart={handleStart} 
            onHowToPlay={() => setShowHowTo(true)} 
            highScore={highScore} 
          />
        )}

        {gameState === GameState.PAUSED && (
          <GameOverlay 
            type="PAUSED"
            onResume={handlePause}
            onRestart={handleRestart}
            onQuit={handleQuit}
          />
        )}

        {gameState === GameState.GAME_OVER && (
          <GameOverlay 
            type="GAME_OVER"
            score={Math.floor(score)}
            highScore={highScore}
            onRestart={handleRestart}
            onQuit={handleQuit}
          />
        )}

        {/* How To Play Modal */}
        {showHowTo && (
          <div className="absolute inset-0 bg-slate-900/95 z-50 flex items-center justify-center p-6 animate-fade-in text-white">
            <div className="max-w-md w-full">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-arcade text-cyan-400">How to Play</h2>
                <button onClick={() => setShowHowTo(false)} className="p-2 hover:bg-slate-800 rounded-full">
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="space-y-6 text-slate-300 font-sans">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-slate-800 flex items-center justify-center shrink-0 border border-slate-700">
                    <div className="w-6 h-8 bg-cyan-400 rounded-sm shadow-[0_0_10px_rgba(34,211,238,0.8)]"></div>
                  </div>
                  <div>
                    <h3 className="font-bold text-white mb-1">Drive Your Car</h3>
                    <p className="text-sm">Use <strong className="text-white">Arrow Keys</strong>, <strong className="text-white">A/D</strong>, or <strong className="text-white">Touch & Drag</strong> to switch lanes.</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-slate-800 flex items-center justify-center shrink-0 border border-slate-700">
                    <div className="w-6 h-8 bg-red-500 rounded-sm shadow-[0_0_10px_rgba(239,68,68,0.8)]"></div>
                  </div>
                  <div>
                    <h3 className="font-bold text-white mb-1">Dodge Traffic</h3>
                    <p className="text-sm">Don't crash into the <span className="text-red-400 font-bold">RED</span> cars. One crash and it's over!</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-slate-800 flex items-center justify-center shrink-0 border border-slate-700">
                    <div className="w-6 h-8 bg-yellow-400 rounded-md border-2 border-slate-800 shadow-[0_0_10px_rgba(250,204,21,0.8)]"></div>
                  </div>
                  <div>
                    <h3 className="font-bold text-white mb-1">Collect Fuel</h3>
                    <p className="text-sm">Grab <span className="text-yellow-400 font-bold">FUEL</span> canisters for bonus points (+10).</p>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setShowHowTo(false)}
                className="w-full mt-8 py-4 bg-cyan-600 hover:bg-cyan-500 text-white font-bold uppercase tracking-widest rounded-lg transition-colors"
              >
                Let's Race
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default App;
