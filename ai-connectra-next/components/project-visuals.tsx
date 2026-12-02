'use client';

/**
 * Project-specific SVG technical visuals.
 * Both the color theme (per academic discipline) and the graph style (per AI method/notebook family)
 * adapt dynamically to each project while staying explicitly labeled as conceptual/illustrative.
 */

type DisciplineTheme = {
  canvas: string;
  gridColor: string;
  primary: string;
  secondary: string;
  stripBg: string;
  stripBorder: string;
  ink: string;
  pattern: 'grid' | 'dots' | 'waves' | 'hatch';
};

const DISCIPLINE_THEMES: Record<string, DisciplineTheme> = {
  eee: {
    canvas: '#fffbf3',
    gridColor: '#ebd9be',
    primary: '#b45309',
    secondary: '#0f766e',
    stripBg: '#fef3dc',
    stripBorder: '#e9c88b',
    ink: '#1c1917',
    pattern: 'grid',
  },
  ece: {
    canvas: '#f4f7ff',
    gridColor: '#d7e0f7',
    primary: '#4338ca',
    secondary: '#0284c7',
    stripBg: '#e8eeff',
    stripBorder: '#c2cff7',
    ink: '#1e1b4b',
    pattern: 'waves',
  },
  civil: {
    canvas: '#faf6f2',
    gridColor: '#e7d8ca',
    primary: '#c2410c',
    secondary: '#334155',
    stripBg: '#f6eae0',
    stripBorder: '#e2c5af',
    ink: '#1c1917',
    pattern: 'hatch',
  },
  cs: {
    canvas: '#f3faf8',
    gridColor: '#cde7e1',
    primary: '#0d9488',
    secondary: '#1e293b',
    stripBg: '#e2f4f0',
    stripBorder: '#b5dfd6',
    ink: '#0f172a',
    pattern: 'dots',
  },
  healthcare: {
    canvas: '#fff5f7',
    gridColor: '#f3d4dc',
    primary: '#be123c',
    secondary: '#0f766e',
    stripBg: '#fde8ed',
    stripBorder: '#efb8c6',
    ink: '#271219',
    pattern: 'grid',
  },
  agriculture: {
    canvas: '#f4faf3',
    gridColor: '#cfe5cc',
    primary: '#15803d',
    secondary: '#b45309',
    stripBg: '#e4f4e2',
    stripBorder: '#b9deb4',
    ink: '#142616',
    pattern: 'dots',
  },
  mechanical: {
    canvas: '#f7f7f4',
    gridColor: '#deddd5',
    primary: '#d97706',
    secondary: '#374151',
    stripBg: '#f2ece1',
    stripBorder: '#dfd1ba',
    ink: '#1f2937',
    pattern: 'hatch',
  },
  business: {
    canvas: '#f5f8fd',
    gridColor: '#d4e0f4',
    primary: '#1d4ed8',
    secondary: '#b45309',
    stripBg: '#e8f0fe',
    stripBorder: '#bfd2f7',
    ink: '#172554',
    pattern: 'grid',
  },
  environment: {
    canvas: '#f2f9fc',
    gridColor: '#cce4ee',
    primary: '#0369a1',
    secondary: '#15803d',
    stripBg: '#e2f2f9',
    stripBorder: '#b5dced',
    ink: '#0c2333',
    pattern: 'waves',
  },
  education: {
    canvas: '#faf5ff',
    gridColor: '#e5d5f7',
    primary: '#7e22ce',
    secondary: '#0f766e',
    stripBg: '#f2e8ff',
    stripBorder: '#d7bef7',
    ink: '#24123b',
    pattern: 'dots',
  },
};

const DEFAULT_THEME: DisciplineTheme = {
  canvas: '#faf8f4',
  gridColor: '#e6dfd3',
  primary: '#ea580c',
  secondary: '#0f766e',
  stripBg: '#efeae0',
  stripBorder: '#e6dfd3',
  ink: '#1c1917',
  pattern: 'grid',
};

function shortLabel(text: string, max = 22): string {
  return text.length > max ? text.slice(0, max - 1) + '…' : text;
}

