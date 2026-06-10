import { useEffect, useRef } from 'react';

interface ConfettiProps {
  active: boolean;
  onComplete?: () => void;
}

interface Particle {
  x: number;
  y: number;
  size: number;
  color: string;
  speedX: number;
  speedY: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
}

export default function Confetti({ active, onComplete }: ConfettiProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationFrameId = useRef<number | null>(null);

  const colors = [
    '#f59e0b', // amber
    '#ec4899', // pink
    '#3b82f6', // blue
    '#10b981', // emerald
    '#8b5cf6', // purple
    '#ef4444', // red
    '#f43f5e', // rose
    '#14b8a6', // teal
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const updateSize = () => {
      canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      canvas.height = canvas.parentElement?.clientHeight || window.innerHeight;
    };

    updateSize();
    window.addEventListener('resize', updateSize);

    if (active) {
      // Spawn burst of particles
      const newParticles: Particle[] = [];
      const particleCount = 120;
      const startX = canvas.width / 2;
      const startY = canvas.height * 0.45; // Burst from active spot

      for (let i = 0; i < particleCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 8;
        newParticles.push({
          x: startX,
          y: startY,
          size: 6 + Math.random() * 10,
          color: colors[Math.floor(Math.random() * colors.length)],
          speedX: Math.cos(angle) * speed,
          speedY: Math.sin(angle) * speed - 2, // Biased upwards
          rotation: Math.random() * Math.PI,
          rotationSpeed: (Math.random() - 0.5) * 0.2,
          opacity: 1,
        });
      }
      particlesRef.current = newParticles;

      let frameCount = 0;
      const animate = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particlesRef.current.forEach((p, idx) => {
          // Physics
          p.x += p.speedX;
          p.y += p.speedY;
          p.speedY += 0.15; // Gravity
          p.speedX *= 0.98; // Friction
          p.rotation += p.rotationSpeed;

          // Fade out as they get lower or older
          if (p.y > canvas.height * 0.8) {
            p.opacity -= 0.02;
          }

          if (p.opacity <= 0) {
            particlesRef.current.splice(idx, 1);
            return;
          }

          // Draw double-sided colored rectangles / ribbon particles
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.globalAlpha = p.opacity;
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
          ctx.restore();
        });

        frameCount++;

        if (particlesRef.current.length > 0 && frameCount < 200) {
          animationFrameId.current = requestAnimationFrame(animate);
        } else {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          if (onComplete) onComplete();
        }
      };

      animationFrameId.current = requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particlesRef.current = [];
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    }

    return () => {
      window.removeEventListener('resize', updateSize);
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      id="confetti-canvas"
      className="absolute inset-0 pointer-events-none z-45 w-full h-full rounded-2xl"
    />
  );
}
