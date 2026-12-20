'use client';

import { useEffect, useRef } from 'react';

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  palette: 'teal' | 'orange';
};

const MAX_PARTICLES = 80;
const LINK_DISTANCE = 135;
const MOUSE_RADIUS = 140;

export function NeuralBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    const canvasEl: HTMLCanvasElement = canvas;
    const ctx: CanvasRenderingContext2D = context;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;
    let isDark = document.documentElement.dataset.theme === 'dark';
    let width = 0;
    let height = 0;
    let rafId = 0;
    let particles: Particle[] = [];
    const mouse: { x: number | null; y: number | null } = { x: null, y: null };

    function initParticles() {
      const targetCount = Math.min(
        Math.max(Math.floor((width * height) / 16000), 24),
        MAX_PARTICLES,
      );
      particles = Array.from({ length: targetCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.55,
        vy: (Math.random() - 0.5) * 0.55,
        radius: Math.random() * 1.9 + 1.2,
        palette: Math.random() > 0.35 ? 'teal' : 'orange',
      }));
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvasEl.width = Math.floor(width * dpr);
      canvasEl.height = Math.floor(height * dpr);
      canvasEl.style.width = `${width}px`;
      canvasEl.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initParticles();
      if (reducedMotion) renderFrame(false);
    }

    function renderFrame(advance: boolean) {
      ctx.clearRect(0, 0, width, height);

      const tealDot = isDark
        ? 'rgba(45, 212, 191, 0.65)'
        : 'rgba(15, 118, 110, 0.55)';
      const orangeDot = isDark
        ? 'rgba(251, 146, 60, 0.55)'
        : 'rgba(234, 88, 12, 0.45)';
      const lineRgb = isDark ? '45, 212, 191' : '15, 118, 110';
      const maxLineAlpha = isDark ? 0.18 : 0.14;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (advance) {
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < 0) {
            p.x = 0;
            p.vx *= -1;
          } else if (p.x > width) {
            p.x = width;
            p.vx *= -1;
          }
          if (p.y < 0) {
            p.y = 0;
            p.vy *= -1;
          } else if (p.y > height) {
            p.y = height;
            p.vy *= -1;
          }

          if (mouse.x !== null && mouse.y !== null) {
            const dx = mouse.x - p.x;
            const dy = mouse.y - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 0 && dist < MOUSE_RADIUS) {
              const force = (MOUSE_RADIUS - dist) / MOUSE_RADIUS;
              p.x -= (dx / dist) * force * 2.4;
              p.y -= (dy / dist) * force * 2.4;
            }
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.palette === 'teal' ? tealDot : orangeDot;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < LINK_DISTANCE) {
            const strength = 1 - dist / LINK_DISTANCE;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(${lineRgb}, ${(strength * maxLineAlpha).toFixed(3)})`;
            ctx.lineWidth = strength;
            ctx.stroke();
          }
        }
      }
    }

    function loop() {
      renderFrame(true);
      rafId = window.requestAnimationFrame(loop);
    }

    function startOrStop() {
      window.cancelAnimationFrame(rafId);
      if (reducedMotion) {
        renderFrame(false);
      } else {
        rafId = window.requestAnimationFrame(loop);
      }
    }

    function handleMouseMove(e: MouseEvent) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }

    function handleMouseLeave() {
      mouse.x = null;
      mouse.y = null;
    }

    function handleMotionChange(e: MediaQueryListEvent) {
      reducedMotion = e.matches;
      startOrStop();
    }

    const themeObserver = new MutationObserver(() => {
      isDark = document.documentElement.dataset.theme === 'dark';
      if (reducedMotion) renderFrame(false);
    });

    resize();
    startOrStop();

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    motionQuery.addEventListener('change', handleMotionChange);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      motionQuery.removeEventListener('change', handleMotionChange);
      themeObserver.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="neural-mesh-bg" aria-hidden="true" />;
}
