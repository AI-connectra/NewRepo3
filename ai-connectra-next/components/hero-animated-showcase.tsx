'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import showcaseData from '@/content/hero-showcase.json';

type ShowcaseStep = {
  title: string;
  heading: string;
  bullets: [string, string];
  example: string;
  story: string;
};

type ShowcaseProject = {
  id: number;
  field: string;
  line1: string;
  line2: string;
  title: string;
  desc: string;
  howToTest: string;
  image: string | null;
  steps: ShowcaseStep[];
};

type MotionProfile = 'aerial' | 'wave' | 'radar' | 'scan' | 'graph';
type DroneViewMode = 'fpv' | 'ndvi' | 'aerial';

const PROJECTS = showcaseData as ShowcaseProject[];
const TOTAL = PROJECTS.length;
const STEP_TITLES = ['Input', 'Analysis', 'Result'] as const;
const DRONE_MODES: { id: DroneViewMode; label: string }[] = [
  { id: 'fpv', label: 'FPV' },
  { id: 'ndvi', label: 'NDVI Map' },
  { id: 'aerial', label: 'Aerial' },
];

const pad2 = (i: number) => String(i + 1).padStart(2, '0');

function getMotionProfile(projectIndex: number): MotionProfile {
  if (projectIndex === 0) return 'aerial';
  if (projectIndex === 19) return 'graph';
  if ([4, 5, 8, 14, 15].includes(projectIndex)) return 'radar';
  if ([1, 3, 7, 11, 16, 18].includes(projectIndex)) return 'wave';
  return 'scan';
}

function getModalityLabel(
  projectIndex: number,
  droneMode: DroneViewMode,
): string {
  if (projectIndex === 0) {
    if (droneMode === 'fpv') return 'Live FPV Flight';
    if (droneMode === 'ndvi') return 'NDVI Orthomosaic';
    return 'Aerial Scan Cone';
  }
  if (projectIndex === 19) return 'Knowledge Graph';
  if ([4, 5, 8, 14, 15].includes(projectIndex)) return 'Radar / Signal Lock';
  if ([1, 3, 7, 11, 16, 18].includes(projectIndex)) return 'Live Waveform';
  return 'Inspection Scan';
}

function defaultDroneModeForStep(step: number): DroneViewMode {
  if (step === 0) return 'fpv';
  if (step === 1) return 'ndvi';
  return 'aerial';
}

