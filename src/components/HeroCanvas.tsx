import { useEffect, useRef } from 'react';

type Vec3 = [number, number, number];

// Canonical icosahedron vertices + unique edge pairs (matching tech3d.js)
const PHI = (1 + Math.sqrt(5)) / 2;
const ICO_VERTS: Vec3[] = [
  [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
  [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
  [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
].map(([x, y, z]) => {
  const len = Math.hypot(x, y, z);
  return [(x / len) * 2.05, (y / len) * 2.05, (z / len) * 2.05];
});

const ICO_EDGES: [number, number][] = [];
for (let i = 0; i < ICO_VERTS.length; i++) {
  for (let j = i + 1; j < ICO_VERTS.length; j++) {
    const d = Math.hypot(
      ICO_VERTS[i][0] - ICO_VERTS[j][0],
      ICO_VERTS[i][1] - ICO_VERTS[j][1],
      ICO_VERTS[i][2] - ICO_VERTS[j][2],
    );
    if (d < 2.25) ICO_EDGES.push([i, j]);
  }
}

const CUBE_VERTS: Vec3[] = [
  [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
  [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
].map(([x, y, z]) => [x * 1.15, y * 1.15, z * 1.15]);

const CUBE_EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 0],
  [4, 5], [5, 6], [6, 7], [7, 4],
  [0, 4], [1, 5], [2, 6], [3, 7],
];

function rotatePoint([x, y, z]: Vec3, rx: number, ry: number, rz: number): Vec3 {
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const x1 = x * cy - z * sy;
  const z1 = x * sy + z * cy;
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const y2 = y * cx - z1 * sx;
  const z2 = y * sx + z1 * cx;
  const cz = Math.cos(rz), sz = Math.sin(rz);
  return [x1 * cz - y2 * sz, x1 * sz + y2 * cz, z2];
}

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
    let pointerX = 0;
    let pointerY = 0;
    let targetPx = 0;
    let targetPy = 0;
    let angle = 0;

    // Equatorial orbital particles
    const ringParticles = Array.from({ length: 34 }, (_, idx) => ({
      theta: (idx / 34) * Math.PI * 2,
      radius: 2.45 + (idx % 3) * 0.14,
      yOffset: ((idx % 5) - 2) * 0.08,
      size: idx % 4 === 0 ? 2.4 : 1.5,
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

    const onPointerMove = (e: PointerEvent) => {
      if (prefersReduced) return;
      targetPx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 0.45;
      targetPy = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 0.35;
    };

    const drawFrame = () => {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);

      pointerX += (targetPx - pointerX) * 0.06;
      pointerY += (targetPy - pointerY) * 0.06;

      const centerX = width > 760 ? width * 0.77 : width * 0.68;
      const centerY = height * 0.5;
      const scale = Math.min(width, height) * 0.19;
      const camDist = 6.2;

      const project = (pt: Vec3): [number, number, number] => {
        const zFactor = camDist / Math.max(1.5, camDist - pt[2]);
        return [centerX + pt[0] * scale * zFactor, centerY + pt[1] * scale * zFactor, pt[2]];
      };

      // Signature emerald-forest radial glow matching live RelyStack 3D hero
      const grad = ctx.createRadialGradient(centerX, centerY, 12, centerX, centerY, scale * 2.5);
      grad.addColorStop(0, 'rgba(13, 148, 136, 0.28)');
      grad.addColorStop(0.45, 'rgba(15, 81, 50, 0.14)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Core glowing forest-teal sphere orb
      const orbGrad = ctx.createRadialGradient(
        centerX - scale * 0.12,
        centerY - scale * 0.12,
        2,
        centerX,
        centerY,
        scale * 0.52,
      );
      orbGrad.addColorStop(0, 'rgba(94, 234, 212, 0.65)');
      orbGrad.addColorStop(0.5, 'rgba(15, 81, 50, 0.55)');
      orbGrad.addColorStop(1, 'rgba(6, 21, 34, 0.2)');
      ctx.fillStyle = orbGrad;
      ctx.beginPath();
      ctx.arc(centerX, centerY, scale * 0.52, 0, Math.PI * 2);
      ctx.fill();

      // 1. Outer rotating Icosahedron wireframe
      const icoProj = ICO_VERTS.map((v) =>
        project(rotatePoint(v, 0.35 + pointerY + angle * 0.22, angle * 0.45 + pointerX, 0.12)),
      );
      ctx.lineWidth = 1;
      for (const [a, b] of ICO_EDGES) {
        const p1 = icoProj[a];
        const p2 = icoProj[b];
        const depthAlpha = Math.max(0.08, Math.min(0.38, (p1[2] + p2[2] + 4) * 0.045));
        ctx.strokeStyle = `rgba(20, 184, 166, ${depthAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(p1[0], p1[1]);
        ctx.lineTo(p2[0], p2[1]);
        ctx.stroke();
      }

      // 2. Inner counter-rotating beveled Cube edges
      const cubeProj = CUBE_VERTS.map((v) =>
        project(rotatePoint(v, -angle * 0.35 + pointerY, -angle * 0.52 + pointerX, 0.4)),
      );
      ctx.lineWidth = 1.25;
      for (const [a, b] of CUBE_EDGES) {
        const p1 = cubeProj[a];
        const p2 = cubeProj[b];
        const depthAlpha = Math.max(0.18, Math.min(0.62, (p1[2] + p2[2] + 3) * 0.09));
        ctx.strokeStyle = `rgba(94, 234, 212, ${depthAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(p1[0], p1[1]);
        ctx.lineTo(p2[0], p2[1]);
        ctx.stroke();
      }

      // 3. Orbital equatorial particle halo ring
      for (const p of ringParticles) {
        const vx = Math.cos(p.theta + angle * 0.65) * p.radius;
        const vz = Math.sin(p.theta + angle * 0.65) * p.radius;
        const proj = project(rotatePoint([vx, p.yOffset, vz], 0.42 + pointerY, pointerX, -0.22));
        const alpha = Math.max(0.15, Math.min(0.85, (proj[2] + 2.6) * 0.17));
        ctx.fillStyle = `rgba(94, 234, 212, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(proj[0], proj[1], p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) {
        angle += 0.009;
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    resize();
    drawFrame();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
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
