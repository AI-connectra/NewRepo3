'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Icon } from '@/components/icon';

export type StarInfoItem = {
  uidKey: string;
  category: 'Project' | 'Discipline' | 'Academy' | 'Resource' | 'Research';
  badge: string;
  title: string;
  detail: string;
  href: string;
};

type StarPalette = {
  kind: 'gold' | 'aqua';
  core: string;
  mid: string;
  edge: string;
  glow: string;
  ray: string;
};

const STAR_PALETTES: StarPalette[] = [
  {
    kind: 'gold',
    core: '#ffffff',
    mid: '#fde047',
    edge: '#f59e0b',
    glow: 'rgba(250, 204, 21, 0.78)',
    ray: '#fef08a',
  },
  {
    kind: 'aqua',
    core: '#ffffff',
    mid: '#5eead4',
    edge: '#10b981',
    glow: 'rgba(45, 212, 191, 0.78)',
    ray: '#a7f3d0',
  },
  {
    kind: 'gold',
    core: '#ffffff',
    mid: '#fed7aa',
    edge: '#ea580c',
    glow: 'rgba(251, 146, 60, 0.75)',
    ray: '#fde68a',
  },
  {
    kind: 'aqua',
    core: '#ffffff',
    mid: '#67e8f9',
    edge: '#059669',
    glow: 'rgba(56, 189, 248, 0.75)',
    ray: '#99f6e4',
  },
];

const CATEGORY_ICON: Record<StarInfoItem['category'], string> = {
  Project: 'zap',
  Discipline: 'globe',
  Academy: 'book',
  Resource: 'database',
  Research: 'check',
};

const FALLBACK_ITEMS: StarInfoItem[] = [
  {
    uidKey: 'fb-1',
    category: 'Project',
    badge: 'EEE-01',
    title: 'Power Grid Stability AI',
    detail: 'Physics-informed neural baseline · Advanced',
    href: '/projects/eee-01',
  },
  {
    uidKey: 'fb-2',
    category: 'Academy',
    badge: 'Stage 01',
    title: 'Academy Foundations',
    detail: 'Python & scientific computation track',
    href: '/academy#python',
  },
  {
    uidKey: 'fb-3',
    category: 'Resource',
    badge: 'Library',
    title: 'Dataset Library',
    detail: 'Verified sources & CSV starter packs',
    href: '/resources#datasets',
  },
  {
    uidKey: 'fb-4',
    category: 'Project',
    badge: 'CS-07',
    title: 'CS Vision Capstones',
    detail: 'Model generalization & held-out testing',
    href: '/projects/cs-07',
  },
  {
    uidKey: 'fb-5',
    category: 'Research',
    badge: '100-Pt Rubric',
    title: 'Evaluation Protocols',
    detail: 'Structured assessment & baseline checks',
    href: '/resources#research',
  },
  {
    uidKey: 'fb-6',
    category: 'Research',
    badge: 'Workspace',
    title: 'Student Portal',
    detail: 'Track milestones & project access',
    href: '/student',
  },
];

const TARGET_STARS = 6;
const RADIUS_DESKTOP = 44;
const RADIUS_MOBILE = 36;
const BLAST_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

type ActiveStar = {
  uid: number;
  item: StarInfoItem;
  palette: StarPalette;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  ttl: number; // stays 20–25 seconds
  twinklePhase: number;
  paused: boolean;
  blasting: boolean;
  bumpedUntil: number;
};

