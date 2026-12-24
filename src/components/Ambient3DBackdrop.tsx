import { useEffect, useRef } from 'react';

interface Particle3D {
  angle: number;
  radius: number;
  yOffset: number;
  size: number;
  speed: number;
  opacity: number;
  hue: 'gold' | 'amber' | 'ivory';
}

interface ProjectedPoint {
  x: number;
  y: number;
  scale: number;
  alpha: number;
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
    let smoothX = 0;
    let smoothY = 0;
    let scrollShift = 0;

    const particleCount = 74;
    const particles: Particle3D[] = Array.from({ length: particleCount }, (_, i) => ({
      angle: (i / particleCount) * Math.PI * 2 + Math.random() * 0.4,
      radius: 140 + Math.random() * 340,
      yOffset: (Math.random() - 0.5) * 290,
      size: 1.3 + Math.random() * 2.9,
      speed: 0.0016 + Math.random() * 0.0026,
      opacity: 0.25 + Math.random() * 0.65,
      hue: i % 5 === 0 ? 'ivory' : i % 3 === 0 ? 'amber' : 'gold',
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

    const onScroll = () => {
      scrollShift = Math.min(120, window.scrollY * 0.22);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    let rot = 0;
    const render = () => {
      smoothX += (pointerX - smoothX) * 0.06;
      smoothY += (pointerY - smoothY) * 0.06;

      ctx.clearRect(0, 0, width, height);
      const cx = width * (width < 768 ? 0.52 : 0.68) + smoothX * 26;
      const cy = height * 0.5 + smoothY * 18 - scrollShift * 0.35;
      const fov = 560;

      // Ambient warm radial core glow
      const coreGlow = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.min(width * 0.45, 360));
      coreGlow.addColorStop(0, 'rgba(255, 193, 7, 0.16)');
      coreGlow.addColorStop(0.45, 'rgba(232, 150, 17, 0.06)');
      coreGlow.addColorStop(1, 'rgba(255, 193, 7, 0)');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.min(width * 0.45, 360), 0, Math.PI * 2);
      ctx.fill();

      // Tilted layered orbital ribbons
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.2 + smoothX * 0.06 + Math.sin(rot * 1.4) * 0.04);
      ctx.strokeStyle = 'rgba(255, 193, 7, 0.22)';
      ctx.lineWidth = 1.25;
      ctx.setLineDash([12, 8]);
      ctx.lineDashOffset = -rot * 90;
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.min(width * 0.32, 315), 88, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(255, 229, 127, 0.11)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 14, Math.min(width * 0.25, 245), 64, 0.28 + Math.cos(rot) * 0.08, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(214, 32, 24, 0.14)';
      ctx.beginPath();
      ctx.ellipse(0, -10, Math.min(width * 0.21, 195), 50, -0.32, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const projected: ProjectedPoint[] = [];

      // 3D depth-projected golden particles
      for (const p of particles) {
        if (!prefersReduced) {
          p.angle += p.speed;
        }
        const cosA = Math.cos(p.angle + rot);
        const sinA = Math.sin(p.angle + rot);
        const x3d = cosA * p.radius;
        const z3d = sinA * p.radius + 320;
        const y3d = p.yOffset + Math.sin(p.angle * 2.2) * 18;

        const scale = fov / Math.max(80, fov + z3d);
        const x2d = cx + x3d * scale;
        const y2d = cy + y3d * scale;
        const r = p.size * scale * 1.5;
        const alpha = p.opacity * Math.min(1, scale * 1.3);

        projected.push({ x: x2d, y: y2d, scale, alpha });

        const grad = ctx.createRadialGradient(x2d, y2d, 0, x2d, y2d, r * 3);
        if (p.hue === 'ivory') {
          grad.addColorStop(0, `rgba(255, 250, 232, ${alpha.toFixed(3)})`);
          grad.addColorStop(0.5, `rgba(255, 213, 79, ${(alpha * 0.35).toFixed(3)})`);
        } else if (p.hue === 'amber') {
          grad.addColorStop(0, `rgba(255, 179, 0, ${alpha.toFixed(3)})`);
          grad.addColorStop(0.5, `rgba(214, 32, 24, ${(alpha * 0.25).toFixed(3)})`);
        } else {
          grad.addColorStop(0, `rgba(255, 232, 130, ${alpha.toFixed(3)})`);
          grad.addColorStop(0.5, `rgba(255, 193, 7, ${(alpha * 0.42).toFixed(3)})`);
        }
        grad.addColorStop(1, 'rgba(255, 193, 7, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x2d, y2d, r * 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle constellation threads between nearby foreground particles
      ctx.lineWidth = 0.7;
      for (let i = 0; i < projected.length; i++) {
        const a = projected[i];
        if (a.scale < 0.56) continue;
        for (let j = i + 1; j < projected.length; j++) {
          const b = projected[j];
          if (b.scale < 0.56) continue;
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 7400) {
            const lineAlpha = (1 - distSq / 7400) * 0.14;
            ctx.strokeStyle = `rgba(255, 193, 7, ${lineAlpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      if (!prefersReduced) {
        rot += 0.0014;
        rafId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', onScroll);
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
