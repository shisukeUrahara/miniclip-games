
import React from 'react';
import { Play, Trophy, HelpCircle } from 'lucide-react';

interface MainMenuProps {
  onStart: () => void;
  onHowToPlay: () => void;
  highScore: number;
}

const MainMenu: React.FC<MainMenuProps> = ({ onStart, onHowToPlay, highScore }) => {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/90 backdrop-blur-sm z-20 text-white animate-fade-in">
      <div className="mb-8 text-center">
        <h1 className="text-5xl md:text-6xl font-arcade text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600 mb-4 text-glow filter drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]">
          NEON DASH
        </h1>
        <p className="text-xl text-slate-300 font-bold tracking-widest uppercase">
          Dodge Traffic. Fuel Up.
        </p>
      </div>

      <div className="flex flex-col gap-4 w-64">
        <button
          onClick={onStart}
          className="group relative px-8 py-4 bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-bold text-xl uppercase tracking-wider skew-x-[-10deg] transition-all duration-200 hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(6,182,212,0.6)]"
        >
          <div className="skew-x-[10deg] flex items-center justify-center gap-2">
            <Play className="w-6 h-6 fill-current" />
            <span>Drive</span>
          </div>
        </button>

        <button
          onClick={onHowToPlay}
          className="group relative px-8 py-3 bg-slate-700 hover:bg-slate-600 text-white font-bold text-lg uppercase tracking-wider skew-x-[-10deg] transition-all duration-200 border-2 border-slate-600 hover:border-slate-500"
        >
          <div className="skew-x-[10deg] flex items-center justify-center gap-2">
            <HelpCircle className="w-5 h-5" />
            <span>How to Play</span>
          </div>
        </button>
      </div>

      <div className="mt-12 flex flex-col items-center gap-2">
        <Trophy className="w-8 h-8 text-yellow-400 mb-1" />
        <p className="text-slate-400 text-sm uppercase tracking-widest">High Score</p>
        <p className="text-3xl font-arcade text-yellow-400 text-glow">{highScore}</p>
      </div>
    </div>
  );
};

export default MainMenu;
