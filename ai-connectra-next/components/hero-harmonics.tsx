'use client';

import { useEffect, useRef } from 'react';

type WaveSpec = {
  amp: number;
  freq: number;
  speed: number;
  phase: number;
  yOffset: number;
  color: string;
  glow: string;
  lineWidth: number;
  opacity: number;
  hasPulse?: boolean;
};

const WAVES: WaveSpec[] = [
  {
    amp: 0.19,
    freq: 1.85,
    speed: 0.42,
    phase: 0.0,
    yOffset: 0.56,
    color: '#2dd4bf',
    glow: 'rgba(45, 212, 191, 0.35)',
    lineWidth: 2,
    opacity: 0.65,
    hasPulse: true,
  },
  {
    amp: 0.14,
    freq: 2.35,
    speed: -0.32,
    phase: 1.4,
    yOffset: 0.54,
    color: '#10b981',
    glow: 'rgba(16, 185, 129, 0.25)',
    lineWidth: 1.5,
    opacity: 0.45,
  },
  {
    amp: 0.11,
    freq: 1.45,
    speed: 0.28,
    phase: 2.5,
    yOffset: 0.58,
    color: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.3)',
    lineWidth: 1.8,
    opacity: 0.55,
    hasPulse: true,
  },
  {
    amp: 0.08,
    freq: 2.8,
    speed: 0.5,
    phase: 4.1,
    yOffset: 0.53,
    color: '#fdba74',
    glow: 'rgba(253, 186, 116, 0.2)',
    lineWidth: 1.1,
    opacity: 0.32,
  },
  {
    amp: 0.22,
    freq: 1.2,
    speed: -0.22,
    phase: 3.2,
    yOffset: 0.6,
    color: '#5eead4',
    glow: 'rgba(94, 234, 212, 0.18)',
    lineWidth: 1.1,
    opacity: 0.28,
  },
];

export function HeroHarmonics() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let rafId = 0;
    const startTime = performance.now();

    function resize() {
      if (!canvas || !ctx) return;
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawGrid() {
      if (!ctx || width <= 0 || height <= 0) return;
      const step = 48;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;

      for (let x = step; x < width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = step; y < height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      const cx = Math.floor(width * 0.5);
      const cy = Math.floor(height * 0.55);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.beginPath();
      ctx.moveTo(0, cy);
      ctx.lineTo(width, cy);
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, height);
      ctx.stroke();

      const tickStep = 16;
      for (let x = tickStep; x < width; x += tickStep) {
        ctx.beginPath();
        ctx.moveTo(x, cy - 3);
        ctx.lineTo(x, cy + 3);
        ctx.stroke();
      }
      for (let y = tickStep; y < height; y += tickStep) {
        ctx.beginPath();
        ctx.moveTo(cx - 3, y);
        ctx.lineTo(cx + 3, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawFrame(now: number) {
      if (!ctx || width <= 0 || height <= 0) return;
      const t = (now - startTime) * 0.001;

      ctx.clearRect(0, 0, width, height);

      const glowRight = ctx.createRadialGradient(
        width * 0.8,
        height * 0.25,
        10,
        width * 0.8,
        height * 0.25,
        width * 0.45
      );
      glowRight.addColorStop(0, 'rgba(16, 185, 129, 0.16)');
      glowRight.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = glowRight;
      ctx.fillRect(0, 0, width, height);

      const glowLeft = ctx.createRadialGradient(
        width * 0.18,
        height * 0.78,
        10,
        width * 0.18,
        height * 0.78,
        width * 0.4
      );
      glowLeft.addColorStop(0, 'rgba(245, 158, 11, 0.12)');
      glowLeft.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = glowLeft;
      ctx.fillRect(0, 0, width, height);

      drawGrid();

      const segments = 120;
      for (const w of WAVES) {
        ctx.save();
        ctx.beginPath();
        const baseAmp = height * w.amp;
        const baseY = height * w.yOffset;

        for (let i = 0; i <= segments; i++) {
          const u = i / segments;
          const x = u * width;
          const envelope = Math.sin(u * Math.PI) * 0.75 + 0.25;
          const y =
            baseY +
            Math.sin(u * Math.PI * 2 * w.freq + t * w.speed + w.phase) * baseAmp * envelope +
            Math.cos(u * Math.PI * w.freq * 1.5 - t * w.speed * 0.6) * (baseAmp * 0.22);

          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.strokeStyle = w.color;
        ctx.globalAlpha = w.opacity;
        ctx.lineWidth = w.lineWidth;
        ctx.shadowColor = w.glow;
        ctx.shadowBlur = 14;
        ctx.stroke();

        ctx.lineTo(width, height);
        ctx.lineTo(0, height);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, baseY - baseAmp, 0, height);
        grad.addColorStop(0, w.glow);
        grad.addColorStop(1, 'rgba(22, 21, 19, 0)');
        ctx.fillStyle = grad;
        ctx.globalAlpha = w.opacity * 0.18;
        ctx.shadowBlur = 0;
        ctx.fill();

        if (w.hasPulse) {
          const uPulse = ((t * 0.08 + w.phase * 0.15) % 1 + 1) % 1;
          const px = uPulse * width;
          const envelope = Math.sin(uPulse * Math.PI) * 0.75 + 0.25;
          const py =
            baseY +
            Math.sin(uPulse * Math.PI * 2 * w.freq + t * w.speed + w.phase) *
              baseAmp *
              envelope +
            Math.cos(uPulse * Math.PI * w.freq * 1.5 - t * w.speed * 0.6) * (baseAmp * 0.22);

          ctx.globalAlpha = 0.9;
          ctx.fillStyle = w.color;
          ctx.shadowColor = w.color;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(px, py, 3, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    }

    resize();
    const observer = new ResizeObserver(() => {
      resize();
      if (reducedMotion) drawFrame(performance.now());
    });
    if (canvas.parentElement) observer.observe(canvas.parentElement);

    if (reducedMotion) {
      drawFrame(startTime);
    } else {
      rafId = requestAnimationFrame(drawFrame);
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-harmonics-canvas" aria-hidden="true" />;
}