function evalFocusForFamily(family: string): string {
  switch (family) {
    case 'vision':
      return 'IoU / F1 & Mistakes';
    case 'classification':
    case 'text':
      return 'Macro F1 & Errors';
    case 'anomaly':
      return 'Avg Precision / FPR';
    case 'forecasting':
      return 'Chronological MAE';
    case 'control':
      return 'Paired Scenario Cost';
    case 'ranking':
    case 'retrieval':
      return 'nDCG / Precision@k';
    case 'clustering':
      return 'Silhouette & Means';
    case 'causal':
      return 'Group Effect & CI';
    case 'audio':
      return 'Aligned Signal Error';
    default:
      return 'Held-out Error & Time';
  }
}

function MiddleGraphic({
  family,
  theme,
  isPower,
}: {
  family: string;
  theme: DisciplineTheme;
  isPower: boolean;
}) {
  if (family === 'vision' || family === 'retrieval') {
    return (
      <g>
        <rect x="190" y="52" width="40" height="38" rx="5" fill={theme.canvas} stroke={theme.secondary} strokeWidth="1.2" />
        <path d="M 196 82 L 207 68 L 216 74 L 225 58" fill="none" stroke={theme.primary} strokeWidth="1.8" />
        <rect x="202" y="60" width="18" height="18" rx="2" fill="none" stroke={theme.primary} strokeWidth="1.1" strokeDasharray="3 2" />
        <line x1="234" y1="71" x2="245" y2="71" stroke={theme.ink} strokeWidth="1.2" />
        <polygon points="245,68 250,71 245,74" fill={theme.ink} />
        <rect x="254" y="54" width="34" height="34" rx="6" fill={theme.ink} />
        <path d="M 260 80 L 269 68 L 275 72 L 282 60" fill="none" stroke="#5eead4" strokeWidth="1.8" />
      </g>
    );
  }

  if (family === 'forecasting' || family === 'audio' || family === 'control') {
    return (
      <g>
        <rect x="188" y="51" width="100" height="40" rx="6" fill={theme.canvas} stroke={theme.gridColor} />
        <path d="M 195 77 Q 210 57, 224 72 T 252 67" fill="none" stroke={theme.secondary} strokeWidth="2" />
        <path d="M 252 67 Q 266 59, 281 70" fill="none" stroke={theme.primary} strokeWidth="2" strokeDasharray="3 2" />
        <line x1="252" y1="53" x2="252" y2="89" stroke={theme.ink} strokeWidth="1" strokeDasharray="2 2" opacity="0.5" />
      </g>
    );
  }

  if (family === 'classification' || family === 'anomaly' || family === 'clustering') {
    return (
      <g>
        <rect x="188" y="51" width="100" height="40" rx="6" fill={theme.canvas} stroke={theme.gridColor} />
        <circle cx="205" cy="64" r="3.6" fill={theme.secondary} />
        <circle cx="215" cy="72" r="3.6" fill={theme.secondary} />
        <circle cx="204" cy="80" r="3.6" fill={theme.secondary} />
        <line x1="226" y1="87" x2="249" y2="55" stroke={theme.ink} strokeWidth="1.3" strokeDasharray="3 2" />
        <circle cx="259" cy="63" r="3.6" fill={theme.primary} />
        <circle cx="272" cy="71" r="3.6" fill={theme.primary} />
        <circle cx="262" cy="81" r="3.6" fill={theme.primary} />
      </g>
    );
  }

  if (family === 'text' || family === 'ranking' || family === 'generation') {
    return (
      <g>
        <rect x="190" y="53" width="44" height="8" rx="3" fill={theme.secondary} opacity="0.85" />
        <rect x="190" y="65" width="34" height="8" rx="3" fill={theme.ink} opacity="0.45" />
        <rect x="190" y="77" width="48" height="8" rx="3" fill={theme.secondary} opacity="0.5" />
        <line x1="242" y1="70" x2="252" y2="70" stroke={theme.ink} strokeWidth="1.2" />
        <rect x="256" y="53" width="30" height="34" rx="6" fill={theme.stripBg} stroke={theme.primary} strokeWidth="1.3" />
        <text x="271" y="74" textAnchor="middle" fontSize="9" fontWeight="700" fill={theme.primary}>
          {family === 'ranking' ? 'nDCG' : 'NLP'}
        </text>
      </g>
    );
  }

  return (
    <g>
      <circle cx="204" cy="64" r="4.2" fill={theme.secondary} />
      <circle cx="204" cy="80" r="4.2" fill={theme.secondary} />
      <circle cx="238" cy="58" r="4.2" fill={theme.primary} />
      <circle cx="238" cy="72" r="4.2" fill={theme.primary} />
      <circle cx="238" cy="86" r="4.2" fill={theme.primary} />
      <circle cx="272" cy="72" r="4.2" fill={theme.ink} />
      <line x1="208" y1="64" x2="234" y2="58" stroke={theme.gridColor} strokeWidth="1.2" />
      <line x1="208" y1="64" x2="234" y2="72" stroke={theme.gridColor} strokeWidth="1.2" />
      <line x1="208" y1="80" x2="234" y2="72" stroke={theme.gridColor} strokeWidth="1.2" />
      <line x1="208" y1="80" x2="234" y2="86" stroke={theme.gridColor} strokeWidth="1.2" />
      <line x1="242" y1="58" x2="268" y2="72" stroke={theme.gridColor} strokeWidth="1.2" />
      <line x1="242" y1="72" x2="268" y2="72" stroke={theme.gridColor} strokeWidth="1.2" />
      <line x1="242" y1="86" x2="268" y2="72" stroke={theme.gridColor} strokeWidth="1.2" />
      {isPower && (
        <text x="238" y="99" textAnchor="middle" fontSize="7.5" fill={theme.secondary} fontWeight="700">
          + Physics Residual
        </text>
      )}
    </g>
  );
}

