
import React, { useRef, useEffect } from 'react';
import { GameState, Entity, Particle } from '../types';
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  COLORS,
  CAR_WIDTH,
  CAR_HEIGHT,
  FUEL_WIDTH,
  FUEL_HEIGHT,
  GAME_SPEED_START,
  GAME_SPEED_MAX,
  GAME_SPEED_INCREMENT,
  SPAWN_RATE_INITIAL,
  MIN_SPAWN_RATE
} from '../constants';

interface GameCanvasProps {
  gameState: GameState;
  onScoreUpdate: (score: number) => void;
  onGameOver: (finalScore: number) => void;
  playCollectSound: () => void;
  playCrashSound: () => void;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ 
  gameState, 
  onScoreUpdate, 
  onGameOver,
  playCollectSound,
  playCrashSound
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number>(0);
  
  // Game State Refs
  const playerRef = useRef<{ x: number; targetX: number }>({ x: CANVAS_WIDTH / 2, targetX: CANVAS_WIDTH / 2 });
  const entitiesRef = useRef<Entity[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const scoreRef = useRef<number>(0);
  const speedRef = useRef<number>(GAME_SPEED_START);
  const frameCountRef = useRef<number>(0);
  const keysPressed = useRef<{ [key: string]: boolean }>({});
  
  // Initialize or Reset Game
  const resetGame = () => {
    playerRef.current = { x: CANVAS_WIDTH / 2 - CAR_WIDTH / 2, targetX: CANVAS_WIDTH / 2 - CAR_WIDTH / 2 };
    entitiesRef.current = [];
    particlesRef.current = [];
    scoreRef.current = 0;
    speedRef.current = GAME_SPEED_START;
    frameCountRef.current = 0;
    onScoreUpdate(0);
  };

  // Input Handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.current[e.code] = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.code] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Main Game Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    
    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (parent) {
        const { width, height } = parent.getBoundingClientRect();
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.resetTransform();
        ctx.scale((width / CANVAS_WIDTH) * dpr, (height / CANVAS_HEIGHT) * dpr);
      }
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    if (gameState === GameState.PLAYING && frameCountRef.current === 0) {
      resetGame();
    }

    const spawnEntity = () => {
      const isCoin = Math.random() > 0.8; // 20% chance for fuel
      const width = isCoin ? FUEL_WIDTH : CAR_WIDTH;
      const height = isCoin ? FUEL_HEIGHT : CAR_HEIGHT;
      // Ensure we spawn fully within bounds
      const x = Math.random() * (CANVAS_WIDTH - width);
      
      entitiesRef.current.push({
        id: Date.now() + Math.random(),
        x,
        y: -height - 20,
        width,
        height,
        type: isCoin ? 'coin' : 'obstacle',
        color: isCoin ? COLORS.coin : COLORS.obstacle,
      });
    };

    const createParticles = (x: number, y: number, color: string, count: number) => {
      for (let i = 0; i < count; i++) {
        particlesRef.current.push({
          id: Math.random(),
          x,
          y,
          vx: (Math.random() - 0.5) * 12,
          vy: (Math.random() - 0.5) * 12,
          life: 1.0,
          maxLife: 1.0,
          color,
          size: Math.random() * 6 + 3
        });
      }
    };

    const drawCar = (ctx: CanvasRenderingContext2D, x: number, y: number, color: string, isPlayer: boolean) => {
      const w = CAR_WIDTH;
      const h = CAR_HEIGHT;

      ctx.save();
      // Add slight tilt based on movement for player
      if (isPlayer) {
         const tilt = (playerRef.current.targetX - playerRef.current.x) * 0.005;
         ctx.translate(x + w/2, y + h/2);
         ctx.rotate(tilt);
         ctx.translate(-(x + w/2), -(y + h/2));
      }

      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 15;

      // Wheels
      const wheelW = 6;
      const wheelH = 14;
      ctx.fillRect(x - 2, y + 12, wheelW, wheelH); // FL
      ctx.fillRect(x + w - 4, y + 12, wheelW, wheelH); // FR
      ctx.fillRect(x - 2, y + h - 22, wheelW, wheelH); // RL
      ctx.fillRect(x + w - 4, y + h - 22, wheelW, wheelH); // RR

      // Main Body (Chassis)
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 8);
      ctx.fill();

      // Roof / Windshield Area
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.shadowBlur = 0;
      const roofMargin = 6;
      const roofY = isPlayer ? y + 25 : y + 15; // Windshield direction
      ctx.beginPath();
      ctx.roundRect(x + roofMargin, roofY, w - (roofMargin*2), h / 2.2, 4);
      ctx.fill();

      // Lights
      if (isPlayer) {
        // Headlights
        ctx.fillStyle = '#ccffff';
        ctx.shadowColor = '#ccffff';
        ctx.shadowBlur = 10;
        ctx.fillRect(x + 4, y + 2, 8, 4);
        ctx.fillRect(x + w - 12, y + 2, 8, 4);
        
        // Taillights
        ctx.fillStyle = '#ff0000';
        ctx.shadowBlur = 5;
        ctx.fillRect(x + 4, y + h - 2, 8, 2);
        ctx.fillRect(x + w - 12, y + h - 2, 8, 2);
      } else {
        // Enemy car (facing down)
        // Headlights (at bottom now)
        ctx.fillStyle = '#ffffcc';
        ctx.shadowColor = '#ffffcc';
        ctx.shadowBlur = 10;
        ctx.fillRect(x + 4, y + h - 6, 8, 4);
        ctx.fillRect(x + w - 12, y + h - 6, 8, 4);
        
        // Taillights (at top)
        ctx.fillStyle = '#ff0000';
        ctx.shadowBlur = 5;
        ctx.fillRect(x + 4, y, 8, 2);
        ctx.fillRect(x + w - 12, y, 8, 2);
      }

      ctx.restore();
    };

