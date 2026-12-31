import React from 'react';

/**
 * Kart ızgarasında WebGL context açmadan sıfır gecikmeli,
 * her modüle özel temiz vektörel SVG önizleme.
 */
export default function LabPreviewThumb({ visualType, is3D }) {
  return (
    <div
      className={`relative h-28 rounded-2xl overflow-hidden border flex items-center justify-center ${
        is3D
          ? 'bg-gradient-to-br from-[#081026] via-[#0f172a] to-[#1e1b4b] border-indigo-500/35'
          : 'bg-gradient-to-br from-[#0b132b] via-[#111c3a] to-[#0f172a] border-slate-700/70'
      }`}
    >
      <svg viewBox="0 0 160 90" className="w-full h-full">
        {visualType === 'unit_cubes_3d' && (
          <g transform="translate(52,18)">
            <polygon points="28,12 48,22 28,32 8,22" fill="#38bdf8" opacity="0.85" />
            <polygon points="8,22 28,32 28,54 8,44" fill="#6366f1" opacity="0.8" />
            <polygon points="48,22 28,32 28,54 48,44" fill="#312e81" opacity="0.85" />
            <polygon points="48,32 68,42 48,52 28,42" fill="#34d399" opacity="0.85" />
          </g>
        )}
        {(visualType === 'rect_prism_net_3d' || visualType === 'volume_fill_3d') && (
          <g transform="translate(38,16)">
            <polygon points="18,16 68,16 84,28 34,28" fill="rgba(56,189,248,0.45)" stroke="#bae6fd" strokeWidth="1.5" />
            <polygon points="18,16 34,28 34,60 18,48" fill="rgba(168,85,247,0.42)" stroke="#e9d5ff" strokeWidth="1.5" />
            <polygon points="34,28 84,28 84,60 34,60" fill="rgba(52,211,153,0.42)" stroke="#a7f3d0" strokeWidth="1.5" />
          </g>
        )}
        {visualType === 'right_prisms_3d' && (
          <g transform="translate(46,12)">
            <polygon points="34,8 62,24 6,24" fill="rgba(56,189,248,0.5)" stroke="#bae6fd" strokeWidth="1.5" />
            <polygon points="6,24 62,24 62,64 6,64" fill="rgba(99,102,241,0.4)" stroke="#c7d2fe" strokeWidth="1.5" />
          </g>
        )}
        {visualType === 'cylinder_3d' && (
          <g transform="translate(48,14)">
            <ellipse cx="32" cy="14" rx="24" ry="8" fill="rgba(56,189,248,0.5)" stroke="#bae6fd" strokeWidth="1.5" />
            <rect x="8" y="14" width="48" height="44" fill="rgba(99,102,241,0.38)" stroke="#c7d2fe" strokeWidth="1.5" />
            <ellipse cx="32" cy="58" rx="24" ry="8" fill="rgba(56,189,248,0.45)" stroke="#bae6fd" strokeWidth="1.5" />
            <path d="M 8 58 Q 32 34 56 14" fill="none" stroke="#f43f5e" strokeWidth="2.2" />
          </g>
        )}
        {visualType === 'pyramid_3d' && (
          <g transform="translate(44,12)">
            <polygon points="36,8 68,54 36,68 4,54" fill="rgba(139,92,246,0.38)" stroke="#e9d5ff" strokeWidth="1.5" />
            <line x1="36" y1="8" x2="36" y2="56" stroke="#fbbf24" strokeDasharray="3 2" strokeWidth="1.8" />
            <line x1="36" y1="56" x2="52" y2="61" stroke="#34d399" strokeWidth="1.8" />
          </g>
        )}
        {visualType === 'cone_3d' && (
          <g transform="translate(48,12)">
            <polygon points="32,8 58,58 6,58" fill="rgba(139,92,246,0.38)" stroke="#e9d5ff" strokeWidth="1.5" />
            <ellipse cx="32" cy="58" rx="26" ry="8" fill="rgba(56,189,248,0.45)" stroke="#bae6fd" strokeWidth="1.5" />
            <line x1="32" y1="8" x2="32" y2="58" stroke="#fbbf24" strokeDasharray="3 2" strokeWidth="1.8" />
          </g>
        )}
        {visualType === 'protractor_angles' && (
          <g>
            <path d="M 45 72 A 35 35 0 0 1 115 72" fill="none" stroke="#475569" strokeDasharray="3 3" />
            <line x1="80" y1="72" x2="122" y2="72" stroke="#38bdf8" strokeWidth="2.5" />
            <line x1="80" y1="72" x2="108" y2="30" stroke="#34d399" strokeWidth="2.5" />
            <circle cx="108" cy="30" r="4" fill="#fbbf24" />
          </g>
        )}
        {visualType === 'two_circles_triangle' && (
          <g>
            <circle cx="62" cy="56" r="24" fill="none" stroke="#38bdf8" strokeDasharray="3 3" />
            <circle cx="98" cy="56" r="24" fill="none" stroke="#c084fc" strokeDasharray="3 3" />
            <polygon points="62,56 98,56 80,38" fill="rgba(52,211,153,0.3)" stroke="#34d399" strokeWidth="2" />
          </g>
        )}
        {(visualType === 'rect_area_perimeter' || visualType === 'area_units_100x') && (
          <g transform="translate(46,18)">
            <rect x="0" y="0" width="68" height="52" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" strokeWidth="2" />
            <line x1="22" y1="0" x2="22" y2="52" stroke="#38bdf8" strokeWidth="1" />
            <line x1="45" y1="0" x2="45" y2="52" stroke="#38bdf8" strokeWidth="1" />
            <line x1="0" y1="26" x2="68" y2="26" stroke="#38bdf8" strokeWidth="1" />
          </g>
        )}
        {(visualType === 'distributive_balance' || visualType === 'identities_tiles') && (
          <g transform="translate(38,18)">
            <rect x="0" y="0" width="46" height="46" fill="rgba(56,189,248,0.35)" stroke="#38bdf8" strokeWidth="1.8" />
            <rect x="50" y="0" width="28" height="46" fill="rgba(168,85,247,0.38)" stroke="#c084fc" strokeWidth="1.8" />
          </g>
        )}
        {visualType === 'fraction_decimal_percent' && (
          <g transform="translate(26,28)">
            <rect x="0" y="0" width="27" height="28" fill="#6366f1" stroke="#0f172a" />
            <rect x="27" y="0" width="27" height="28" fill="#6366f1" stroke="#0f172a" />
            <rect x="54" y="0" width="27" height="28" fill="#6366f1" stroke="#0f172a" />
            <rect x="81" y="0" width="27" height="28" fill="#1e293b" stroke="#334155" />
          </g>
        )}
        {(visualType === 'parallel_diagonals_quad' || visualType === 'parallelogram_triangle_area') && (
          <g>
            <polygon points="44,68 112,68 128,24 60,24" fill="rgba(56,189,248,0.28)" stroke="#38bdf8" strokeWidth="2" />
            <line x1="60" y1="24" x2="60" y2="68" stroke="#fbbf24" strokeDasharray="3 2" strokeWidth="2" />
          </g>
        )}
        {(visualType === 'pi_wheel_arc' || visualType === 'circle_rhombus_trapezoid') && (
          <g>
            <circle cx="80" cy="45" r="26" fill="rgba(56,189,248,0.24)" stroke="#38bdf8" strokeWidth="2" />
            <path d="M 80 45 L 106 45 A 26 26 0 0 0 67 22 Z" fill="rgba(251,191,36,0.45)" />
          </g>
        )}
        {visualType === 'shape_pattern_algebra' && (
          <g transform="translate(30,26)">
            <rect x="0" y="24" width="14" height="14" fill="#38bdf8" rx="2" />
            <rect x="26" y="24" width="14" height="14" fill="#38bdf8" rx="2" />
            <rect x="26" y="8" width="14" height="14" fill="#818cf8" rx="2" />
            <rect x="52" y="24" width="14" height="14" fill="#38bdf8" rx="2" />
            <rect x="52" y="8" width="14" height="14" fill="#818cf8" rx="2" />
            <rect x="68" y="24" width="14" height="14" fill="#34d399" rx="2" />
          </g>
        )}
        {(visualType === 'reflection_bisector_2d' || visualType === 'linear_slope_ramp' || visualType === 'transform_similarity_k2') && (
          <g>
            <line x1="25" y1="50" x2="135" y2="50" stroke="#475569" />
            <line x1="80" y1="12" x2="80" y2="82" stroke="#475569" />
            <line x1="42" y1="70" x2="120" y2="20" stroke="#818cf8" strokeWidth="2.5" />
            <circle cx="58" cy="60" r="4" fill="#38bdf8" />
            <circle cx="104" cy="30" r="4" fill="#34d399" />
          </g>
        )}
        {(visualType === 'triangle_helpers_centroid' || visualType === 'triangle_ineq_pythagoras') && (
          <g>
            <polygon points="80,16 124,72 36,72" fill="rgba(52,211,153,0.24)" stroke="#34d399" strokeWidth="2.2" />
            <line x1="80" y1="16" x2="80" y2="72" stroke="#fbbf24" strokeDasharray="3 2" strokeWidth="1.8" />
            <circle cx="80" cy="52" r="3.5" fill="#f43f5e" />
          </g>
        )}
      </svg>

      <span
        className={`absolute top-2 left-2 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
          is3D
            ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
            : 'bg-indigo-500/20 text-indigo-200 border border-indigo-400/35'
        }`}
      >
        {is3D ? '🧊 3B WebGL' : '📐 Dinamik 2B'}
      </span>
    </div>
  );
}
