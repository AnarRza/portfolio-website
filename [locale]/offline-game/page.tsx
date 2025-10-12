'use client';

import { useState, useEffect, useRef } from 'react';

export default function OfflineGamePage() {
  const [isOnline, setIsOnline] = useState(true);
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerXRef = useRef(180);
  const obstaclesRef = useRef<Array<{x: number, y: number, type: string}>>([]);
  const scoreRef = useRef(0);
  const animationRef = useRef<number>();

  const obstacleEmojis = ['🌵', '🪨', '💣', '⚡', '🔥'];

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setTimeout(() => window.location.reload(), 2000);
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    setIsOnline(navigator.onLine);

    const saved = localStorage.getItem('space-high-score');
    if (saved) setHighScore(parseInt(saved));

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isPlaying) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let lastTime = 0;
    const gameLoop = (timestamp: number) => {
      if (!lastTime) lastTime = timestamp;
      const deltaTime = timestamp - lastTime;
      lastTime = timestamp;

      // Clear canvas
      ctx.clearRect(0, 0, 400, 400);

      // Draw stars
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      for (let i = 0; i < 20; i++) {
        ctx.fillRect(Math.random() * 400, Math.random() * 400, 2, 2);
      }

      // Update obstacles
      obstaclesRef.current = obstaclesRef.current
        .map(obs => ({ ...obs, y: obs.y + 3 }))
        .filter(obs => obs.y < 400);

      // Add new obstacles
      if (Math.random() < 0.02) {
        obstaclesRef.current.push({
          x: Math.random() * 360,
          y: -20,
          type: obstacleEmojis[Math.floor(Math.random() * obstacleEmojis.length)]
        });
      }

      // Draw obstacles
      ctx.font = '30px Arial';
      obstaclesRef.current.forEach(obs => {
        ctx.fillText(obs.type, obs.x, obs.y);
      });

      // Draw player
      ctx.font = '35px Arial';
      ctx.fillText('🚀', playerXRef.current, 380);

      // Check collision
      const collision = obstaclesRef.current.some(obs => 
        obs.y > 350 && obs.y < 390 && 
        Math.abs(obs.x - playerXRef.current) < 30
      );

      if (collision) {
        setIsPlaying(false);
        setGameOver(true);
        const finalScore = scoreRef.current;
        setScore(finalScore);
        if (finalScore > highScore) {
          setHighScore(finalScore);
          localStorage.setItem('space-high-score', finalScore.toString());
        }
        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
        }
        return;
      }

      // Update score
      scoreRef.current++;
      if (scoreRef.current % 10 === 0) {
        setScore(scoreRef.current);
      }

      animationRef.current = requestAnimationFrame(gameLoop);
    };

    animationRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, highScore, obstacleEmojis]);

  useEffect(() => {
    if (!isPlaying) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        playerXRef.current = Math.max(0, playerXRef.current - 25);
      } else if (e.key === 'ArrowRight') {
        playerXRef.current = Math.min(360, playerXRef.current + 25);
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      playerXRef.current = Math.max(0, Math.min(360, x - 15));
    };

    window.addEventListener('keydown', handleKeyDown);
    canvasRef.current?.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      canvasRef.current?.removeEventListener('mousemove', handleMouseMove);
    };
  }, [isPlaying]);

  const startGame = () => {
    setScore(0);
    scoreRef.current = 0;
    setIsPlaying(true);
    setGameOver(false);
    obstaclesRef.current = [];
    playerXRef.current = 180;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center p-4">
      <div className="max-w-lg w-full">
        <div className="text-center mb-6">
          <div className="text-6xl mb-4 animate-pulse">{isOnline ? '🌐' : '🚀'}</div>
          <h1 className="text-4xl font-bold text-white mb-2">
            {isOnline ? 'Internet Restored!' : '🎮 Space Dodge'}
          </h1>
          <p className="text-purple-200">
            {isOnline ? 'Reloading in 2 seconds...' : 'Dodge obstacles while waiting!'}
          </p>
        </div>

        <div className="bg-gradient-to-b from-blue-950 to-purple-950 rounded-xl shadow-2xl p-6 mb-6 border-2 border-purple-500">
          <div className="flex justify-between items-center mb-4">
            <div className="text-center">
              <p className="text-purple-300 text-sm">Score</p>
              <p className="text-2xl font-bold text-yellow-400">{score}</p>
            </div>
            <div className="text-center">
              <p className="text-purple-300 text-sm">High Score</p>
              <p className="text-2xl font-bold text-green-400">{highScore}</p>
            </div>
          </div>

          <div className="relative">
            <canvas
              ref={canvasRef}
              width={400}
              height={400}
              className="w-full h-auto bg-gradient-to-b from-black via-blue-950 to-purple-950 rounded-lg border-2 border-blue-500 cursor-crosshair"
            />

            {gameOver && (
              <div className="absolute inset-0 bg-black bg-opacity-80 flex items-center justify-center backdrop-blur-sm rounded-lg">
                <div className="bg-gradient-to-b from-purple-900 to-pink-900 rounded-xl p-6 text-center border-2 border-purple-500">
                  <div className="text-5xl mb-4">💥</div>
                  <h3 className="text-2xl font-bold text-white mb-2">Game Over!</h3>
                  <p className="text-purple-200 mb-1">Score: <span className="text-yellow-400 font-bold text-xl">{score}</span></p>
                  {score > highScore && score > 0 && (
                    <p className="text-green-400 font-bold mb-4 animate-bounce">🎉 New Record!</p>
                  )}
                  <button
                    onClick={startGame}
                    className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white font-bold px-6 py-3 rounded-lg transform hover:scale-105 transition-all"
                  >
                    🔄 Play Again
                  </button>
                </div>
              </div>
            )}

            {!isPlaying && !gameOver && (
              <div className="absolute inset-0 bg-black bg-opacity-70 flex items-center justify-center backdrop-blur-sm rounded-lg">
                <div className="text-center p-4">
                  <div className="text-6xl mb-4 animate-bounce">🚀</div>
                  <h3 className="text-3xl font-bold text-white mb-4">Space Dodge</h3>
                  <p className="text-purple-300 mb-6 text-sm">
                    Dodge falling obstacles!<br/>Arrow keys or mouse
                  </p>
                  <button
                    onClick={startGame}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold px-8 py-4 rounded-lg transform hover:scale-110 transition-all text-xl"
                  >
                    🎮 Start
                  </button>
                </div>
              </div>
            )}
          </div>

          {isPlaying && (
            <div className="mt-3 text-center text-xs text-purple-300">
              ← → Arrow Keys or Move Mouse
            </div>
          )}
        </div>

        <div className="space-y-3">
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold py-3 px-6 rounded-lg transform hover:scale-105 transition-all"
          >
            🔄 Refresh
          </button>
          
          <button
            onClick={() => window.location.href = '/'}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-3 px-6 rounded-lg transform hover:scale-105 transition-all"
          >
            🏠 Home
          </button>
        </div>

        {highScore > 0 && (
          <div className="mt-4 text-center">
            <p className="text-purple-300 text-sm">
              🏆 Best: <span className="text-yellow-400 font-bold">{highScore}</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}