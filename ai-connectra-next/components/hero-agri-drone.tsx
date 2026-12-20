export function HeroAgriDrone() {
  return (
    <div className="hero-agri-layer" aria-hidden="true">
      {/* Photorealistic moonlit emerald crop rows with subtle forward drift */}
      <div className="hero-agri-photo" />

      {/* Left-weighted emerald vignette keeps headline contrast razor sharp */}
      <div className="hero-agri-vignette" />

      {/* Subtle autonomous quadcopter + volumetric NDVI scan cone */}
      <div className="hero-agri-drone-rig">
        <svg
          className="hero-agri-drone-svg"
          viewBox="0 0 460 400"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="ndviConeFill" x1="252" y1="158" x2="220" y2="352" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#5eead4" stopOpacity="0.46" />
              <stop offset="45%" stopColor="#2dd4bf" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#0f766e" stopOpacity="0.06" />
            </linearGradient>
            <linearGradient id="ndviFootFill" x1="88" y1="276" x2="365" y2="332" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.18" />
              <stop offset="50%" stopColor="#5eead4" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0.16" />
            </linearGradient>
            <linearGradient id="droneBodyGrad" x1="210" y1="90" x2="305" y2="152" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4b5563" />
              <stop offset="48%" stopColor="#273038" />
              <stop offset="100%" stopColor="#121a1e" />
            </linearGradient>
            <linearGradient id="droneWingGrad" x1="160" y1="100" x2="340" y2="130" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#3b454d" />
              <stop offset="100%" stopColor="#161f24" />
            </linearGradient>
            <radialGradient id="rotorBlur" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.12" />
              <stop offset="68%" stopColor="#cbd5e1" stopOpacity="0.22" />
              <stop offset="92%" stopColor="#5eead4" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#5eead4" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="orangePingGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fb923c" stopOpacity="0.9" />
              <stop offset="45%" stopColor="#f97316" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="lensGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ccfbf1" />
              <stop offset="55%" stopColor="#2dd4bf" />
              <stop offset="100%" stopColor="#0f766e" stopOpacity="0" />
            </radialGradient>
            <filter id="tealGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* 3D Volumetric NDVI Scan Pyramid */}
          <g className="agri-ndvi-cone">
            {/* Base diamond footprint on crop rows */}
            <polygon
              points="96,292 222,236 372,272 248,354"
              fill="url(#ndviFootFill)"
              stroke="#5eead4"
              strokeOpacity="0.58"
              strokeWidth="1.2"
            />

            {/* Faint internal terrain-aligned NDVI grid */}
            <g stroke="#5eead4" strokeOpacity="0.24" strokeWidth="0.9">
              <line x1="146" y1="270" x2="296" y2="322" />
              <line x1="186" y1="252" x2="334" y2="298" />
              <line x1="168" y1="322" x2="298" y2="254" />
              <line x1="210" y1="339" x2="336" y2="264" />
            </g>

            {/* Translucent pyramid faces projecting from camera lens (252,155) */}
            <polygon points="252,155 96,292 248,354" fill="url(#ndviConeFill)" />
            <polygon points="252,155 248,354 372,272" fill="url(#ndviConeFill)" opacity="0.72" />
            <polygon points="252,155 222,236 96,292" fill="url(#ndviConeFill)" opacity="0.38" />

            {/* Crisp pyramid corner beams */}
            <g stroke="#5eead4" strokeWidth="1.25" strokeOpacity="0.72" filter="url(#tealGlow)">
              <line x1="252" y1="155" x2="96" y2="292" />
              <line x1="252" y1="155" x2="248" y2="354" />
              <line x1="252" y1="155" x2="372" y2="272" />
              <line x1="252" y1="155" x2="222" y2="236" strokeOpacity="0.35" strokeDasharray="4 4" />
            </g>

            {/* Animated horizontal scan pulse sweeping down the pyramid */}
            <polygon
              className="agri-scan-band"
              points="174,224 237,196 312,214 250,255"
              fill="none"
              stroke="#99f6e4"
              strokeWidth="1.6"
              filter="url(#tealGlow)"
            />

            {/* Computer-vision bounding boxes + burnt-orange target dots */}
            <g className="agri-detect agri-detect-1">
              <circle cx="109" cy="284" r="14" fill="url(#orangePingGlow)" />
              <circle cx="109" cy="284" r="3.4" fill="#f97316" />
              <path
                d="M91 275 v-8 h8 M119 267 h8 v8 M91 293 v8 h8 M119 301 h8 v-8"
                stroke="#5eead4"
                strokeWidth="1.4"
                strokeOpacity="0.88"
              />
            </g>
            <g className="agri-detect agri-detect-2">
              <circle cx="248" cy="289" r="16" fill="url(#orangePingGlow)" />
              <circle cx="248" cy="289" r="3.8" fill="#fb923c" />
              <path
                d="M229 279 v-8 h8 M259 271 h8 v8 M229 299 v8 h8 M259 307 h8 v-8"
                stroke="#5eead4"
                strokeWidth="1.5"
                strokeOpacity="0.92"
              />
            </g>
            <g className="agri-detect agri-detect-3">
              <circle cx="356" cy="264" r="13" fill="url(#orangePingGlow)" />
              <circle cx="356" cy="264" r="3.1" fill="#f97316" />
              <path
                d="M341 256 v-7 h7 M364 249 h7 v7 M341 272 v7 h7 M364 279 h7 v-7"
                stroke="#5eead4"
                strokeWidth="1.35"
                strokeOpacity="0.82"
              />
            </g>
          </g>

          {/* Quadcopter Drone Silhouette & Details */}
          <g className="agri-drone-body">
            {/* Back-left & Back-right arms */}
            <path d="M236 108 L156 80 L146 86 L228 118 Z" fill="url(#droneWingGrad)" stroke="#64748b" strokeWidth="0.6" />
            <path d="M292 104 L352 72 L360 79 L302 115 Z" fill="url(#droneWingGrad)" stroke="#64748b" strokeWidth="0.6" />

            {/* Back rotor hubs + blurred discs */}
            <g transform="translate(150 76)">
              <ellipse rx="50" ry="11" fill="url(#rotorBlur)" />
              <line className="agri-rotor-blade" x1="-46" y1="0" x2="46" y2="0" stroke="#e2e8f0" strokeOpacity="0.45" strokeWidth="2.2" />
              <ellipse cx="0" cy="4" rx="7" ry="4" fill="#334155" stroke="#64748b" strokeWidth="0.8" />
            </g>
            <g transform="translate(355 68)">
              <ellipse rx="48" ry="10" fill="url(#rotorBlur)" />
              <line className="agri-rotor-blade rev" x1="-44" y1="0" x2="44" y2="0" stroke="#e2e8f0" strokeOpacity="0.42" strokeWidth="2.2" />
              <ellipse cx="0" cy="4" rx="7" ry="4" fill="#334155" stroke="#64748b" strokeWidth="0.8" />
            </g>

            {/* Front landing gear skids */}
            <path d="M204 134 L198 158 L206 162" stroke="#1e293b" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M316 128 L322 152 L314 156" stroke="#1e293b" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />

            {/* Main matte carbon-fiber fuselage */}
            <path
              d="M200 112 C214 95, 250 86, 294 96 C322 103, 336 116, 332 126 C324 140, 292 150, 246 149 C216 148, 198 136, 196 125 C195 120, 197 115, 200 112 Z"
              fill="url(#droneBodyGrad)"
              stroke="#64748b"
              strokeWidth="0.9"
            />
            {/* Top carapace highlight seam */}
            <path
              d="M214 109 C232 98, 266 95, 300 103 C312 106, 319 112, 316 117 C302 126, 266 130, 232 127 C216 125, 209 118, 214 109 Z"
              fill="#374151"
              opacity="0.72"
            />
            <line x1="224" y1="115" x2="294" y2="112" stroke="#94a3b8" strokeOpacity="0.32" strokeWidth="1" />

            {/* Front-left & Front-right arms */}
            <path d="M210 124 L132 122 L124 130 L208 136 Z" fill="url(#droneWingGrad)" stroke="#64748b" strokeWidth="0.7" />
            <path d="M312 120 L388 128 L392 137 L308 132 Z" fill="url(#droneWingGrad)" stroke="#64748b" strokeWidth="0.7" />

            {/* Glowing teal navigation LEDs on arms */}
            <rect className="agri-led" x="150" y="126" width="12" height="3.2" rx="1.6" fill="#2dd4bf" filter="url(#tealGlow)" />
            <rect className="agri-led" x="342" y="126" width="12" height="3.2" rx="1.6" fill="#2dd4bf" filter="url(#tealGlow)" />

            {/* Front motor pods + spinning blurred rotors */}
            <g transform="translate(126 118)">
              <path d="M-8 10 v18 l6 2 v-18 z" fill="#1e293b" />
              <ellipse rx="62" ry="13" fill="url(#rotorBlur)" />
              <line className="agri-rotor-blade rev" x1="-58" y1="0" x2="58" y2="0" stroke="#e2e8f0" strokeOpacity="0.56" strokeWidth="2.5" />
              <ellipse cx="0" cy="4" rx="9" ry="5" fill="#475569" stroke="#94a3b8" strokeWidth="0.9" />
              <circle cx="0" cy="3" r="3" fill="#5eead4" opacity="0.75" />
            </g>
            <g transform="translate(392 124)">
              <path d="M2 10 v18 l6 2 v-18 z" fill="#1e293b" />
              <ellipse rx="60" ry="13" fill="url(#rotorBlur)" />
              <line className="agri-rotor-blade" x1="-56" y1="0" x2="56" y2="0" stroke="#e2e8f0" strokeOpacity="0.54" strokeWidth="2.5" />
              <ellipse cx="0" cy="4" rx="9" ry="5" fill="#475569" stroke="#94a3b8" strokeWidth="0.9" />
              <circle cx="0" cy="3" r="3" fill="#5eead4" opacity="0.75" />
            </g>

            {/* Front optical sensors */}
            <circle cx="222" cy="134" r="3.4" fill="#0f172a" stroke="#64748b" strokeWidth="0.7" />
            <circle cx="278" cy="136" r="3.4" fill="#0f172a" stroke="#64748b" strokeWidth="0.7" />

            {/* Underbelly gimbal camera emitting NDVI cone */}
            <g transform="translate(252 149)">
              <rect x="-12" y="-3" width="24" height="12" rx="4" fill="#1e293b" stroke="#475569" strokeWidth="0.8" />
              <circle cx="0" cy="6" r="7" fill="#0f172a" stroke="#5eead4" strokeWidth="1.1" />
              <circle cx="0" cy="6" r="5" fill="url(#lensGlow)" filter="url(#tealGlow)" />
              <circle cx="-1.5" cy="4.5" r="1.4" fill="#ffffff" opacity="0.85" />
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}
