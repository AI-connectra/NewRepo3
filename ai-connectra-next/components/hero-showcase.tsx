'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Icon } from '@/components/icon';

export type ShowcaseItem = {
  id: string;
  title: string;
  discipline: string;
  disciplineKey: string;
  method: string;
  difficulty: string;
  duration: string;
  kind: 'wave' | 'network' | 'bars' | 'orbit' | 'scatter';
};

const WORKFLOW_STEPS = [
  { num: '01', label: 'Discover', note: 'Choose a meaningful problem' },
  { num: '02', label: 'Learn & build', note: 'Develop a baseline' },
  { num: '03', label: 'Evaluate', note: 'Test on held-out evidence' },
  { num: '04', label: 'Showcase', note: 'Share reproducible results' },
];

const FALLBACK_ITEMS: ShowcaseItem[] = [
  {
    id: 'eee-01',
    title: 'Exploring Power Grid Stability with Physics-Informed AI',
    discipline: 'Electrical Engineering',
    disciplineKey: 'eee',
    method: 'Physics-Informed ML',
    difficulty: 'Advanced',
    duration: '10–12 weeks',
    kind: 'wave',
  },
  {
    id: 'cs-07',
    title: 'Computer Vision & Model Generalization Study',
    discipline: 'Computer Science',
    disciplineKey: 'cs',
    method: 'Deep Learning',
    difficulty: 'Intermediate',
    duration: '8–10 weeks',
    kind: 'network',
  },
  {
    id: 'civil-22',
    title: 'Structural Health Monitoring with Sensor Signals',
    discipline: 'Civil Engineering',
    disciplineKey: 'civil',
    method: 'Classification',
    difficulty: 'Intermediate',
    duration: '8–10 weeks',
    kind: 'bars',
  },
  {
    id: 'ece-01',
    title: 'Learning-Based Channel Estimation in a MIMO Simulation',
    discipline: 'Telecommunications',
    disciplineKey: 'ece',
    method: 'Regression',
    difficulty: 'Intermediate',
    duration: '8–10 weeks',
    kind: 'scatter',
  },
];