function drawDroneFpv(
  c: CanvasRenderingContext2D,
  step: number,
  t: number,
) {
  const { sin, cos } = Math;
  const teal = '#55ffdc';
  const orange = '#ff8a40';

  const bank = 0.08 * sin(t * 0.9);
  const pitch = 16 * sin(t * 1.15);
  const horizonY = 395 + pitch;
  const vanishX = 500 + 55 * sin(t * 0.65);

  c.save();
  // Subtle banking camera roll around center
  c.translate(500, 500);
  c.rotate(bank);
  c.translate(-500, -500);

  // Dark atmospheric horizon band
  const sky = c.createLinearGradient(0, 120, 0, horizonY);
  sky.addColorStop(0, 'rgba(3, 24, 19, 0.2)');
  sky.addColorStop(1, 'rgba(20, 110, 88, 0.28)');
  c.fillStyle = sky;
  c.fillRect(0, 0, 1000, horizonY);

  // Perspective crop-row flight corridor rushing past the camera
  const rows = 14;
  for (let i = -rows; i <= rows; i++) {
    const spread = i * 86;
    const isRow7 = i === 1 || i === 2;
    c.beginPath();
    c.moveTo(vanishX + spread * 0.05, horizonY);
    c.lineTo(vanishX + spread, 1020);
    c.strokeStyle = isRow7 ? 'rgba(255, 138, 64, 0.42)' : 'rgba(85, 255, 220, 0.22)';
    c.lineWidth = isRow7 ? 2.1 : 1.1;
    c.stroke();
  }

  // Forward-moving distance rungs (simulates high-speed forward flight)
  const depthCount = 12;
  for (let k = 0; k < depthCount; k++) {
    const p = ((k / depthCount) + t * 0.42) % 1;
    const eased = p * p; // exponential perspective speed-up
    const ry = horizonY + eased * (1010 - horizonY);
    c.beginPath();
    c.moveTo(0, ry);
    c.lineTo(1000, ry);
    c.strokeStyle = `rgba(85, 255, 220, ${(0.08 + eased * 0.34).toFixed(3)})`;
    c.lineWidth = 0.8 + eased * 1.4;
    c.stroke();

    // Sweeping target marker moving toward camera inside Row 7 corridor
    if (k % 4 === 1 && p > 0.28 && p < 0.92) {
      const mx = vanishX + (125 * (0.05 + eased * 0.95));
      const sz = 10 + eased * 28;
      c.save();
      c.strokeStyle = orange;
      c.lineWidth = 2.2;
      c.globalAlpha = Math.min(1, (p - 0.25) * 2.2);
      for (const a of [-1, 1]) {
        for (const b of [-1, 1]) {
          c.beginPath();
          c.moveTo(mx + a * sz, ry + b * sz * 0.45);
          c.lineTo(mx + a * sz, ry + b * sz);
          c.lineTo(mx + a * sz * 0.45, ry + b * sz);
          c.stroke();
        }
      }
      c.fillStyle = orange;
      c.fillRect(mx - 3, ry - 3, 6, 6);
      c.restore();
    }
  }

  // Horizon line
  c.beginPath();
  c.moveTo(110, horizonY);
  c.lineTo(890, horizonY);
  c.strokeStyle = 'rgba(85, 255, 220, 0.38)';
  c.setLineDash([12, 10]);
  c.lineWidth = 1.4;
  c.stroke();
  c.setLineDash([]);

  // Minimal FPV pitch ladder ticks
  for (const offset of [-90, -45, 45, 90]) {
    const py = horizonY + offset;
    c.strokeStyle = 'rgba(172, 251, 239, 0.48)';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(310, py);
    c.lineTo(352, py);
    c.moveTo(648, py);
    c.lineTo(690, py);
    c.stroke();
  }

  // Center FPV flight-vector reticle
  const rx = 500 + 18 * cos(t * 1.1);
  const ry = horizonY + 8 * sin(t * 1.3);
  c.strokeStyle = teal;
  c.lineWidth = 2;
  c.shadowBlur = 10;
  c.shadowColor = teal;
  c.beginPath();
  c.arc(rx, ry, 24, 0, Math.PI * 2);
  c.stroke();
  c.beginPath();
  c.moveTo(rx - 44, ry);
  c.lineTo(rx - 28, ry);
  c.moveTo(rx + 28, ry);
  c.lineTo(rx + 44, ry);
  c.moveTo(rx, ry - 40);
  c.lineTo(rx, ry - 26);
  c.stroke();
  c.fillStyle = orange;
  c.beginPath();
  c.arc(rx, ry, 3.5, 0, Math.PI * 2);
  c.fill();
  c.restore();

  // Fixed cockpit telemetry HUD overlay
  const alt = (18.2 + 0.6 * sin(t * 1.3)).toFixed(1);
  const spd = (6.4 + 0.3 * cos(t * 0.8)).toFixed(1);
  const hdg = String(Math.round(74 + 4 * sin(t * 0.65))).padStart(3, '0');
  const ndvi = step === 0 ? 'SCAN' : step === 1 ? '0.33' : 'ALERT';

  c.save();
  c.fillStyle = 'rgba(4, 22, 18, 0.78)';
  c.strokeStyle = 'rgba(85, 255, 220, 0.42)';
  c.lineWidth = 1.4;
  c.fillRect(190, 210, 178, 42);
  c.strokeRect(190, 210, 178, 42);
  c.fillRect(632, 210, 178, 42);
  c.strokeRect(632, 210, 178, 42);

  c.font = 'bold 16px monospace';
  c.fillStyle = teal;
  c.fillText(`ALT ${alt}m`, 206, 237);
  c.fillText(`HDG ${hdg}°`, 648, 237);

  c.fillRect(365, 735, 270, 44);
  c.strokeRect(365, 735, 270, 44);
  c.fillStyle = step === 2 ? orange : teal;
  c.textAlign = 'center';
  c.fillText(`FPV · SPD ${spd}m/s · ${ndvi}`, 500, 763);

  // Corner viewfinder brackets
  c.strokeStyle = 'rgba(85, 255, 220, 0.52)';
  c.lineWidth = 2.4;
  for (const [cx, cy, sx, sy] of [
    [160, 180, 1, 1],
    [840, 180, -1, 1],
    [160, 810, 1, -1],
    [840, 810, -1, -1],
  ]) {
    c.beginPath();
    c.moveTo(cx + sx * 36, cy);
    c.lineTo(cx, cy);
    c.lineTo(cx, cy + sy * 36);
    c.stroke();
  }
  c.restore();
}

