import { useEffect, useRef, useState, MouseEvent as ReactMouseEvent, TouchEvent as ReactTouchEvent } from 'react';
import { playClickSound, playCorrectSound } from '../utils/audio';

interface ScratchCardProps {
  answer: string;
  categoryIcon: string;
  onRevealComplete?: () => void;
}

export default function ScratchCard({ answer, categoryIcon, onRevealComplete }: ScratchCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isScratched, setIsScratched] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const scratchCount = useRef(0);
  const triggerThreshold = 30; // Number of movements until auto-completed

  useEffect(() => {
    // Reset state when answer changes
    setIsScratched(false);
    scratchCount.current = 0;
    
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions to match actual render size
    canvas.width = canvas.parentElement?.clientWidth || 300;
    canvas.height = canvas.parentElement?.clientHeight || 180;

    // Render golden sparkly scratch coating
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, '#d1d5db'); // silver gray
    grad.addColorStop(0.3, '#f3f4f6'); // bright silver
    grad.addColorStop(0.5, '#fbbf24'); // gold speck
    grad.addColorStop(0.7, '#d1d5db');
    grad.addColorStop(1, '#9ca3af');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw little starry sparkle specs
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 20; i++) {
      ctx.beginPath();
      ctx.arc(
        Math.random() * canvas.width,
        Math.random() * canvas.height,
        1.5 + Math.random() * 2,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    // Write instructions on the silver layer
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.15)';
    ctx.shadowBlur = 4;
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 16px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🎁 SCRATCH & REVEAL 🪙', canvas.width / 2, canvas.height / 2 - 10);
    
    ctx.fillStyle = '#475569';
    ctx.font = 'medium 11px sans-serif';
    ctx.fillText('Rub with mouse or touch here!', canvas.width / 2, canvas.height / 2 + 15);
    ctx.restore();
  }, [answer]);

  const draw = (x: number, y: number) => {
    const canvas = canvasRef.current;
    if (!canvas || isScratched) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Erase scratch coating
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    scratchCount.current += 1;

    // Once they scratch enough points, auto clear the whole card
    if (scratchCount.current >= triggerThreshold) {
      setIsScratched(true);
      playCorrectSound();
      
      // Erase everything completely with animation
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (onRevealComplete) {
        onRevealComplete();
      }
    }
  };

  const getCoordinates = (clientX: number, clientY: number): { x: number; y: number } | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const handleMouseDown = (e: ReactMouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    playClickSound();
    const coords = getCoordinates(e.clientX, e.clientY);
    if (coords) draw(coords.x, coords.y);
  };

  const handleMouseMove = (e: ReactMouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const coords = getCoordinates(e.clientX, e.clientY);
    if (coords) draw(coords.x, coords.y);
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
  };

  const handleTouchStart = (e: ReactTouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    playClickSound();
    const touch = e.touches[0];
    const coords = getCoordinates(touch.clientX, touch.clientY);
    if (coords) draw(coords.x, coords.y);
  };

  const handleTouchMove = (e: ReactTouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const touch = e.touches[0];
    const coords = getCoordinates(touch.clientX, touch.clientY);
    if (coords) draw(coords.x, coords.y);
  };

  const handleRevealAll = () => {
    setIsScratched(true);
    playCorrectSound();
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    if (onRevealComplete) {
      onRevealComplete();
    }
  };

  return (
    <div className="relative w-full aspect-[2/1] h-44 border-4 md:border-[6px] border-[#1A1A1A] rounded-2xl overflow-hidden bg-white flex flex-col items-center justify-center p-4 shadow-[6px_6px_0px_0px_#1A1A1A] scratch-card">
      {/* Target Secret Answer Behind Canvas */}
      <div className="flex flex-col items-center justify-center text-center animate-float-slow select-none pointer-events-none">
        <span className="text-4xl filter drop-shadow-md">{categoryIcon}</span>
        <h4 className="font-display font-black text-3xl md:text-4xl mt-2 tracking-wide text-[#1A1A1A] uppercase">
          {answer}
        </h4>
        <span className="text-xs font-mono font-black text-[#1A1A1A] bg-[#5CE1E6] border-2 border-[#1A1A1A] px-2.5 py-0.5 rounded-lg mt-2">
          Mystery Solved!
        </span>
      </div>

      {/* Covering Scratch Layer Canvas */}
      {!isScratched && (
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleMouseUp}
          className="absolute inset-0 z-10 w-full h-full transition-opacity duration-300 touch-none active:scale-[0.99]"
        />
      )}

      {/* Instant Reveal Fallback Trigger for accessibility */}
      {!isScratched && (
        <button
          onClick={handleRevealAll}
          id="reveal-all-scratch"
          className="absolute bottom-2 right-2 z-20 bg-[#FF5757] hover:bg-[#FF5757]/90 text-white border-2 border-[#1A1A1A] font-display font-black py-1 px-3 text-[11px] rounded-lg shadow-[2px_2px_0px_0px_#1A1A1A] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all cursor-pointer text-center"
        >
          Reveal Answer 🪄
        </button>
      )}
    </div>
  );
}