export function HeroProjectVisual({
  discipline,
  disciplineName,
  projectId,
  method,
  notebookFamily,
  inputs,
  output,
  unit,
  records,
  format,
}: {
  discipline: string;
  disciplineName: string;
  projectId: string;
  method: string;
  notebookFamily: string;
  inputs: string[];
  output: string;
  unit: string;
  records?: number;
  format?: string;
}) {
  const theme = DISCIPLINE_THEMES[discipline] || DEFAULT_THEME;
  const patternId = `pat-${projectId}`;
  const isPower =
    projectId === 'eee-01' ||
    (discipline === 'eee' && notebookFamily === 'regression');
  const primaryInput = inputs[0] || 'domain_input';
  const inputSummary = inputs.length ? inputs.join(', ') : 'documented inputs';
  const dataSub = records
    ? `${records} rows · ${format || 'CSV'}`
    : format || 'Structured data';

  return (
    <div
      className="hero-schematic"
      style={{ borderColor: theme.stripBorder }}
      aria-label="Conceptual project architecture diagram"
    >
      <div className="schematic-head">
        <span className="eyebrow" style={{ color: theme.primary }}>
          {projectId.toUpperCase()} · {disciplineName} · {method}
        </span>
        <span
          className="tag"
          style={{
            background: theme.stripBg,
            borderColor: theme.stripBorder,
            color: theme.ink,
          }}
        >
          Conceptual Diagram
        </span>
      </div>
      <svg
        viewBox="0 0 460 190"
        width="100%"
        height="auto"
        role="img"
        aria-label={`Conceptual ${method} architecture for ${disciplineName}: ${inputSummary} predicting ${output}, grouped by ${unit}`}
      >
        <defs>
          {theme.pattern === 'dots' && (
            <pattern id={patternId} width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="3" cy="3" r="1" fill={theme.gridColor} />
            </pattern>
          )}
          {theme.pattern === 'hatch' && (
            <pattern id={patternId} width="18" height="18" patternUnits="userSpaceOnUse">
              <path d="M 0 18 L 18 0 M -4 4 L 4 -4 M 14 22 L 22 14" stroke={theme.gridColor} strokeWidth="0.6" />
            </pattern>
          )}
          {theme.pattern === 'waves' && (
            <pattern id={patternId} width="32" height="16" patternUnits="userSpaceOnUse">
              <path d="M 0 8 Q 8 2, 16 8 T 32 8" fill="none" stroke={theme.gridColor} strokeWidth="0.7" />
            </pattern>
          )}
          {theme.pattern === 'grid' && (
            <pattern id={patternId} width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke={theme.gridColor} strokeWidth="0.6" />
            </pattern>
          )}
        </defs>
        <rect x="0" y="0" width="460" height="190" rx="10" fill={theme.canvas} />
        <rect x="0" y="0" width="460" height="190" rx="10" fill={`url(#${patternId})`} />

        {/* Node 1: Project-Specific Input / Domain */}
        <rect x="18" y="30" width="126" height="82" rx="10" fill="#ffffff" stroke={theme.secondary} strokeWidth="1.7" />
        <text x="81" y="50" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={theme.secondary}>
          {shortLabel(disciplineName.toUpperCase(), 18)}
        </text>
        <text x="81" y="70" textAnchor="middle" fontSize="9.5" fontWeight="600" fill={theme.ink}>
          {shortLabel(primaryInput, 18)}
        </text>
        <text x="81" y="88" textAnchor="middle" fontSize="8.5" fill="#57534e">
          {shortLabel(dataSub, 20)}
        </text>
        <text x="81" y="102" textAnchor="middle" fontSize="8" fill="#57534e">
          {inputs.length > 1 ? `+${inputs.length - 1} more input` : 'Starter contract'}
        </text>

        {/* Arrow 1 -> 2 */}
        <line x1="144" y1="71" x2="168" y2="71" stroke={theme.ink} strokeWidth="1.5" />
        <polygon points="168,67 176,71 168,75" fill={theme.ink} />

        {/* Node 2: Method-Specific Model Diagram */}
        <rect x="176" y="22" width="124" height="98" rx="10" fill="#ffffff" stroke={theme.primary} strokeWidth="1.9" />
        <text x="238" y="42" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={theme.primary}>
          {shortLabel(method.toUpperCase(), 18)}
        </text>
        <MiddleGraphic family={notebookFamily} theme={theme} isPower={isPower} />
        <text x="238" y="112" textAnchor="middle" fontSize="8.5" fill="#57534e">
          {shortLabel(`→ ${output}`, 20)}
        </text>

        {/* Arrow 2 -> 3 */}
        <line x1="300" y1="71" x2="326" y2="71" stroke={theme.ink} strokeWidth="1.5" />
        <polygon points="326,67 334,71 326,75" fill={theme.ink} />

        {/* Node 3: Project-Specific Evaluation */}
        <rect x="334" y="30" width="108" height="82" rx="10" fill="#ffffff" stroke={theme.ink} strokeWidth="1.5" />
        <text x="388" y="50" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={theme.ink}>
          EVALUATION
        </text>
        <text x="388" y="70" textAnchor="middle" fontSize="9" fontWeight="600" fill={theme.secondary}>
          {shortLabel(unit, 16)}
        </text>
        <text x="388" y="88" textAnchor="middle" fontSize="8.5" fill="#57534e">
          {evalFocusForFamily(notebookFamily)}
        </text>
        <text x="388" y="102" textAnchor="middle" fontSize="8" fill="#57534e">
          Held-out split
        </text>

        {/* Bottom contract strip (rect:nth-child(11)) — themed per discipline & project */}
        <rect
          x="18"
          y="132"
          width="424"
          height="42"
          rx="8"
          fill={theme.stripBg}
          stroke={theme.stripBorder}
          strokeWidth="1.2"
        />
        <text x="230" y="150" textAnchor="middle" fontSize="9" fontWeight="700" fill={theme.ink}>
          {shortLabel(`${projectId.toUpperCase()} · Inputs: ${inputSummary}  →  Target: ${output}`, 66)}
        </text>
        <text x="230" y="165" textAnchor="middle" fontSize="8.2" fill={theme.primary}>
          {`Independent unit: ${unit} · ${method} pipeline (confirm parameters in notebook)`}
        </text>
      </svg>
    </div>
  );
}

