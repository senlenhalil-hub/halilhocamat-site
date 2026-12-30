import React, { Suspense, lazy } from 'react';
import { Maximize2 } from 'lucide-react';
import Preview3DCardSVG from './visuals/Preview3DCardSVG';
import {
  AngleProtractor2D,
  Circle2D,
  CoordPlane2D,
  ParallelLines2D,
  Parallelogram2D,
  Polygon2D,
  Pythagoras2D,
  RectGrid2D,
  Rhombus2D,
  Similarity2D,
  Trapezoid2D,
  TriangleAngles2D,
  TriangleArea2D,
} from './visuals/Interactive2DGeometry';
import {
  AlgebraExprLab,
  AlgebraTiles2D,
  BalanceScale,
  BarChart2D,
  ClockTime2D,
  DivisibilityLab,
  ExponentLab,
  FactorTreeLab,
  FractionBar2D,
  InequalityLine,
  MentalMathBoard,
  OrderOfOpsTree,
  PieChart2D,
  PlaceValueTable,
  ProbabilityLab,
  SignedNumberLine,
  SqrtLab,
  UnitStairs2D,
  VennEbobEkok,
} from './visuals/ConceptAndDataLabs';

const WebGL3DLab = lazy(() => import('./visuals/WebGL3DLab'));

const TRUE_3D_TYPES = new Set([
  'cube_3d',
  'rect_prism_3d',
  'triangular_prism_3d',
  'cylinder_3d',
  'cone_3d',
  'pyramid_3d',
  'unit_cubes_3d',
]);

export default function Formula3DVisual({
  visualType,
  visualConfig = {},
  is3D = false,
  onOpenFullScreen,
  compact = false,
  useWebGL = false,
  onAlgebraChange,
}) {
  const real3D = is3D || TRUE_3D_TYPES.has(visualType);

  const renderScene = () => {
    const props = { config: visualConfig, compact, onAlgebraChange };

    if (real3D) {
      if (useWebGL) {
        return (
          <Suspense
            fallback={
              <div className="h-[420px] rounded-2xl bg-slate-950/90 border border-indigo-400/30 flex items-center justify-center text-xs font-extrabold text-sky-300">
                3B WebGL Laboratuvarı yükleniyor...
              </div>
            }
          >
            <WebGL3DLab
              visualType={visualType}
              visualConfig={visualConfig}
              onAlgebraChange={onAlgebraChange}
            />
          </Suspense>
        );
      }
      return <Preview3DCardSVG visualType={visualType} config={visualConfig} />;
    }

    switch (visualType) {
      case 'coord_plane_2d':
        return <CoordPlane2D {...props} />;
      case 'rect_grid_2d':
        return <RectGrid2D {...props} />;
      case 'parallelogram_2d':
        return <Parallelogram2D {...props} />;
      case 'triangle_area_2d':
        return <TriangleArea2D {...props} />;
      case 'rhombus_2d':
        return <Rhombus2D {...props} />;
      case 'trapezoid_2d':
        return <Trapezoid2D {...props} />;
      case 'angle_protractor_2d':
        return <AngleProtractor2D {...props} />;
      case 'triangle_angles_2d':
        return <TriangleAngles2D {...props} />;
      case 'polygon_2d':
        return <Polygon2D {...props} />;
      case 'circle_2d':
        return <Circle2D {...props} />;
      case 'parallel_lines_2d':
        return <ParallelLines2D {...props} />;
      case 'pythagoras_2d':
        return <Pythagoras2D {...props} />;
      case 'similarity_2d':
        return <Similarity2D {...props} />;
      case 'place_value_table':
        return <PlaceValueTable {...props} />;
      case 'order_of_ops_tree':
        return <OrderOfOpsTree {...props} />;
      case 'mental_math_board':
        return <MentalMathBoard {...props} />;
      case 'divisibility_lab':
        return <DivisibilityLab {...props} />;
      case 'factor_tree_lab':
        return <FactorTreeLab {...props} />;
      case 'venn_ebob_ekok':
        return <VennEbobEkok {...props} />;
      case 'signed_number_line':
        return <SignedNumberLine {...props} />;
      case 'inequality_line':
        return <InequalityLine {...props} />;
      case 'exponent_lab':
        return <ExponentLab {...props} />;
      case 'sqrt_lab':
        return <SqrtLab {...props} />;
      case 'balance_scale':
        return <BalanceScale {...props} />;
      case 'algebra_expr_lab':
        return <AlgebraExprLab {...props} />;
      case 'algebra_tiles_2d':
        return <AlgebraTiles2D {...props} />;
      case 'fraction_bar_2d':
        return <FractionBar2D {...props} />;
      case 'bar_chart_2d':
        return <BarChart2D {...props} />;
      case 'pie_chart_2d':
        return <PieChart2D {...props} />;
      case 'probability_lab':
        return <ProbabilityLab {...props} />;
      case 'unit_stairs_2d':
        return <UnitStairs2D {...props} />;
      case 'clock_time_2d':
        return <ClockTime2D {...props} />;
      default:
        return (
          <div className="rounded-xl bg-slate-950/70 border border-white/10 p-4 text-center text-xs text-slate-300">
            Etkileşimli model hazırlanıyor.
          </div>
        );
    }
  };

  return (
    <div
      className={`rounded-2xl bg-gradient-to-br from-[#0B1120] via-[#0F172A] to-[#1E1B4B] border border-indigo-400/30 ${
        compact ? 'p-3' : 'p-4'
      } space-y-2.5`}
    >
      <div className="flex items-center justify-between gap-2 text-[10.5px] font-bold text-slate-300">
        <span>
          {real3D ? '🧊 3B WebGL Geometri Sahnesi' : '📐 Etkileşimli Model'}
        </span>
        {typeof onOpenFullScreen === 'function' && (
          <button
            type="button"
            onClick={onOpenFullScreen}
            className="rounded-lg bg-sky-500/25 hover:bg-sky-500/40 border border-sky-400/30 px-2.5 py-1 text-sky-200 inline-flex items-center gap-1 font-extrabold transition"
          >
            <Maximize2 className="w-3 h-3" />
            <span>{real3D ? '3B İncele' : 'Geniş İncele'}</span>
          </button>
        )}
      </div>
      {renderScene()}
    </div>
  );
}
