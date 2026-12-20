'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

export type BalloonProject = {
  id: string;
  title: string;
  discipline: string;
};

type PatternKind = 'dots' | 'stripes' | 'stars' | 'waves' | 'rings' | 'check';
type FaceKind = 'happy' | 'wink' | 'sparkle';

type Palette = {
  top: string;
  mid: string;
  bottom: string;
  glow: string;
  particle: string;
  ribbon: string;
};

const PALETTES: Palette[] = [
  {
    top: '#ff9ebb',
    mid: '#ff4d8d',
    bottom: '#be185d',
    glow: 'rgba(255, 77, 141, 0.48)',
    particle: '#ff7eb6',
    ribbon: '#fda4af',
  },
  {
    top: '#fde047',
    mid: '#f97316',
    bottom: '#c2410c',
    glow: 'rgba(249, 115, 22, 0.48)',
    particle: '#fde047',
    ribbon: '#fed7aa',
  },
  {
    top: '#67e8f9',
    mid: '#0ea5e9',
    bottom: '#1d4ed8',
    glow: 'rgba(14, 165, 233, 0.48)',
    particle: '#67e8f9',
    ribbon: '#bae6fd',
  },
  {
    top: '#86efac',
    mid: '#10b981',
    bottom: '#047857',
    glow: 'rgba(16, 185, 129, 0.48)',
    particle: '#6ee7b7',
    ribbon: '#a7f3d0',
  },
  {
    top: '#e879f9',
    mid: '#9333ea',
    bottom: '#581c87',
    glow: 'rgba(168, 85, 247, 0.48)',
    particle: '#e879f9',
    ribbon: '#f5d0fe',
  },
  {
    top: '#a3e635',
    mid: '#16a34a',
    bottom: '#14532d',
    glow: 'rgba(132, 204, 22, 0.45)',
    particle: '#bef264',
    ribbon: '#d9f99d',
  },
  {
    top: '#fda4af',
    mid: '#f43f5e',
    bottom: '#9f1239',
    glow: 'rgba(244, 63, 94, 0.48)',
    particle: '#fda4af',
    ribbon: '#fecdd3',
  },
  {
    top: '#c4b5fd',
    mid: '#6366f1',
    bottom: '#3730a3',
    glow: 'rgba(99, 102, 241, 0.48)',
    particle: '#a5b4fc',
    ribbon: '#ddd6fe',
  },
];

const PATTERNS: PatternKind[] = ['dots', 'stripes', 'stars', 'waves', 'rings', 'check'];
const FACES: FaceKind[] = ['happy', 'wink', 'sparkle'];

const FALLBACK_PROJECTS: BalloonProject[] = [
  { id: 'eee-01', title: 'Power Grid Stability with Physics-Informed AI', discipline: 'EEE' },
  { id: 'cs-07', title: 'Computer Vision & Model Generalization', discipline: 'CS' },
  { id: 'civil-22', title: 'Structural Health Monitoring', discipline: 'Civil' },
  { id: 'ece-01', title: 'MIMO Channel Estimation Simulation', discipline: 'ECE' },
  { id: 'mechanical-02', title: 'Robot Kinematics & Grasp Geometry', discipline: 'Mechanical' },
  { id: 'healthcare-01', title: 'Clinical Risk Modelling & Validation', discipline: 'Healthcare' },
  { id: 'agriculture-01', title: 'Crop Yield Forecasting Pipeline', discipline: 'Agriculture' },
  { id: 'business-01', title: 'Demand Forecasting & Elasticity', discipline: 'Business' },
];

const TARGET_BALLOONS = 6;
const RADIUS_DESKTOP = 48;
const RADIUS_MOBILE = 40;
const BLAST_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

type ActiveBalloon = {
  uid: number;
  project: BalloonProject;
  palette: Palette;
  pattern: PatternKind;
  face: FaceKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  ttl: number; // 20–25 seconds
  tilt: number;
  paused: boolean;
  blasting: boolean;
  bumpedUntil: number;
};