export function IllustrativeResultsVisuals({
  discipline,
  notebookFamily,
  outputLabel,
}: {
  discipline?: string;
  notebookFamily: string;
  outputLabel: string;
}) {
  const theme = (discipline && DISCIPLINE_THEMES[discipline]) || DEFAULT_THEME;
  const isVision = notebookFamily === 'vision' || notebookFamily === 'retrieval';
  const isClassifier =
    notebookFamily === 'classification' ||
    notebookFamily === 'anomaly' ||
    notebookFamily === 'text';

  return (
    <div className="illustrative-grid">
      <div className="illustrative-card">
        <div className="illustrative-head">
          <h4>
            {isVision
              ? 'Illustrative Prediction & Error Comparison'
              : isClassifier
                ? 'Illustrative Class Score & Threshold Separation'
                : 'Illustrative Baseline vs. Extension Curve'}
          </h4>
          <span className="tag" style={{ background: theme.stripBg, borderColor: theme.stripBorder }}>
            Illustrative Example Only
          </span>
        </div>
        <svg viewBox="0 0 340 160" width="100%" height="auto" role="img" aria-label="Illustrative response curve">
          <rect x="0" y="0" width="340" height="160" rx="8" fill={theme.canvas} />
          <line x1="38" y1="20" x2="38" y2="132" stroke="#b6aea2" strokeWidth="1.2" />
          <line x1="38" y1="132" x2="320" y2="132" stroke="#b6aea2" strokeWidth="1.2" />
          {isVision ? (
            <>
              <rect x="75" y="64" width="42" height="68" rx="4" fill={theme.primary} opacity="0.85" />
              <rect x="130" y="42" width="42" height="90" rx="4" fill={theme.secondary} />
              <rect x="205" y="76" width="42" height="56" rx="4" fill={theme.primary} opacity="0.85" />
              <rect x="260" y="54" width="42" height="78" rx="4" fill={theme.secondary} />
              <text x="123" y="146" textAnchor="middle" fontSize="8.5" fill="#57534e">Validation Split</text>
              <text x="253" y="146" textAnchor="middle" fontSize="8.5" fill="#57534e">Unseen Specimens</text>
            </>
          ) : (
            <>
              <path
                d="M 40 96 Q 75 28 112 86 T 186 78 T 258 82 T 315 80"
                fill="none"
                stroke={theme.secondary}
                strokeWidth="2.2"
              />
              <path
                d="M 40 96 Q 78 40 116 94 T 190 68 T 262 90 T 315 72"
                fill="none"
                stroke={theme.primary}
                strokeWidth="1.8"
                strokeDasharray="5 4"
              />
              <text x="180" y="150" textAnchor="middle" fontSize="9" fill="#57534e">
                Evaluation Regime / Split (not empirical data)
              </text>
            </>
          )}
          <text x="14" y="78" textAnchor="middle" fontSize="8.5" fill="#57534e" transform="rotate(-90 14 78)">
            {shortLabel(outputLabel, 18)}
          </text>
          <line x1="175" y1="22" x2="195" y2="22" stroke={theme.secondary} strokeWidth="2.2" />
          <text x="200" y="25" fontSize="8.5" fill={theme.ink}>Extension / Reference</text>
          <line x1="175" y1="36" x2="195" y2="36" stroke={theme.primary} strokeWidth="1.8" strokeDasharray="4 3" />
          <text x="200" y="39" fontSize="8.5" fill="#57534e">Baseline</text>
        </svg>
        <p className="muted" style={{ fontSize: '0.8rem', marginTop: 8, marginBottom: 0 }}>
          Conceptual sketch only — replace with your actual observed plots and metrics.
        </p>
      </div>

      <div className="illustrative-card">
        <div className="illustrative-head">
          <h4>Illustrative Training &amp; Validation Curve</h4>
          <span className="tag" style={{ background: theme.stripBg, borderColor: theme.stripBorder }}>
            Illustrative Example Only
          </span>
        </div>
        <svg viewBox="0 0 340 160" width="100%" height="auto" role="img" aria-label="Illustrative training and validation curves">
          <rect x="0" y="0" width="340" height="160" rx="8" fill={theme.canvas} />
          <line x1="38" y1="20" x2="38" y2="132" stroke="#b6aea2" strokeWidth="1.2" />
          <line x1="38" y1="132" x2="320" y2="132" stroke="#b6aea2" strokeWidth="1.2" />
          <path d="M 42 34 C 95 75, 165 106, 315 118" fill="none" stroke={theme.secondary} strokeWidth="2.2" />
          <path d="M 42 38 C 95 82, 165 100, 315 104" fill="none" stroke={theme.primary} strokeWidth="2" strokeDasharray="5 3" />
          <text x="180" y="150" textAnchor="middle" fontSize="9" fill="#57534e">
            Training Epochs / Iterations (illustrative shape)
          </text>
          <text x="14" y="78" textAnchor="middle" fontSize="8.5" fill="#57534e" transform="rotate(-90 14 78)">
            Loss / Error
          </text>
          <line x1="205" y1="24" x2="225" y2="24" stroke={theme.secondary} strokeWidth="2.2" />
          <text x="230" y="27" fontSize="8.5" fill={theme.ink}>Training</text>
          <line x1="205" y1="38" x2="225" y2="38" stroke={theme.primary} strokeWidth="2" strokeDasharray="4 3" />
          <text x="230" y="41" fontSize="8.5" fill="#57534e">Validation</text>
        </svg>
        <p className="muted" style={{ fontSize: '0.8rem', marginTop: 8, marginBottom: 0 }}>
          Log both training and held-out validation curves across seeds in your notebook.
        </p>
      </div>
    </div>
  );
}
