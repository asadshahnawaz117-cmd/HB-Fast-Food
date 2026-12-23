import { useEffect, useRef } from 'react';

interface Particle3D {
  angle: number;
  radius: number;
  yOffset: number;
  size: number;
  speed: number;
  opacity: number;
}

export function Ambient3DBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let pointerX = 0;
    let pointerY = 0;

    const particles: Particle3D[] = Array.from({ length: 68 }, (_, i) => ({
      angle: (i / 68) * Math.PI * 2 + Math.random() * 0.4,
      radius: 170 + Math.random() * 290,
      yOffset: (Math.random() - 0.5) * 260,
      size: 1.4 + Math.random() * 2.8,
      speed: 0.0018 + Math.random() * 0.0024,
      opacity: 0.25 + Math.random() * 0.65,
    }));

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMouseMove = (e: MouseEvent) => {
      pointerX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    let rot = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const cx = width * 0.68 + pointerX * 18;
      const cy = height * 0.5 + pointerY * 14;
      const fov = 560;

      // Subtle golden 3D tilted orbital ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.22 + pointerX * 0.04);
      ctx.strokeStyle = 'rgba(255, 193, 7, 0.14)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.min(width * 0.3, 300), 84, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 229, 127, 0.08)';
      ctx.beginPath();
      ctx.ellipse(0, 12, Math.min(width * 0.24, 235), 62, 0.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 3D depth-projected golden particles
      for (const p of particles) {
        if (!prefersReduced) {
          p.angle += p.speed;
        }
        const cosA = Math.cos(p.angle + rot);
        const sinA = Math.sin(p.angle + rot);
        const x3d = cosA * p.radius;
        const z3d = sinA * p.radius + 320;
        const y3d = p.yOffset + Math.sin(p.angle * 2) * 14;

        const scale = fov / Math.max(80, fov + z3d);
        const x2d = cx + x3d * scale;
        const y2d = cy + y3d * scale;
        const r = p.size * scale * 1.45;
        const alpha = p.opacity * Math.min(1, scale * 1.25);

        const grad = ctx.createRadialGradient(x2d, y2d, 0, x2d, y2d, r * 2.8);
        grad.addColorStop(0, `rgba(255, 232, 130, ${alpha.toFixed(3)})`);
        grad.addColorStop(0.5, `rgba(255, 193, 7, ${(alpha * 0.45).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(255, 193, 7, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x2d, y2d, r * 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) {
        rot += 0.0012;
        rafId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full z-[4]"
    />
  );
}