export function HeroBalloons({ projects }: { projects: BalloonProject[] }) {
  const router = useRouter();
  const pool = projects.length ? projects : FALLBACK_PROJECTS;

  const layerRef = useRef<HTMLDivElement | null>(null);
  const sizeRef = useRef({ width: 1200, height: 520 });
  const cursorRef = useRef(0);
  const uidRef = useRef(1);
  const itemsRef = useRef<ActiveBalloon[]>([]);
  const [, setTick] = useState(0);

  function nextProject(): BalloonProject {
    const p = pool[cursorRef.current % pool.length];
    cursorRef.current += 1;
    return p;
  }

  function spawnFromEdge(edgeIndex: number, initialPlacement = false): ActiveBalloon {
    const uid = uidRef.current++;
    const project = nextProject();
    const palette = PALETTES[(uid - 1) % PALETTES.length];
    const pattern = PATTERNS[(uid - 1) % PATTERNS.length];
    const face = FACES[(uid - 1) % FACES.length];
    const { width, height } = sizeRef.current;
    const r = width < 640 ? RADIUS_MOBILE : RADIUS_DESKTOP;
    const speed = 48 + Math.random() * 28;
    const ttl = 20 + Math.random() * 5; // 20–25 seconds on display

    if (initialPlacement) {
      const slot = (uid - 1) % TARGET_BALLOONS;
      const x = Math.max(r + 12, Math.min(width - r - 12, ((slot + 0.5) / TARGET_BALLOONS) * width));
      const y = Math.max(r + 14, Math.min(height - r - 48, height * (0.2 + ((slot * 31) % 55) / 100)));
      const angle = Math.random() * Math.PI * 2;
      return {
        uid,
        project,
        palette,
        pattern,
        face,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        age: (slot * 3.1) % 12,
        ttl,
        tilt: 0,
        paused: false,
        blasting: false,
        bumpedUntil: 0,
      };
    }

    const edge = edgeIndex % 4;
    let x = width * 0.5;
    let y = height * 0.5;
    let vx = 0;
    let vy = 0;

    if (edge === 0) {
      x = -r;
      y = r + Math.random() * Math.max(80, height - r * 2 - 40);
      vx = speed;
      vy = (Math.random() - 0.5) * speed * 1.1;
    } else if (edge === 1) {
      x = width + r;
      y = r + Math.random() * Math.max(80, height - r * 2 - 40);
      vx = -speed;
      vy = (Math.random() - 0.5) * speed * 1.1;
    } else if (edge === 2) {
      x = r + Math.random() * Math.max(120, width - r * 2);
      y = height + r;
      vx = (Math.random() - 0.5) * speed * 1.2;
      vy = -speed;
    } else {
      x = r + Math.random() * Math.max(120, width - r * 2);
      y = -r;
      vx = (Math.random() - 0.5) * speed * 1.2;
      vy = speed;
    }

    return {
      uid,
      project,
      palette,
      pattern,
      face,
      x,
      y,
      vx,
      vy,
      age: 0,
      ttl,
      tilt: 0,
      paused: false,
      blasting: false,
      bumpedUntil: 0,
    };
  }

  useEffect(() => {
    const el = layerRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        sizeRef.current = { width: rect.width, height: rect.height };
      }
    }

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0 && entry.contentRect.height > 0) {
          sizeRef.current = {
            width: entry.contentRect.width,
            height: entry.contentRect.height,
          };
        }
      }
    });
    if (el) observer.observe(el);

    cursorRef.current = 0;
    itemsRef.current = Array.from({ length: TARGET_BALLOONS }, (_, i) =>
      spawnFromEdge(i, true)
    );
    setTick((t) => t + 1);

    let last = performance.now();
    let rafId = 0;

    function step(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const { width, height } = sizeRef.current;
      const r = width < 640 ? RADIUS_MOBILE : RADIUS_DESKTOP;
      const padX = r + 8;
      const padTop = r + 8;
      const padBottom = r + 40;
      const arr = itemsRef.current;

      for (let i = 0; i < arr.length; i++) {
        const b = arr[i];
        if (b.paused || b.blasting) continue;

        b.age += dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.tilt = Math.max(-10, Math.min(10, b.vx * 0.1));

        if (b.age < b.ttl) {
          if (b.x < padX && b.vx < 0 && b.age > 1.4) {
            b.x = padX;
            b.vx = Math.abs(b.vx);
            b.bumpedUntil = now + 260;
          } else if (b.x > width - padX && b.vx > 0 && b.age > 1.4) {
            b.x = width - padX;
            b.vx = -Math.abs(b.vx);
            b.bumpedUntil = now + 260;
          }
          if (b.y < padTop && b.vy < 0 && b.age > 1.4) {
            b.y = padTop;
            b.vy = Math.abs(b.vy);
            b.bumpedUntil = now + 260;
          } else if (b.y > height - padBottom && b.vy > 0 && b.age > 1.4) {
            b.y = height - padBottom;
            b.vy = -Math.abs(b.vy);
            b.bumpedUntil = now + 260;
          }
        } else {
          if (b.x < -r * 2 || b.x > width + r * 2 || b.y < -r * 2 || b.y > height + r * 2) {
            arr[i] = spawnFromEdge(b.uid, false);
          }
        }
      }

      const minDist = r * 2.04;
      for (let i = 0; i < arr.length; i++) {
        for (let j = i + 1; j < arr.length; j++) {
          const a = arr[i];
          const b = arr[j];
          if (a.blasting || b.blasting) continue;

          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);

          if (dist > 0.001 && dist < minDist) {
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = minDist - dist;

            if (!a.paused && !b.paused) {
              a.x -= nx * (overlap * 0.5);
              a.y -= ny * (overlap * 0.5);
              b.x += nx * (overlap * 0.5);
              b.y += ny * (overlap * 0.5);
            } else if (a.paused && !b.paused) {
              b.x += nx * overlap;
              b.y += ny * overlap;
            } else if (!a.paused && b.paused) {
              a.x -= nx * overlap;
              a.y -= ny * overlap;
            }

            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const velAlongNormal = rvx * nx + rvy * ny;

            if (velAlongNormal < 0) {
              const restitution = 0.96;
              if (!a.paused && !b.paused) {
                const impulse = (-(1 + restitution) * velAlongNormal) / 2;
                a.vx -= impulse * nx;
                a.vy -= impulse * ny;
                b.vx += impulse * nx;
                b.vy += impulse * ny;
              } else if (a.paused && !b.paused) {
                b.vx -= 2 * (b.vx * nx + b.vy * ny) * nx;
                b.vy -= 2 * (b.vx * nx + b.vy * ny) * ny;
              } else if (!a.paused && b.paused) {
                a.vx -= 2 * (a.vx * nx + a.vy * ny) * nx;
                a.vy -= 2 * (a.vx * nx + a.vy * ny) * ny;
              }
              a.bumpedUntil = now + 320;
              b.bumpedUntil = now + 320;
            }
          }
        }
      }

      setTick((t) => (t + 1) % 1_000_000);
      rafId = requestAnimationFrame(step);
    }

    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool.length]);

  function setPaused(uid: number, paused: boolean) {
    itemsRef.current = itemsRef.current.map((b) =>
      b.uid === uid && !b.blasting ? { ...b, paused } : b
    );
    setTick((t) => t + 1);
  }

  function handleBlast(balloon: ActiveBalloon) {
    if (balloon.blasting) return;
    const targetId = balloon.project.id;

    itemsRef.current = itemsRef.current.map((b) =>
      b.uid === balloon.uid ? { ...b, blasting: true, paused: true } : b
    );
    setTick((t) => t + 1);

    window.setTimeout(() => {
      itemsRef.current = itemsRef.current.map((b) =>
        b.uid === balloon.uid ? spawnFromEdge(b.uid, false) : b
      );
      router.push(`/projects/${targetId}`);
    }, 340);
  }

  const nowTs = typeof performance !== 'undefined' ? performance.now() : 0;

  return (
    <div ref={layerRef} className="hero-balloons-layer" aria-label="Floating project balloons">
      {itemsRef.current.map((b) => {
        const isBumping = !b.blasting && b.bumpedUntil > nowTs;
        return (
          <button
            key={b.uid}
            type="button"
            className={[
              'hero-balloon',
              `pattern-${b.pattern}`,
              `face-${b.face}`,
              b.paused ? 'is-paused' : '',
              isBumping ? 'is-bumping' : '',
              b.blasting ? 'is-blasting' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            style={
              {
                left: `${b.x}px`,
                top: `${b.y}px`,
                '--b-top': b.palette.top,
                '--b-mid': b.palette.mid,
                '--b-bottom': b.palette.bottom,
                '--b-glow': b.palette.glow,
                '--b-particle': b.palette.particle,
                '--b-ribbon': b.palette.ribbon,
                '--b-tilt': `${b.paused ? 0 : b.tilt}deg`,
              } as React.CSSProperties
            }
            aria-label={`Open project ${b.project.title} (${b.project.id.toUpperCase()})`}
            onPointerEnter={() => setPaused(b.uid, true)}
            onPointerLeave={() => setPaused(b.uid, false)}
            onTouchStart={() => setPaused(b.uid, true)}
            onFocus={() => setPaused(b.uid, true)}
            onBlur={() => setPaused(b.uid, false)}
            onClick={() => handleBlast(b)}
          >
            <span className="hero-balloon-body">
              <span className="hero-balloon-pattern" aria-hidden="true" />
              <span className="hero-balloon-shine" aria-hidden="true" />
              <span className="hero-balloon-sparkle" aria-hidden="true">
                {b.pattern === 'stars' ? '★' : b.pattern === 'waves' ? '✿' : '✦'}
              </span>
              <span className="hero-balloon-face" aria-hidden="true">
                <i className="eye left" />
                <i className="cheek left" />
                <i className="smile" />
                <i className="cheek right" />
                <i className="eye right" />
              </span>
              <span className="hero-balloon-code">{b.project.id.toUpperCase()}</span>
              <span className="hero-balloon-title">{b.project.title}</span>
              {b.paused && !b.blasting && (
                <span className="hero-balloon-hint">Click to open</span>
              )}
            </span>
            <span className="hero-balloon-knot" aria-hidden="true" />
            <svg className="hero-balloon-string" viewBox="0 0 18 32" aria-hidden="true">
              <path
                d="M9 0 C 14 8, 4 16, 11 24 C 14 28, 7 30, 9 32"
                fill="none"
                stroke={b.palette.ribbon}
                strokeOpacity="0.72"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>

            {b.blasting && (
              <span className="hero-blast-fx" aria-hidden="true">
                <span className="hero-blast-ring" />
                <span className="hero-blast-ring inner" />
                {BLAST_ANGLES.map((deg) => (
                  <span
                    key={deg}
                    className="hero-blast-spark"
                    style={{ '--angle': `${deg}deg` } as React.CSSProperties}
                  />
                ))}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
