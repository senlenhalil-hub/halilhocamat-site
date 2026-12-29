import React, { useRef, useState } from 'react';
import { Maximize2, RotateCcw } from 'lucide-react';
import {
  CircleSector3DScene,
  Cone3DScene,
  Cube3DScene,
  Cylinder3DScene,
  ParallelLines3DScene,
  Polygon3DScene,
  Pyramid3DScene,
  Pythagoras3DScene,
  RectPrism3DScene,
  Similarity3DScene,
  TriangleAngles3DScene,
  TriangularPrism3DScene,
} from './visuals/Geometry3DScenes';
import {
  AlgebraTiles3DScene,
  CoordinatePlane3DScene,
  FractionBar3DScene,
  NumberLine3DScene,
} from './visuals/AlgebraAndNumber3DScenes';
import {
  ProbabilityDice3DScene,
  UnitStairs3DScene,
} from './visuals/DataAndMeasure3DScenes';

export default function Formula3DVisual({
  visualType,
  visualConfig = {},
  onOpenFullScreen,
  compact = false,
}) {
  const [rot, setRot] = useState({ x: 8, y: -12 });
  const dragRef = useRef(null);

  const handlePointerDown = (e) => {
    dragRef.current = { x: e.clientX, y: e.clientY, rx: rot.x, ry: rot.y };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    setRot({
      x: Math.max(-35, Math.min(35, dragRef.current.rx - dy * 0.35)),
      y: Math.max(-45, Math.min(45, dragRef.current.ry + dx * 0.35)),
    });
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const renderScene = () => {
    const props = { config: visualConfig, rot };
    switch (visualType) {
      case 'cube_3d':
        return <Cube3DScene {...props} />;
      case 'rect_prism_3d':
        return <RectPrism3DScene {...props} />;
      case 'triangular_prism_3d':
        return <TriangularPrism3DScene {...props} />;
      case 'cylinder_3d':
        return <Cylinder3DScene {...props} />;
      case 'cone_3d':
        return <Cone3DScene {...props} />;
      case 'pyramid_3d':
        return <Pyramid3DScene {...props} />;
      case 'pythagoras_3d':
        return <Pythagoras3DScene {...props} />;
      case 'triangle_angles_3d':
        return <TriangleAngles3DScene {...props} />;
      case 'polygon_3d':
        return <Polygon3DScene {...props} />;
      case 'circle_sector_3d':
        return <CircleSector3DScene {...props} />;
      case 'parallel_lines_3d':
        return <ParallelLines3DScene {...props} />;
      case 'similarity_3d':
        return <Similarity3DScene {...props} />;
      case 'coordinate_plane_3d':
        return <CoordinatePlane3DScene {...props} />;
      case 'fraction_bar_3d':
        return <FractionBar3DScene {...props} />;
      case 'number_line_3d':
        return <NumberLine3DScene {...props} />;
      case 'algebra_tiles_3d':
        return <AlgebraTiles3DScene {...props} />;
      case 'probability_dice_3d':
        return <ProbabilityDice3DScene {...props} />;
      case 'unit_stairs_3d':
        return <UnitStairs3DScene {...props} />;
      default:
        return <Cube3DScene {...props} />;
    }
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`rounded-2xl bg-gradient-to-br from-[#0B1120] via-[#0F172A] to-[#1E1B4B] border border-indigo-400/30 ${
        compact ? 'p-3' : 'p-4'
      } select-none touch-pan-y space-y-2`}
    >
      <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-slate-300">
        <span>🧊 3B Sahne (Sürükleyerek döndür)</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setRot({ x: 8, y: -12 })}
            className="rounded-lg bg-white/10 hover:bg-white/20 px-1.5 py-0.5 text-slate-200 inline-flex items-center gap-1"
            title="Açıyı Sıfırla"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
          {typeof onOpenFullScreen === 'function' && (
            <button
              type="button"
              onClick={onOpenFullScreen}
              className="rounded-lg bg-sky-500/25 hover:bg-sky-500/40 border border-sky-400/30 px-2 py-0.5 text-sky-200 inline-flex items-center gap-1 font-extrabold"
            >
              <Maximize2 className="w-3 h-3" />
              <span>3B İncele</span>
            </button>
          )}
        </div>
      </div>
      {renderScene()}
    </div>
  );
}