function drawDroneNdvi(
  c: CanvasRenderingContext2D,
  step: number,
  t: number,
) {
  const teal = '#55ffdc';
  const orange = '#ff8a40';

  const cols = 8;
  const rows = 8;
  const size = 56;
  const startX = 500 - (cols * size) / 2;
  const startY = 470 - (rows * size) / 2;
  const scanY = startY + ((t * 115) % (rows * size));

  c.save();
  // Frame behind orthomosaic grid
  c.fillStyle = 'rgba(3, 22, 18, 0.65)';
  c.strokeStyle = 'rgba(85, 255, 220, 0.38)';
  c.lineWidth = 1.6;
  c.fillRect(startX - 18, startY - 18, cols * size + 36, rows * size + 36);
  c.strokeRect(startX - 18, startY - 18, cols * size + 36, rows * size + 36);

  const stressed = new Set(['6-2', '6-3', '6-4', '5-3', '2-5']);
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const px = startX + col * size;
      const py = startY + r * size;
      const isAlert = stressed.has(`${r}-${col}`);
      const pulse = 0.72 + 0.28 * Math.sin(t * 2.8 + r + col * 0.5);
      const dist = Math.abs(py + size / 2 - scanY);
      const lit = Math.max(0.28, 1 - dist / 160);

      if (isAlert) {
        c.fillStyle = `rgba(255, 138, 64, ${(0.34 + 0.35 * pulse * lit).toFixed(3)})`;
        c.strokeStyle = `rgba(255, 168, 102, ${(0.65 + 0.3 * lit).toFixed(3)})`;
      } else {
        const health = 0.16 + ((r * 3 + col * 5) % 4) * 0.06;
        c.fillStyle = `rgba(45, 212, 191, ${(health * (0.65 + lit * 0.6)).toFixed(3)})`;
        c.strokeStyle = 'rgba(85, 255, 220, 0.24)';
      }

      c.fillRect(px + 2, py + 2, size - 4, size - 4);
      c.lineWidth = isAlert ? 1.8 : 1;
      c.strokeRect(px + 2, py + 2, size - 4, size - 4);
    }
  }

  // Sweeping multispectral scan bar
  const grad = c.createLinearGradient(0, scanY - 56, 0, scanY);
  grad.addColorStop(0, 'rgba(85, 255, 220, 0)');
  grad.addColorStop(1, 'rgba(85, 255, 220, 0.45)');
  c.fillStyle = grad;
  c.fillRect(startX, scanY - 56, cols * size, 56);
  c.strokeStyle = teal;
  c.lineWidth = 2.4;
  c.shadowBlur = 12;
  c.shadowColor = teal;
  c.beginPath();
  c.moveTo(startX - 8, scanY);
  c.lineTo(startX + cols * size + 8, scanY);
  c.stroke();

  // Locked Row 7 indicator badge
  c.shadowBlur = 0;
  c.fillStyle = 'rgba(5, 28, 22, 0.92)';
  c.strokeStyle = orange;
  c.lineWidth = 1.6;
  c.fillRect(startX + 112, startY + 6 * size - 4, 215, 38);
  c.strokeRect(startX + 112, startY + 6 * size - 4, 215, 38);
  c.font = 'bold 16px monospace';
  c.fillStyle = orange;
  c.textAlign = 'center';
  c.fillText(step >= 1 ? 'ROW 7 · NDVI 0.33' : 'SCANNING GRID…', startX + 220, startY + 6 * size + 21);

  // Legend pill top-right of map
  c.fillStyle = 'rgba(4, 20, 16, 0.85)';
  c.strokeStyle = 'rgba(85, 255, 220, 0.38)';
  c.fillRect(startX, startY - 64, 240, 34);
  c.strokeRect(startX, startY - 64, 240, 34);
  c.fillStyle = teal;
  c.fillRect(startX + 14, startY - 53, 12, 12);
  c.fillStyle = '#e0eae6';
  c.font = 'bold 13px monospace';
  c.textAlign = 'left';
  c.fillText('0.68 OK', startX + 34, startY - 42);
  c.fillStyle = orange;
  c.fillRect(startX + 118, startY - 53, 12, 12);
  c.fillStyle = '#fff1e9';
  c.fillText('0.33 CHECK', startX + 138, startY - 42);

  c.restore();
}

