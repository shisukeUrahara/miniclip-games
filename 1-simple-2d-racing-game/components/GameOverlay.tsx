
import React from 'react';
import { RotateCcw, Home, Play } from 'lucide-react';

interface GameOverlayProps {
  type: 'PAUSED' | 'GAME_OVER';
  score?: number;
  highScore?: number;
  onResume?: () => void;
  onRestart: () => void;
  onQuit: () => void;
}

const GameOverlay: React.FC<GameOverlayProps> = ({
  type,
  score,
  highScore,
  onResume,
  onRestart,
  onQuit,
}) => {
  const isGameOver = type === 'GAME_OVER';

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/90 backdrop-blur-sm z-30 text-white animate-fade-in">
      <h2 className={`text-4xl md:text-5xl font-arcade mb-8 text-glow ${isGameOver ? 'text-red-500' : 'text-yellow-400'}`}>
        {isGameOver ? 'GAME OVER' : 'PAUSED'}
      </h2>

      {isGameOver && (
        <div className="mb-8 text-center space-y-4">
          <div className="bg-slate-800/50 p-6 rounded-lg border border-slate-700">
            <p className="text-slate-400 text-sm uppercase tracking-widest mb-1">Score</p>
            <p className="text-4xl font-arcade text-white mb-4">{score}</p>
            
            <div className="w-full h-px bg-slate-700 mb-4" />
            
            <p className="text-slate-400 text-xs uppercase tracking-widest mb-1">Best</p>
            <p className="text-2xl font-arcade text-yellow-400">{highScore}</p>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-4 w-64">
        {!isGameOver && onResume && (
          <button
            onClick={onResume}
            className="px-8 py-3 bg-green-500 hover:bg-green-400 text-slate-900 font-bold text-lg uppercase skew-x-[-10deg] transition-all hover:scale-105 shadow-[0_0_15px_rgba(34,197,94,0.5)]"
          >
            <div className="skew-x-[10deg] flex items-center justify-center gap-2">
              <Play className="w-5 h-5 fill-current" />
              <span>Resume</span>
            </div>
          </button>
        )}

        <button
          onClick={onRestart}
          className="px-8 py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-bold text-lg uppercase skew-x-[-10deg] transition-all hover:scale-105 shadow-[0_0_15px_rgba(6,182,212,0.5)]"
        >
          <div className="skew-x-[10deg] flex items-center justify-center gap-2">
            <RotateCcw className="w-5 h-5" />
            <span>{isGameOver ? 'Try Again' : 'Restart'}</span>
          </div>
        </button>

        <button
          onClick={onQuit}
          className="px-8 py-3 bg-slate-700 hover:bg-slate-600 text-white font-bold text-lg uppercase skew-x-[-10deg] transition-all border-2 border-slate-600"
        >
          <div className="skew-x-[10deg] flex items-center justify-center gap-2">
            <Home className="w-5 h-5" />
            <span>Menu</span>
          </div>
        </button>
      </div>
    </div>
  );
};

export default GameOverlay;