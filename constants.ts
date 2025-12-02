
export const CANVAS_WIDTH = 600; // Logical width
export const CANVAS_HEIGHT = 800; // Logical height

// Dimensions for Cars (Player & Enemies)
export const CAR_WIDTH = 46;
export const CAR_HEIGHT = 80;

// Dimensions for Fuel (Coin)
export const FUEL_WIDTH = 36;
export const FUEL_HEIGHT = 44;

// Keep these for generic references if needed, but prefer specific above
export const PLAYER_SIZE = 40; 
export const OBSTACLE_SIZE = 50;
export const COIN_SIZE = 30;

export const COLORS = {
  background: '#0f172a', // slate-900
  player: '#00f0ff', // cyan neon
  obstacle: '#ef4444', // red neon
  coin: '#fbbf24', // amber neon (fuel)
  grid: '#1e293b', // slate-800
  text: '#ffffff',
  roadMarking: '#334155',
};

export const GAME_SPEED_START = 6;
export const GAME_SPEED_MAX = 18;
export const GAME_SPEED_INCREMENT = 0.002; // Per frame

export const SPAWN_RATE_INITIAL = 60; // Frames between spawns
export const MIN_SPAWN_RATE = 20;

export const STORAGE_KEY_HIGHSCORE = 'neon_dash_highscore';