function drawSceneOverlay(
  c: CanvasRenderingContext2D,
  n: number,
  step: number,
  t: number,
  elapsed: number,
  duration: number,
  droneMode: DroneViewMode,
) {
  const { sin, cos, PI } = Math;
  const teal = '#55ffdc';
  const orange = '#ff8a40';

  const drawLine = (points: [number, number][], color = teal, w = 2) => {
    c.beginPath();
    points.forEach((p, idx) => (idx === 0 ? c.moveTo(p[0], p[1]) : c.lineTo(p[0], p[1])));
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  };

  const drawRing = (x: number, y: number, r: number, h = r) => {
    c.beginPath();
    c.ellipse(x, y, r, h, 0, 0, PI * 2);
    c.strokeStyle = teal;
    c.lineWidth = 2;
    c.stroke();
  };

  const drawMark = (x: number, y: number, r: number) => {
    for (const a of [-1, 1]) {
      for (const b of [-1, 1]) {
        drawLine(
          [
            [x + a * r, y + b * r * 0.43],
            [x + a * r, y + b * r],
            [x + a * r * 0.43, y + b * r],
          ],
          orange,
          2.6,
        );
      }
    }
    c.fillStyle = orange;
    c.fillRect(x - 3, y - 3, 6, 6);
  };

  c.clearRect(0, 0, 1000, 1000);
  c.save();

  const x = 500 + 115 * sin(t * 1.4);
  const y = 710 + 25 * cos(t * 1.4);
  const u = (t % 3) / 3;

  if (n === 0) {
    if (droneMode === 'fpv') {
      drawDroneFpv(c, step, t);
    } else if (droneMode === 'ndvi') {
      drawDroneNdvi(c, step, t);
    } else {
      // Aerial mode: hovering quadcopter rotors + volumetric NDVI cone + markers
      for (const [a, b, r] of [
        [185, 241, 147],
        [845, 241, 147],
        [245, 365, 61],
        [775, 365, 61],
      ] as [number, number, number][]) {
        for (let j = 0; j < 2; j++) {
          const phase = t * 39 + j * PI;
          c.beginPath();
          c.ellipse(a, b, r, r * 0.115, 0, phase, phase + 1.3);
          c.strokeStyle = '#acfbef35';
          c.lineWidth = 2;
          c.stroke();
        }
      }
      const g = c.createLinearGradient(500, 450, 500, y);
      g.addColorStop(0, '#31ffe522');
      g.addColorStop(1, '#00ffca55');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(505, 453);
      c.lineTo(x - 185, y);
      c.ellipse(x, y, 185, 36, 0, PI, 0, true);
      c.fill();

      c.shadowBlur = 11;
      c.shadowColor = teal;
      drawRing(x, y, 185, 36);
      for (let i = -1; i <= 1.001; i += 0.2) {
        drawLine(
          [
            [505, 453],
            [x + 185 * i, y + 36 * Math.sqrt(Math.max(0, 1 - i * i))],
          ],
          '#68ffdc55',
          1.3,
        );
      }

      if (step === 2) {
        c.save();
        c.fillStyle = '#07251fe6';
        c.fillRect(420, 572, 182, 40);
        c.fillStyle = teal;
        c.font = 'bold 20px monospace';
        c.fillText('ROW 7  ·  0.33', 427, 599);
        c.restore();
      }
      for (const [a, b] of [
        [326, 689],
        [513, 751],
        [676, 688],
        [610, 621],
      ] as [number, number][]) {
        c.globalAlpha =
          step === 2 ? 0.85 + 0.15 * sin(t * 4) : Math.max(0.24, 1 - Math.abs(a - x) / 310);
        drawMark(a, b, 23);
      }
    }
  } else if ([4, 5, 8, 14, 15].includes(n)) {
    for (let j = 0; j < 4; j++) {
      const f = (u + j / 4) % 1;
      c.globalAlpha = 1 - f;
      drawRing(500, 470, 265 * f, n === 15 ? 95 * f : 265 * f);
      if (step === 2 && j === 1) {
        c.globalAlpha = 0.9;
        drawMark(500, 470, 45);
      }
    }
  } else if ([1, 3, 7, 11, 16, 18].includes(n)) {
    const pts: [number, number][] = [];
    for (let j = 0; j < 480; j++) {
      const z = (j + t * 95) % 145;
      pts.push([
        260 + j,
        590 +
          (n === 3
            ? 6 * sin(z * 0.12) -
              110 * Math.exp(-(((z - 70) / 4) ** 2)) +
              48 * Math.exp(-(((z - 79) / 5) ** 2))
            : 42 * sin(j * 0.022 + t) + 14 * sin(j * 0.06 + t) - j * 0.18),
      ]);
    }
    c.shadowBlur = 10;
    c.shadowColor = teal;
    drawLine(pts, teal, 3);
    if (step > 0) drawMark(pts[365][0], pts[365][1], step === 2 ? 20 : 12);
  } else if (n === 19) {
    const nodes: [number, number][] = Array.from({ length: 48 }, (_, j) => [
      500 + 270 * sin(j * 9 + t * 0.1),
      470 + 220 * cos(j * 4 + t * 0.23),
    ]);
    nodes.forEach(([a, b], i) => {
      for (const p of nodes.slice(i + 1)) {
        if (Math.hypot(p[0] - a, p[1] - b) < 128) drawLine([[a, b], p], '#83ffed66');
      }
      c.fillStyle = i % 5 ? teal : orange;
      c.beginPath();
      c.arc(a, b, 5 + 3 * sin(i + t), 0, PI * 2);
      c.fill();
    });
  } else {
    const v = 310 + (340 * (1 - cos(t * 1.45))) / 2;
    const g = c.createLinearGradient(0, v - 90, 0, v);
    g.addColorStop(0, '#1effcd00');
    g.addColorStop(1, '#1effcd44');
    c.fillStyle = g;
    c.fillRect(260, v - 90, 480, 90);
    drawLine(
      [
        [260, v],
        [740, v],
      ],
      teal,
      2,
    );
    for (let j = 0; j < step + 1; j++) {
      c.globalAlpha = Math.max(0.15, 1 - Math.abs(v - 365 - j * 100) / 220);
      drawMark(365 + ((j * 137 + n * 49) % 295), 365 + j * 100, 30 + j * 7);
    }
  }

  if (n === 4) {
    c.save();
    c.globalAlpha = 0.95 * Math.max(0, Math.min(1, (elapsed - duration + 4.5) * 2));
    const tag = ['STREET A  ·  800 m', 'PREDICTED  −108 dBm', 'MEASURED  −105 dBm'][step];
    c.font = 'bold 18px monospace';
    c.fillStyle = '#031512dc';
    c.fillRect(388, 590, 232, 45);
    c.fillStyle = step === 2 ? '#ffb580' : teal;
    c.textAlign = 'center';
    c.fillText(tag, 504, 619);
    c.restore();
  }

  c.restore();
}