    const drawFuel = (ctx: CanvasRenderingContext2D, x: number, y: number, color: string) => {
      const w = FUEL_WIDTH;
      const h = FUEL_HEIGHT;

      ctx.save();
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 15;
      
      // Main Jerry Can Body
      ctx.beginPath();
      ctx.roundRect(x, y + 8, w, h - 8, 4);
      ctx.fill();

      // Handle (Top loop)
      ctx.fillRect(x + 6, y, w - 12, 8);
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(x + 12, y + 2, w - 24, 4); // Handle hole

      // Cross/Label detail
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.rect(x + w/2 - 2, y + h/2 - 8, 4, 16);
      ctx.rect(x + w/2 - 8, y + h/2 - 2, 16, 4);
      ctx.fill();

      // Cap/Spout
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x + 8, y + 6, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const update = () => {
      if (gameState !== GameState.PLAYING) return;

      // Update Difficulty
      speedRef.current = Math.min(GAME_SPEED_MAX, speedRef.current + GAME_SPEED_INCREMENT);
      
      // Update Player Input
      const moveSpeed = 9;
      if (keysPressed.current['ArrowLeft'] || keysPressed.current['KeyA']) {
        playerRef.current.targetX -= moveSpeed * 1.5;
      }
      if (keysPressed.current['ArrowRight'] || keysPressed.current['KeyD']) {
        playerRef.current.targetX += moveSpeed * 1.5;
      }

      // Clamp target
      playerRef.current.targetX = Math.max(0, Math.min(CANVAS_WIDTH - CAR_WIDTH, playerRef.current.targetX));

      // Smooth movement (Lerp)
      playerRef.current.x += (playerRef.current.targetX - playerRef.current.x) * 0.2;

      // Spawn Logic
      frameCountRef.current++;
      const currentSpawnRate = Math.max(MIN_SPAWN_RATE, SPAWN_RATE_INITIAL - Math.floor(scoreRef.current / 50));
      if (frameCountRef.current % currentSpawnRate === 0) {
        spawnEntity();
      }

      // Player Position Y (Fixed near bottom)
      const playerY = CANVAS_HEIGHT - CAR_HEIGHT - 50;

      // Update Entities
      for (let i = entitiesRef.current.length - 1; i >= 0; i--) {
        const ent = entitiesRef.current[i];
        ent.y += speedRef.current;

        // Collision Detection (AABB)
        // Shrink hitbox slightly for forgiveness
        const hitboxPadding = 4;
        
        if (
          playerRef.current.x + hitboxPadding < ent.x + ent.width - hitboxPadding &&
          playerRef.current.x + CAR_WIDTH - hitboxPadding > ent.x + hitboxPadding &&
          playerY + hitboxPadding < ent.y + ent.height - hitboxPadding &&
          playerY + CAR_HEIGHT - hitboxPadding > ent.y + hitboxPadding
        ) {
          // Collision!
          if (ent.type === 'coin') {
            scoreRef.current += 10;
            onScoreUpdate(scoreRef.current);
            createParticles(ent.x + ent.width/2, ent.y + ent.height/2, COLORS.coin, 8);
            entitiesRef.current.splice(i, 1);
            playCollectSound();
          } else {
            // Game Over
            createParticles(playerRef.current.x + CAR_WIDTH/2, playerY + CAR_HEIGHT/2, COLORS.player, 30);
            createParticles(ent.x + ent.width/2, ent.y + ent.height/2, COLORS.obstacle, 15);
            playCrashSound();
            onGameOver(scoreRef.current);
            return; // Stop update loop
          }
        }

        // Remove off-screen
        if (ent.y > CANVAS_HEIGHT) {
          if (ent.type === 'obstacle') {
             scoreRef.current += 1; // Points for dodging
             onScoreUpdate(scoreRef.current);
          }
          entitiesRef.current.splice(i, 1);
        }
      }

      // Update Particles
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.04;
        if (p.life <= 0) particlesRef.current.splice(i, 1);
      }
    };