function SlideGraphic({ kind }: { kind: ShowcaseItem['kind'] }) {
  if (kind === 'wave') {
    return (
      <svg viewBox="0 0 260 58" className="hero-slide-svg" aria-hidden="true">
        <line x1="8" y1="30" x2="252" y2="30" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        <path
          d="M8 32 Q 44 8, 80 30 T 152 24 T 224 28 L 252 30"
          fill="none"
          stroke="#2dd4bf"
          strokeWidth="2.2"
        />
        <path
          d="M8 38 Q 48 18, 88 35 T 168 30 T 252 34"
          fill="none"
          stroke="#fdba74"
          strokeWidth="1.6"
          strokeDasharray="4 4"
        />
        <circle cx="152" cy="24" r="4" fill="#2dd4bf" />
      </svg>
    );
  }
  if (kind === 'network') {
    return (
      <svg viewBox="0 0 260 58" className="hero-slide-svg" aria-hidden="true">
        <line x1="36" y1="15" x2="128" y2="29" stroke="rgba(94,234,212,0.45)" strokeWidth="1.4" />
        <line x1="36" y1="43" x2="128" y2="29" stroke="rgba(94,234,212,0.45)" strokeWidth="1.4" />
        <line x1="128" y1="29" x2="222" y2="15" stroke="rgba(253,186,116,0.5)" strokeWidth="1.4" />
        <line x1="128" y1="29" x2="222" y2="43" stroke="rgba(253,186,116,0.5)" strokeWidth="1.4" />
        <circle cx="36" cy="15" r="5" fill="#2dd4bf" />
        <circle cx="36" cy="43" r="5" fill="#2dd4bf" />
        <circle cx="128" cy="29" r="6.5" fill="#fdba74" />
        <circle cx="222" cy="15" r="5" fill="#2dd4bf" />
        <circle cx="222" cy="43" r="5" fill="#2dd4bf" />
      </svg>
    );
  }
  if (kind === 'bars') {
    return (
      <svg viewBox="0 0 260 58" className="hero-slide-svg" aria-hidden="true">
        {[
          { x: 26, y: 28, h: 22, c: '#2dd4bf', o: 0.5 },
          { x: 66, y: 18, h: 32, c: '#2dd4bf', o: 0.78 },
          { x: 106, y: 24, h: 26, c: '#fdba74', o: 0.72 },
          { x: 146, y: 10, h: 40, c: '#2dd4bf', o: 0.95 },
          { x: 186, y: 20, h: 30, c: '#fdba74', o: 0.65 },
          { x: 222, y: 14, h: 36, c: '#2dd4bf', o: 0.85 },
        ].map((b) => (
          <rect key={b.x} x={b.x} y={b.y} width="18" height={b.h} rx="4" fill={b.c} fillOpacity={b.o} />
        ))}
      </svg>
    );
  }
  if (kind === 'orbit') {
    return (
      <svg viewBox="0 0 260 58" className="hero-slide-svg" aria-hidden="true">
        <ellipse cx="130" cy="29" rx="76" ry="18" fill="none" stroke="rgba(94,234,212,0.45)" strokeWidth="1.5" />
        <ellipse cx="130" cy="29" rx="44" ry="11" fill="none" stroke="rgba(253,186,116,0.4)" strokeWidth="1.2" strokeDasharray="3 3" />
        <circle cx="130" cy="29" r="6" fill="#2dd4bf" />
        <circle cx="200" cy="23" r="4" fill="#fdba74" />
        <circle cx="88" cy="25" r="3.5" fill="#5eead4" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 260 58" className="hero-slide-svg" aria-hidden="true">
      <polyline points="24,42 74,26 124,34 174,16 232,20" fill="none" stroke="#2dd4bf" strokeWidth="2" />
      <circle cx="24" cy="42" r="4" fill="#fdba74" />
      <circle cx="74" cy="26" r="4" fill="#2dd4bf" />
      <circle cx="124" cy="34" r="4" fill="#fdba74" />
      <circle cx="174" cy="16" r="4.5" fill="#2dd4bf" />
      <circle cx="232" cy="20" r="4" fill="#2dd4bf" />
    </svg>
  );
}

export function HeroShowcase({ projects }: { projects: ShowcaseItem[] }) {
  const slides = projects.length ? projects : FALLBACK_ITEMS;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const active = slides[index % slides.length];
  const activeStepIndex = index % WORKFLOW_STEPS.length;

  return (
    <div
      className="hero-visual hero-showcase"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="hero-showcase-head">
        <span className="visual-caption" style={{ marginBottom: 0 }}>
          DISCIPLINE &amp; PROJECT SPOTLIGHT
        </span>
        <div className="hero-showcase-controls">
          <button
            type="button"
            className="hero-slide-btn"
            aria-label="Previous project"
            onClick={() => setIndex((prev) => (prev - 1 + slides.length) % slides.length)}
          >
            ‹
          </button>
          <button
            type="button"
            className="hero-slide-btn"
            aria-label="Next project"
            onClick={() => setIndex((prev) => (prev + 1) % slides.length)}
          >
            ›
          </button>
        </div>
      </div>

      <Link href={`/projects/${active.id}`} className="hero-slide-card">
        <div className="hero-slide-meta">
          <span className="hero-slide-badge">
            {active.id.toUpperCase()} · {active.discipline}
          </span>
          <small>{active.difficulty}</small>
        </div>

        <strong className="hero-slide-title">{active.title}</strong>

        <div className="hero-slide-diagram">
          <SlideGraphic kind={active.kind} />
          <div className="hero-slide-tags">
            <span>{active.method}</span>
            <span>{active.duration}</span>
          </div>
        </div>
      </Link>

      <div className="hero-workflow-mini" aria-label="Research workflow stages">
        {WORKFLOW_STEPS.map((step, i) => (
          <div
            key={step.num}
            className={i === activeStepIndex ? 'hero-wf-row active' : 'hero-wf-row'}
          >
            <span>{step.num}</span>
            <div>
              <strong>{step.label}</strong>
              <small>{step.note}</small>
            </div>
            <span className="hero-wf-dot" aria-hidden="true" />
          </div>
        ))}
      </div>

      <div className="hero-showcase-foot">
        <div className="visual-footer" style={{ marginTop: 0 }}>
          <Icon name="check" size={16} /> Evidence before claims
        </div>
        <div className="hero-slide-dots" role="tablist" aria-label="Choose featured project">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`${s.discipline}: ${s.title}`}
              className={i === index ? 'hero-dot active' : 'hero-dot'}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