export function HeroAnimatedShowcase() {
  const [n, setN] = useState(0);
  const [step, setStep] = useState(0);
  const [held, setHeld] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [replaySeed, setReplaySeed] = useState(0);
  const [introFlag, setIntroFlag] = useState(true);
  const [modalMode, setModalMode] = useState<'none' | 'all' | 'detail'>('none');
  const [manualDroneMode, setManualDroneMode] = useState<DroneViewMode | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const stepBarRefs = useRef<(HTMLElement | null)[]>([]);
  const stripBarRef = useRef<HTMLElement | null>(null);
  const touchStartX = useRef<number | null>(null);

  const activeDroneMode: DroneViewMode =
    manualDroneMode ?? defaultDroneModeForStep(step);

  const animRef = useRef({
    t: 0,
    elapsed: 0,
    duration: 10.5,
    last: 0,
    paused: false,
    held: false,
    modalOpen: false,
    n: 0,
    step: 0,
    droneMode: 'fpv' as DroneViewMode,
  });

  animRef.current.paused = paused;
  animRef.current.held = held;
  animRef.current.modalOpen = modalMode !== 'none';
  animRef.current.n = n;
  animRef.current.step = step;
  animRef.current.droneMode = activeDroneMode;

  const showProject = useCallback((nextIdx: number) => {
    const wrapped = ((nextIdx % TOTAL) + TOTAL) % TOTAL;
    setHeld(false);
    setIntroFlag(true);
    setManualDroneMode(null);
    setN(wrapped);
    setStep(0);
    setReplaySeed((v) => v + 1);
  }, []);

  const showStage = useCallback((nextStep: number, withIntro = false) => {
    setHeld(false);
    setIntroFlag(withIntro);
    setStep(nextStep);
    setReplaySeed((v) => v + 1);
  }, []);

  // Honor prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    if (mq.matches) setPaused(true);
    const onChange = (e: MediaQueryListEvent) => {
      setReduced(e.matches);
      if (e.matches) setPaused(true);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Native modal dialog sync
  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (modalMode !== 'none') {
      if (!dlg.open) dlg.showModal();
    } else if (dlg.open) {
      dlg.close();
    }
  }, [modalMode]);

  // Keyboard arrow navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (modalMode !== 'none') return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') showProject(n + 1);
      if (e.key === 'ArrowLeft') showProject(n - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalMode, n, showProject]);

  // Reset step timing and progress bars cleanly when switching project/step/mode
  useEffect(() => {
    const nextDuration = introFlag ? 10.5 : 8.0;
    animRef.current.elapsed = 0;
    animRef.current.duration = nextDuration;

    stepBarRefs.current.forEach((bar, j) => {
      if (bar) bar.style.width = j < step ? '100%' : '0%';
    });
    if (stripBarRef.current) {
      stripBarRef.current.style.width = `${(step * 100) / 3}%`;
    }

    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      drawSceneOverlay(
        ctx,
        n,
        step,
        animRef.current.t,
        0,
        nextDuration,
        activeDroneMode,
      );
    }
  }, [n, step, replaySeed, introFlag, activeDroneMode]);

  // Smooth 60fps canvas + progress loop
  useEffect(() => {
    let rafId = 0;
    const onVis = () => {
      animRef.current.last = 0;
    };
    document.addEventListener('visibilitychange', onVis);

    const loop = (now: number) => {
      const a = animRef.current;
      if (!a.paused && !document.hidden) {
        const dt = a.last ? Math.min(0.1, Math.max(0, (now - a.last) / 1000)) : 0;
        a.t += dt;
        if (!a.held && !a.modalOpen) {
          a.elapsed += dt;
          if (a.elapsed >= a.duration) {
            a.elapsed = 0;
            if (a.step === 2) {
              setIntroFlag(true);
              setManualDroneMode(null);
              setN((prev) => (prev + 1) % TOTAL);
              setStep(0);
              setReplaySeed((v) => v + 1);
            } else {
              setIntroFlag(false);
              setStep((prev) => prev + 1);
              setReplaySeed((v) => v + 1);
            }
          }
        }

        const ctx = canvasRef.current?.getContext('2d');
        if (ctx) {
          drawSceneOverlay(ctx, a.n, a.step, a.t, a.elapsed, a.duration, a.droneMode);
        }

        const ratio = Math.min(1, a.elapsed / a.duration);
        const activeStepBar = stepBarRefs.current[a.step];
        if (activeStepBar) {
          activeStepBar.style.width = `${ratio * 100}%`;
        }
        if (stripBarRef.current) {
          stripBarRef.current.style.width = `${((a.step + ratio) * 100) / 3}%`;
        }
      }
      a.last = now;
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  const currentProject = PROJECTS[n];
  const currentSlide = currentProject.steps[step];
  const motionProfile = getMotionProfile(n);
  const stageLabel = getModalityLabel(n, activeDroneMode);
  const groupStart = n - (n % 5);
  const stripItems = PROJECTS.slice(groupStart, groupStart + 5);
  const artBackground =
    currentProject.image === null
      ? 'radial-gradient(#166062, #031715)'
      : `url(${currentProject.image})`;
  const instantText = held || reduced;
  const introKey = `${n}-${introFlag ? replaySeed : 'static'}`;
  const slideKey = `${n}-${step}-${replaySeed}`;

  return (
    <section
      className="hs-hero"
      data-motion={motionProfile}
      data-intro={introFlag ? 'true' : 'false'}
      data-instant={instantText ? 'true' : undefined}
      aria-label="AI Connectra 20-project interactive showcase"
      onPointerMove={(e) => {
        if (reduced) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
        const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
        e.currentTarget.style.setProperty('--hs-px', `${(-nx * 18).toFixed(1)}px`);
        e.currentTarget.style.setProperty('--hs-py', `${(-ny * 12).toFixed(1)}px`);
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.setProperty('--hs-px', '0px');
        e.currentTarget.style.setProperty('--hs-py', '0px');
      }}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(dx) > 55) showProject(n - Math.sign(dx));
      }}
    >
      <div
        key={`art-${n}-${introFlag ? replaySeed : 'keep'}`}
        className="hs-art hs-enter"
        aria-hidden="true"
      >
        <div
          className="hs-art-img"
          style={{ backgroundImage: artBackground }}
        />
        <canvas ref={canvasRef} width={1000} height={1000} />
      </div>

      {/* Atmospheric anamorphic light sweep + subtle film grain */}
      <div className="hs-light-sweep" aria-hidden="true" />
      <div className="hs-film-grain" aria-hidden="true" />

      {/* Top-right stage badge + Crop mapping camera mode switcher */}
      <div className="hs-stage-top">
        {n === 0 && (
          <div className="hs-mode-switch" role="group" aria-label="Drone view mode">
            {DRONE_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={activeDroneMode === m.id}
                onClick={() => setManualDroneMode(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>
        )}
        <div className="hs-stage-badge" aria-hidden="true">
          <span className="hs-live-dot" />
          <span>{stageLabel}</span>
        </div>
      </div>

      <div className="hs-inner">
        <article className="hs-article">
          <div key={`head-${introKey}`} className="hs-headline-group">
            <h1 className="hs-h1">
              <span className="hs-line hs-seq hs-seq-l1">
                {currentProject.line1}
              </span>
              <span className="hs-line hs-seq hs-seq-l2">
                <em className="hs-em-sheen">{currentProject.line2}</em>
              </span>
            </h1>
          </div>

          {/* Unified walkthrough panel: tabs + calm readable step body */}
          <div className="hs-panel">
            <div
              key={`steps-${introKey}`}
              className="hs-panel-tabs"
              role="tablist"
              aria-label="Project walkthrough"
            >
              {STEP_TITLES.map((title, i) => (
                <button
                  key={title}
                  type="button"
                  role="tab"
                  className={`hs-seq hs-seq-step-${i + 1}`}
                  aria-selected={step === i}
                  aria-pressed={step === i}
                  onClick={() => showStage(i, false)}
                >
                  <span className="hs-tab-num">{pad2(i)}</span>
                  <span className="hs-tab-label">{title}</span>
                  <i
                    ref={(el) => {
                      stepBarRefs.current[i] = el;
                    }}
                  />
                </button>
              ))}
            </div>

            <div key={`slide-${slideKey}`} className="hs-panel-body">
              <h3 className="hs-seq hs-seq-h3">{currentSlide.heading}</h3>

              <ul className="hs-info-list">
                <li className="hs-seq hs-seq-b1">
                  <span className="hs-check-dot" aria-hidden="true" />
                  <span>{currentSlide.bullets[0]}</span>
                </li>
                <li className="hs-seq hs-seq-b2">
                  <span className="hs-check-dot" aria-hidden="true" />
                  <span>{currentSlide.bullets[1]}</span>
                </li>
              </ul>

              <div className="hs-example hs-seq hs-seq-ex">
                <span className="hs-ex-label">Example</span>
                <span className="hs-ex-value">{currentSlide.example}</span>
              </div>
            </div>
          </div>
        </article>

        <div className="hs-bottom">
          <div className="hs-footer">
            <div className="hs-controls">
              <button
                type="button"
                className="hs-circle"
                aria-label="Previous project"
                onClick={() => showProject(n - 1)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M21 12H3M10 5l-7 7 7 7" />
                </svg>
              </button>
              <button
                type="button"
                className="hs-circle"
                aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
                onClick={() => setPaused((prev) => !prev)}
              >
                {paused ? (
                  <svg viewBox="0 0 24 24" className="hs-fill" aria-hidden="true">
                    <path d="M7 4L20 12L7 20Z" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" className="hs-fill" aria-hidden="true">
                    <path d="M7 5h3v14H7zM14 5h3v14h-3z" />
                  </svg>
                )}
              </button>
              <button
                type="button"
                className="hs-circle"
                aria-label="Next project"
                onClick={() => showProject(n + 1)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 12H21M14 5l7 7-7 7" />
                </svg>
              </button>
              <span className="hs-footer-title">{currentProject.title}</span>
            </div>

            <div className="hs-util-group" aria-label="Showcase actions and playback controls">
              <button
                type="button"
                className="hs-util-btn"
                onClick={() => setModalMode('detail')}
              >
                Full process
              </button>
              <Link href="/projects" className="hs-util-btn">
                Explore catalog
              </Link>
              <button
                type="button"
                className="hs-util-btn"
                onClick={() => setModalMode('all')}
              >
                All 20 projects
              </button>
              <span className="hs-util-sep" aria-hidden="true" />
              <button
                type="button"
                className="hs-util-btn"
                onClick={() => setHeld((prev) => !prev)}
              >
                {held ? 'Resume' : 'Hold'}
              </button>
              <button
                type="button"
                className="hs-util-btn"
                onClick={() => showStage(step, step === 0)}
                aria-label="Replay section"
              >
                ↻ Replay
              </button>
            </div>
          </div>

          <div className="hs-strip">
            {stripItems.map((item) => {
              const isActive = item.id === n;
              const thumbBg =
                item.image === null
                  ? 'radial-gradient(#166062, #031715)'
                  : `url(${item.image})`;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={isActive ? 'active' : undefined}
                  aria-label={`${pad2(item.id)} ${item.title}`}
                  onClick={() => showProject(item.id)}
                >
                  <div
                    className="hs-thumb"
                    style={{ backgroundImage: thumbBg }}
                    aria-hidden="true"
                  />
                  <span className="hs-strip-copy">
                    <small>{pad2(item.id)}</small>
                    <strong>{item.title}</strong>
                  </span>
                  {isActive ? <i ref={stripBarRef} /> : <i />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className="hs-dialog"
        onClose={() => setModalMode('none')}
        onClick={(e) => {
          if (e.target === dialogRef.current) setModalMode('none');
        }}
      >
        <div className="hs-dialog-head">
          <h2>{modalMode === 'all' ? '20 project concepts' : currentProject.title}</h2>
          <button
            type="button"
            className="hs-circle"
            aria-label="Close"
            onClick={() => setModalMode('none')}
          >
            ✕
          </button>
        </div>

        {modalMode === 'all' && (
          <div className="hs-dialog-list">
            {PROJECTS.map((p) => {
              const thumbBg =
                p.image === null
                  ? 'radial-gradient(#166062, #031715)'
                  : `url(${p.image})`;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setModalMode('none');
                    showProject(p.id);
                  }}
                >
                  <div
                    className="hs-thumb"
                    style={{ backgroundImage: thumbBg }}
                    aria-hidden="true"
                  />
                  <span>
                    <small>{pad2(p.id)}</small>
                    {p.title}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {modalMode === 'detail' && (
          <div className="hs-dialog-detail">
            {currentProject.steps.map((st, idx) => (
              <div key={st.title} className="hs-detail-step">
                <small>
                  {pad2(idx)} · {st.title}
                </small>
                <h3>{st.heading}</h3>
                <p>
                  {st.story}
                  <br />
                  <span className="hs-detail-ex">Example · {st.example}</span>
                </p>
              </div>
            ))}
            <div className="hs-detail-step">
              <small>How to test it</small>
              <p>{currentProject.howToTest}</p>
            </div>
            <div className="hs-actions">
              <button
                type="button"
                className="hs-cta"
                onClick={() => {
                  setModalMode('none');
                  showProject(n + 1);
                }}
              >
                Next project →
              </button>
              <Link href="/projects" className="hs-catalog-link">
                Browse full catalog →
              </Link>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