export function HeroStars({ items }: { items: StarInfoItem[] }) {
  const router = useRouter();
  const pool = items.length ? items : FALLBACK_ITEMS;

  const layerRef = useRef<HTMLDivElement | null>(null);
  const sizeRef = useRef({ width: 1200, height: 500 });
  const cursorRef = useRef(0);
  const uidRef = useRef(1);
  const starsRef = useRef<ActiveStar[]>([]);
  const [, setTick] = useState(0);

  function nextItem(): StarInfoItem {
    const item = pool[cursorRef.current % pool.length];
    cursorRef.current += 1;
    return item;
  }

  function spawnStar(edgeIndex: number, initialPlacement = false): ActiveStar {
    const uid = uidRef.current++;
    const item = nextItem();
    const palette = STAR_PALETTES[(uid - 1) % STAR_PALETTES.length];
    const { width, height } = sizeRef.current;
    const r = width < 640 ? RADIUS_MOBILE : RADIUS_DESKTOP;
    const speed = 42 + Math.random() * 24;
    const ttl = 20 + Math.random() * 5; // 20–25 seconds

    if (initialPlacement) {
      const slot = (uid - 1) % TARGET_STARS;
      const x = Math.max(r + 20, Math.min(width - r - 20, ((slot + 0.5) / TARGET_STARS) * width));
      const y = Math.max(r + 18, Math.min(height - r - 52, height * (0.18 + ((slot * 31) % 58) / 100)));
      const angle = Math.random() * Math.PI * 2;
      return {
        uid,
        item,
        palette,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        age: (slot * 3.2) % 12,
        ttl,
        twinklePhase: uid * 0.9,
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
      item,
      palette,
      x,
      y,
      vx,
      vy,
      age: 0,
      ttl,
      twinklePhase: uid * 0.9,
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
    starsRef.current = Array.from({ length: TARGET_STARS }, (_, i) => spawnStar(i, true));
    setTick((t) => t + 1);

    let last = performance.now();
    let rafId = 0;

    function step(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const { width, height } = sizeRef.current;
      const r = width < 640 ? RADIUS_MOBILE : RADIUS_DESKTOP;
      const padX = r + 14;
      const padTop = r + 12;
      const padBottom = r + 48;
      const arr = starsRef.current;

      for (let i = 0; i < arr.length; i++) {
        const s = arr[i];
        if (s.paused || s.blasting) continue;

        s.age += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        if (s.age < s.ttl) {
          if (s.x < padX && s.vx < 0 && s.age > 1.4) {
            s.x = padX;
            s.vx = Math.abs(s.vx);
            s.bumpedUntil = now + 280;
          } else if (s.x > width - padX && s.vx > 0 && s.age > 1.4) {
            s.x = width - padX;
            s.vx = -Math.abs(s.vx);
            s.bumpedUntil = now + 280;
          }
          if (s.y < padTop && s.vy < 0 && s.age > 1.4) {
            s.y = padTop;
            s.vy = Math.abs(s.vy);
            s.bumpedUntil = now + 280;
          } else if (s.y > height - padBottom && s.vy > 0 && s.age > 1.4) {
            s.y = height - padBottom;
            s.vy = -Math.abs(s.vy);
            s.bumpedUntil = now + 280;
          }
        } else {
          if (s.x < -r * 2 || s.x > width + r * 2 || s.y < -r * 2 || s.y > height + r * 2) {
            arr[i] = spawnStar(s.uid, false);
          }
        }
      }

      const minDist = r * 2.15;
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
    starsRef.current = starsRef.current.map((s) =>
      s.uid === uid && !s.blasting ? { ...s, paused } : s
    );
    setTick((t) => t + 1);
  }

  function handleBlast(star: ActiveStar) {
    if (star.blasting) return;
    const targetHref = star.item.href;

    starsRef.current = starsRef.current.map((s) =>
      s.uid === star.uid ? { ...s, blasting: true, paused: true } : s
    );
    setTick((t) => t + 1);

    window.setTimeout(() => {
      starsRef.current = starsRef.current.map((s) =>
        s.uid === star.uid ? spawnStar(s.uid, false) : s
      );
      router.push(targetHref);
    }, 360);
  }

  const nowTs = typeof performance !== 'undefined' ? performance.now() : 0;

  return (
    <div ref={layerRef} className="hero-stars-layer" aria-label="Emerald Aurora and Golden Starbursts">
      <div className="hero-aurora-ribbon one" aria-hidden="true" />
      <div className="hero-aurora-ribbon two" aria-hidden="true" />
      <div className="hero-aurora-stardust" aria-hidden="true" />

      {starsRef.current.map((s) => {
        const isBumping = !s.blasting && s.bumpedUntil > nowTs;
        return (
          <button
            key={s.uid}
            type="button"
            className={[
              'hero-star',
              `tone-${s.palette.kind}`,
              s.paused ? 'is-paused' : '',
              isBumping ? 'is-bumping' : '',
              s.blasting ? 'is-blasting' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            style={
              {
                left: `${s.x}px`,
                top: `${s.y}px`,
                '--s-core': s.palette.core,
                '--s-mid': s.palette.mid,
                '--s-edge': s.palette.edge,
                '--s-glow': s.palette.glow,
                '--s-ray': s.palette.ray,
                animationDelay: `${(s.uid * 0.45) % 2.4}s`,
              } as React.CSSProperties
            }
            aria-label={`${s.item.category}: ${s.item.title}`}
            onPointerEnter={() => setPaused(s.uid, true)}
            onPointerLeave={() => setPaused(s.uid, false)}
            onTouchStart={() => setPaused(s.uid, true)}
            onFocus={() => setPaused(s.uid, true)}
            onBlur={() => setPaused(s.uid, false)}
            onClick={() => handleBlast(s)}
          >
            <span className="hero-starburst" aria-hidden="true">
              <span className="hero-star-aura" />
              <span className="hero-star-spike h" />
              <span className="hero-star-spike v" />
              <span className="hero-star-spike d1" />
              <span className="hero-star-spike d2" />
              <span className="hero-star-core" />
            </span>

            <span className="hero-aurora-pill">
              <span className="hero-aurora-pill-row">
                <Icon name={CATEGORY_ICON[s.item.category]} size={12} />
                <strong>{s.item.title}</strong>
              </span>
              {s.paused && !s.blasting && (
                <small className="hero-aurora-pill-detail">
                  {s.item.category} · {s.item.badge} — {s.item.detail}
                </small>
              )}
            </span>

            {s.blasting && (
              <span className="hero-star-blast" aria-hidden="true">
                <span className="hero-star-flash" />
                <span className="hero-blast-ring" />
                <span className="hero-blast-ring inner" />
                {BLAST_ANGLES.map((deg) => (
                  <span
                    key={deg}
                    className="hero-star-spark"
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