    const draw = () => {
      // Clear
      ctx.fillStyle = COLORS.background;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Draw Road Markings (Grid-like but center line focused)
      ctx.fillStyle = COLORS.roadMarking;
      // Side rails
      ctx.fillRect(0, 0, 10, CANVAS_HEIGHT);
      ctx.fillRect(CANVAS_WIDTH - 10, 0, 10, CANVAS_HEIGHT);
      
      // Moving Center Lines
      const laneOffset = (frameCountRef.current * speedRef.current) % 100;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      for (let y = laneOffset - 100; y < CANVAS_HEIGHT; y += 100) {
        ctx.fillRect(CANVAS_WIDTH / 3, y, 4, 50);
        ctx.fillRect((CANVAS_WIDTH / 3) * 2, y, 4, 50);
      }

      // Draw Grid (Subtle background)
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let y = laneOffset; y <= CANVAS_HEIGHT; y += 50) {
        ctx.moveTo(0, y);
        ctx.lineTo(CANVAS_WIDTH, y);
      }
      ctx.stroke();

      // Draw Player
      const playerY = CANVAS_HEIGHT - CAR_HEIGHT - 50;
      drawCar(ctx, playerRef.current.x, playerY, COLORS.player, true);

      // Draw Entities
      entitiesRef.current.forEach(ent => {
        if (ent.type === 'coin') {
          drawFuel(ctx, ent.x, ent.y, ent.color);
        } else {
          drawCar(ctx, ent.x, ent.y, ent.color, false);
        }
      });

      // Draw Particles
      particlesRef.current.forEach(p => {
        ctx.shadowBlur = 0;
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life;
        ctx.fillRect(p.x, p.y, p.size, p.size);
        ctx.globalAlpha = 1.0;
      });

      // Reset Shadow
      ctx.shadowBlur = 0;
    };

    const loop = (time: number) => {
      if (gameState === GameState.PLAYING) {
        update();
      }
      draw();
      animationFrameRef.current = requestAnimationFrame(loop);
    };

    animationFrameRef.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameRef.current);
    };
  }, [gameState, onScoreUpdate, onGameOver, playCollectSound, playCrashSound]);

  const handlePointerMove = (e: React.PointerEvent) => {
    if (gameState !== GameState.PLAYING) return;
    
    const canvas = canvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = CANVAS_WIDTH / rect.width;
      const relativeX = (e.clientX - rect.left) * scaleX;
      playerRef.current.targetX = relativeX - CAR_WIDTH/2;
    }
  };

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block cursor-none touch-none"
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerMove}
    />
  );
};

export default GameCanvas;
