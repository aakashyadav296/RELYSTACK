import { useEffect, useRef } from 'react';

export function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let width = 0;
    let height = 0;

    const nodes = Array.from({ length: 28 }, (_, idx) => ({
      x: 0.48 + ((idx * 37) % 50) / 100,
      y: 0.1 + ((idx * 53) % 80) / 100,
      vx: ((idx % 2 === 0 ? 1 : -1) * (0.00018 + (idx % 5) * 0.00005)),
      vy: ((idx % 3 === 0 ? 1 : -1) * (0.00015 + (idx % 4) * 0.00004)),
      r: idx % 4 === 0 ? 2.6 : 1.7,
    }));

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = () => {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);

      // Subtle radial teal glow on the right side matching live RelyStack 3D hero feel
      const grad = ctx.createRadialGradient(
        width * 0.78,
        height * 0.45,
        20,
        width * 0.78,
        height * 0.45,
        Math.max(width * 0.42, 260),
      );
      grad.addColorStop(0, 'rgba(13, 148, 136, 0.22)');
      grad.addColorStop(0.5, 'rgba(15, 81, 50, 0.08)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        if (!prefersReduced) {
          a.x += a.vx;
          a.y += a.vy;
          if (a.x < 0.35 || a.x > 0.98) a.vx *= -1;
          if (a.y < 0.05 || a.y > 0.95) a.vy *= -1;
        }
        const ax = a.x * width;
        const ay = a.y * height;

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const bx = b.x * width;
          const by = b.y * height;
          const dist = Math.hypot(ax - bx, ay - by);
          if (dist < 170) {
            ctx.strokeStyle = `rgba(94, 234, 212, ${(1 - dist / 170) * 0.22})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, by);
            ctx.stroke();
          }
        }

        ctx.fillStyle = 'rgba(94, 234, 212, 0.65)';
        ctx.beginPath();
        ctx.arc(ax, ay, a.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    resize();
    drawFrame();
    window.addEventListener('resize', resize);

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
