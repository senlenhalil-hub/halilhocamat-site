import React, { Component, useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  Box,
  Compass,
  Eye,
  Grid3X3,
  Layers,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Scissors,
  Sparkles,
} from 'lucide-react';

/* ============================================================================
 * ErrorBoundary: WebGL / Three.js çökerse tüm React uygulamasını korur
 * ============================================================================ */
export class ThreeErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || '3B sahne başlatılırken beklenmedik bir hata oluştu.',
    };
  }

  componentDidCatch(error) {
    // Sessizce yakala, uygulama çökmesin
    if (typeof console !== 'undefined') {
      console.warn('[ThreeMathCanvas] Yakalanan hata:', error);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center h-[380px] sm:h-[440px] rounded-2xl bg-slate-900 border border-slate-700 p-6 text-center text-slate-200 gap-3">
          <Box className="w-10 h-10 text-amber-400" />
          <div className="text-sm font-extrabold">3B WebGL Sahnesi Yüklenemedi</div>
          <p className="text-xs text-slate-400 max-w-sm">
            Tarayıcınız şu an WebGL bağlamını başlatamadı. Aşağıdaki butonla sahneyi yeniden deneyebilirsiniz.
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-extrabold text-white"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>3B Sahneyi Yeniden Yükle</span>
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

/* ============================================================================
 * Yardımcı Malzeme & Geometri Fonksiyonları
 * ============================================================================ */
function disposeObject3D(root) {
  if (!root) return;
  root.traverse((obj) => {
    if (obj.geometry && typeof obj.geometry.dispose === 'function') {
      obj.geometry.dispose();
    }
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (m && typeof m.dispose === 'function') m.dispose();
      });
    }
  });
}

function makeGlassMaterial(colorHex, wireframe = false, opacity = 0.72) {
  return new THREE.MeshPhysicalMaterial({
    color: colorHex,
    transparent: !wireframe,
    opacity: wireframe ? 1 : opacity,
    roughness: 0.22,
    metalness: 0.08,
    side: THREE.DoubleSide,
    wireframe,
    depthWrite: wireframe,
  });
}

function makeEdgeLines(geometry, colorHex = 0xe2e8f0) {
  const edges = new THREE.EdgesGeometry(geometry, 20);
  const mat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.92 });
  return new THREE.LineSegments(edges, mat);
}

function makeSegment(p1, p2, colorHex = 0xfbbf24, dashed = false) {
  const geom = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(...p1),
    new THREE.Vector3(...p2),
  ]);
  const mat = dashed
    ? new THREE.LineDashedMaterial({ color: colorHex, dashSize: 0.16, gapSize: 0.1 })
    : new THREE.LineBasicMaterial({ color: colorHex });
  const line = new THREE.Line(geom, mat);
  if (dashed) line.computeLineDistances();
  return line;
}

function makeRightAngleMark(origin, dirA, dirB, size = 0.24, colorHex = 0xfef08a) {
  const o = new THREE.Vector3(...origin);
  const u = new THREE.Vector3(...dirA).normalize().multiplyScalar(size);
  const v = new THREE.Vector3(...dirB).normalize().multiplyScalar(size);
  const p1 = o.clone().add(u);
  const p2 = p1.clone().add(v);
  const p3 = o.clone().add(v);
  const geom = new THREE.BufferGeometry().setFromPoints([p1, p2, p3]);
  return new THREE.Line(geom, new THREE.LineBasicMaterial({ color: colorHex }));
}

function createFacePlane(w, h, colorHex, wireframe, opacity = 0.72) {
  const group = new THREE.Group();
  const geom = new THREE.PlaneGeometry(w, h);
  const mesh = new THREE.Mesh(geom, makeGlassMaterial(colorHex, wireframe, opacity));
  const edges = makeEdgeLines(geom, 0xf8fafc);
  group.add(mesh, edges);
  return group;
}

/* ============================================================================
 * 7 Gerçek 3B Geometri Kurucu (Her biri parametrelerle canlı ölçeklenir)
 * ============================================================================ */

// 1) MAT.7.4.1 — 3B Birim Küp Atölyesi
function buildUnitCubes3D(group, { cubes = [], wireframe }) {
  const cubeGeom = new THREE.BoxGeometry(0.96, 0.96, 0.96);
  const palette = [0x38bdf8, 0x6366f1, 0x34d399, 0xf59e0b];
  cubes.forEach(([x, y, z]) => {
    const color = palette[Math.abs(y) % palette.length];
    const mat = makeGlassMaterial(color, wireframe, 0.86);
    const mesh = new THREE.Mesh(cubeGeom.clone(), mat);
    mesh.position.set(x - 1.5, y + 0.5, z - 1.5);
    mesh.userData = { isUnitCube: true, coord: [x, y, z] };
    const edges = makeEdgeLines(mesh.geometry, 0xffffff);
    mesh.add(edges);
    group.add(mesh);
  });

  // 4x4 tıklanabilir taban plakası
  const padGeom = new THREE.BoxGeometry(0.96, 0.06, 0.96);
  for (let x = 0; x < 4; x++) {
    for (let z = 0; z < 4; z++) {
      const pad = new THREE.Mesh(
        padGeom.clone(),
        new THREE.MeshStandardMaterial({
          color: (x + z) % 2 === 0 ? 0x1e293b : 0x334155,
          roughness: 0.8,
        })
      );
      pad.position.set(x - 1.5, -0.03, z - 1.5);
      pad.userData = { isBasePad: true, coord: [x, 0, z] };
      group.add(pad);
    }
  }
}

// 2) MAT.7.4.2 — 3B Dikdörtgenler Prizması: Çoklu Açınım & Yüzey Alanı
function buildRectPrismNet3D(group, { params, unfold, wireframe, showSections, extra }) {
  const scale = 0.45;
  const a = (params.a || 4) * scale;
  const b = (params.b || 3) * scale;
  const c = (params.c || 2) * scale;
  const t = Math.max(0, Math.min(1, unfold));
  const foldAngle = (1 - t) * (Math.PI / 2); // 0 = tam açık düzlem, 1 = kapalı prizma
  const layout = extra?.netLayout || 'cross';

  // Renk kodları: ab (taban/üst) = mavi, ac (ön/arka) = zümrüt, bc (sağ/sol) = mor
  const cAB = 0x38bdf8;
  const cAC = 0x34d399;
  const cBC = 0xa855f7;

  // Taban yüzü (y = 0 düzleminde sabit)
  const base = createFacePlane(a, b, cAB, wireframe, 0.74);
  base.rotation.x = -Math.PI / 2;
  group.add(base);

  // Ön yüz (+z kenarından menteşeli)
  const frontPivot = new THREE.Group();
  frontPivot.position.set(0, 0, b / 2);
  frontPivot.rotation.x = -foldAngle;
  const frontFace = createFacePlane(a, c, cAC, wireframe, 0.72);
  frontFace.rotation.x = -Math.PI / 2;
  frontFace.position.set(0, 0, c / 2);
  frontPivot.add(frontFace);
  group.add(frontPivot);

  // Arka yüz (-z kenarından menteşeli) + Üst yüz (arka yüzün ucundan menteşeli)
  const backPivot = new THREE.Group();
  backPivot.position.set(0, 0, -b / 2);
  backPivot.rotation.x = foldAngle;
  const backFace = createFacePlane(a, c, cAC, wireframe, 0.72);
  backFace.rotation.x = -Math.PI / 2;
  backFace.position.set(0, 0, -c / 2);
  backPivot.add(backFace);

  const topPivot = new THREE.Group();
  topPivot.position.set(0, 0, -c);
  topPivot.rotation.x = foldAngle;
  const topFace = createFacePlane(a, b, cAB, wireframe, 0.74);
  topFace.rotation.x = -Math.PI / 2;
  topFace.position.set(0, 0, -b / 2);
  topPivot.add(topFace);
  backPivot.add(topPivot);
  group.add(backPivot);

  // Sol yüz
  if (layout === 'stairs') {
    // Merdiven açınım: sol yüz ön yüzün sol kenarından menteşeli
    const leftPivot = new THREE.Group();
    leftPivot.position.set(-a / 2, 0, 0);
    leftPivot.rotation.z = -foldAngle;
    const leftFace = createFacePlane(c, b, cBC, wireframe, 0.72);
    leftFace.rotation.x = -Math.PI / 2;
    leftFace.position.set(-c / 2, 0, 0);
    leftPivot.add(leftFace);
    group.add(leftPivot);

    // Sağ yüz üst yüzün sağ kenarından menteşeli
    const rightPivot = new THREE.Group();
    rightPivot.position.set(a / 2, 0, -b / 2);
    rightPivot.rotation.z = foldAngle;
    const rightFace = createFacePlane(c, b, cBC, wireframe, 0.72);
    rightFace.rotation.x = -Math.PI / 2;
    rightFace.position.set(c / 2, 0, 0);
    rightPivot.add(rightFace);
    topPivot.add(rightPivot);
  } else {
    // Klasik Haç (T-Kesim) açınım
    const leftPivot = new THREE.Group();
    leftPivot.position.set(-a / 2, 0, 0);
    leftPivot.rotation.z = -foldAngle;
    const leftFace = createFacePlane(c, b, cBC, wireframe, 0.72);
    leftFace.rotation.x = -Math.PI / 2;
    leftFace.position.set(-c / 2, 0, 0);
    leftPivot.add(leftFace);
    group.add(leftPivot);

    const rightPivot = new THREE.Group();
    rightPivot.position.set(a / 2, 0, 0);
    rightPivot.rotation.z = foldAngle;
    const rightFace = createFacePlane(c, b, cBC, wireframe, 0.72);
    rightFace.rotation.x = -Math.PI / 2;
    rightFace.position.set(c / 2, 0, 0);
    rightPivot.add(rightFace);
    group.add(rightPivot);
  }

  if (showSections && t < 0.15) {
    // İç cisim köşegeni ve yükseklik çizgisi
    group.add(makeSegment([-a / 2, 0, b / 2], [a / 2, c, -b / 2], 0xfbbf24, true));
    group.add(makeSegment([a / 2, 0, -b / 2], [a / 2, c, -b / 2], 0xf43f5e, false));
    group.add(makeRightAngleMark([a / 2, 0, -b / 2], [-1, 0, 0], [0, 1, 0], 0.18));
  }
}

// 3) MAT.7.4.3–5 — 3B Hacim Doldurma & 1 dm³ = 1 L
function buildVolumeFill3D(group, { params, wireframe, proofActive, extra }) {
  const a = Math.max(1, Math.round(params.a || 4));
  const b = Math.max(1, Math.round(params.b || 3));
  const c = Math.max(1, Math.round(params.c || 2));
  const s = 0.55;
  const W = a * s;
  const D = b * s;
  const H = c * s;

  // Dış cam prizma çerçevesi
  const outerGeom = new THREE.BoxGeometry(W, H, D);
  const outerMesh = new THREE.Mesh(outerGeom, makeGlassMaterial(0x94a3b8, wireframe, 0.14));
  outerMesh.position.set(0, H / 2, 0);
  const outerEdges = makeEdgeLines(outerGeom, 0xe2e8f0);
  outerEdges.position.set(0, H / 2, 0);
  group.add(outerMesh, outerEdges);

  const isLiterMode = Boolean(extra?.literMode);
  const fillRatio = proofActive ? (extra?.fillProgress ?? 1) : 1;

  if (isLiterMode) {
    // 1 dm³ = 1 L su dolumu görseli
    const waterH = Math.max(0.05, H * fillRatio);
    const waterGeom = new THREE.BoxGeometry(W * 0.97, waterH, D * 0.97);
    const waterMesh = new THREE.Mesh(waterGeom, makeGlassMaterial(0x0ea5e9, false, 0.58));
    waterMesh.position.set(0, waterH / 2 + 0.01, 0);
    group.add(waterMesh);
  } else {
    // Birim küplerle katman katman doldurma
    const total = a * b * c;
    const countToShow = Math.max(1, Math.round(total * fillRatio));
    const unitGeom = new THREE.BoxGeometry(s * 0.93, s * 0.93, s * 0.93);
    const layerColors = [0x38bdf8, 0x818cf8, 0x34d399, 0xfbbf24, 0xf472b6, 0x2dd4bf];
    let idx = 0;
    for (let y = 0; y < c; y++) {
      for (let z = 0; z < b; z++) {
        for (let x = 0; x < a; x++) {
          if (idx >= countToShow) break;
          const mesh = new THREE.Mesh(
            unitGeom.clone(),
            makeGlassMaterial(layerColors[y % layerColors.length], wireframe, 0.82)
          );
          mesh.position.set(
            (x - (a - 1) / 2) * s,
            (y + 0.5) * s,
            (z - (b - 1) / 2) * s
          );
          mesh.add(makeEdgeLines(mesh.geometry, 0xf8fafc));
          group.add(mesh);
          idx++;
        }
      }
    }
  }
}

// 4) M.8.3.4.1 — 3B Dik Prizmalar (Üçgen, Kare, Dikdörtgen, Altıgen)
function buildRightPrisms3D(group, { params, unfold, wireframe, showSections, extra }) {
  const shape = extra?.prismType || 'triangular';
  const scale = 0.44;
  const a = (params.a || 4) * scale;
  const h = (params.h || 5) * scale;
  const t = Math.max(0, Math.min(1, unfold));
  const foldAngle = (1 - t) * (Math.PI / 2);

  if (shape === 'rectangular') {
    buildRectPrismNet3D(group, {
      params: { a: params.a || 4, b: Math.max(2, (params.a || 4) - 1), c: params.h || 5 },
      unfold,
      wireframe,
      showSections,
      extra: { netLayout: 'cross' },
    });
    return;
  }

  const sides = shape === 'triangular' ? 3 : shape === 'square' ? 4 : 6;
  const R = a / (2 * Math.sin(Math.PI / sides));
  const apothem = R * Math.cos(Math.PI / sides);

  // Çokgen taban Shape oluştur
  const polyShape = new THREE.Shape();
  for (let i = 0; i < sides; i++) {
    const ang = (i * 2 * Math.PI) / sides - Math.PI / 2 + Math.PI / sides;
    const x = R * Math.cos(ang);
    const y = R * Math.sin(ang);
    if (i === 0) polyShape.moveTo(x, y);
    else polyShape.lineTo(x, y);
  }
  polyShape.closePath();

  const polyGeom = new THREE.ShapeGeometry(polyShape);
  const baseMesh = new THREE.Mesh(polyGeom, makeGlassMaterial(0x38bdf8, wireframe, 0.78));
  baseMesh.rotation.x = -Math.PI / 2;
  baseMesh.add(makeEdgeLines(polyGeom, 0xffffff));
  group.add(baseMesh);

  // Yan yüzler: her kenardan menteşeli dikdörtgen
  for (let i = 0; i < sides; i++) {
    const ang1 = (i * 2 * Math.PI) / sides - Math.PI / 2 + Math.PI / sides;
    const ang2 = ((i + 1) * 2 * Math.PI) / sides - Math.PI / 2 + Math.PI / sides;
    const midAngle = (ang1 + ang2) / 2;

    const pivot = new THREE.Group();
    pivot.position.set(apothem * Math.cos(midAngle), 0, -apothem * Math.sin(midAngle));
    pivot.rotation.y = midAngle - Math.PI / 2;

    const hinge = new THREE.Group();
    hinge.rotation.x = foldAngle;
    const sideFace = createFacePlane(a, h, i % 2 === 0 ? 0x6366f1 : 0x8b5cf6, wireframe, 0.68);
    sideFace.rotation.x = -Math.PI / 2;
    sideFace.position.set(0, 0, -h / 2);
    hinge.add(sideFace);

    // 0. yan yüzün ucuna üst tabanı menteşele
    if (i === 0) {
      const topHinge = new THREE.Group();
      topHinge.position.set(0, 0, -h);
      topHinge.rotation.x = foldAngle;
      const topPoly = new THREE.Mesh(polyGeom.clone(), makeGlassMaterial(0x38bdf8, wireframe, 0.78));
      topPoly.rotation.x = -Math.PI / 2;
      topPoly.position.set(0, 0, -apothem);
      topPoly.add(makeEdgeLines(topPoly.geometry, 0xffffff));
      topHinge.add(topPoly);
      hinge.add(topHinge);
    }

    pivot.add(hinge);
    group.add(pivot);
  }

  if (showSections && t < 0.15) {
    group.add(makeSegment([0, 0, 0], [0, h, 0], 0xfbbf24, true));
    group.add(makeRightAngleMark([0, 0, 0], [1, 0, 0], [0, 1, 0], 0.2));
  }
}

// 5) M.8.3.4.2–4 — 3B Dik Dairesel Silindir (Sürekli Açınım + Karınca Yolu)
function buildCylinder3D(group, { params, unfold, wireframe, showSections, proofActive }) {
  const scale = 0.36;
  const r = (params.r || 3) * scale;
  const h = (params.h || 6) * scale;
  const t = Math.max(0, Math.min(1, unfold));
  const segs = 48;
  const circ = 2 * Math.PI * r;

  // Sürekli açılan yanal yüzey (t=0: kapalı silindir, t=1: 2πr × h düz dikdörtgen)
  const positions = [];
  const indices = [];
  const wrapAngle = Math.max(0.001, (1 - t) * Math.PI * 2);
  const effRadius = circ / wrapAngle;

  for (let i = 0; i <= segs; i++) {
    const u = i / segs - 0.5; // -0.5 .. +0.5
    const theta = u * wrapAngle;
    const x = effRadius * Math.sin(theta);
    const z = effRadius * (1 - Math.cos(theta)) - (1 - t) * r;
    // Alt ve üst köşeler
    positions.push(x, 0, z);
    positions.push(x, h, z);
  }
  for (let i = 0; i < segs; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, c, b, b, c, d);
  }
  const latGeom = new THREE.BufferGeometry();
  latGeom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  latGeom.setIndex(indices);
  latGeom.computeVertexNormals();
  const latMesh = new THREE.Mesh(latGeom, makeGlassMaterial(0x6366f1, wireframe, 0.68));
  group.add(latMesh);

  // Alt ve üst kenar çerçeve çizgileri
  const botPts = [];
  const topPts = [];
  for (let i = 0; i <= segs; i++) {
    botPts.push(new THREE.Vector3(positions[i * 6], positions[i * 6 + 1], positions[i * 6 + 2]));
    topPts.push(new THREE.Vector3(positions[i * 6 + 3], positions[i * 6 + 4], positions[i * 6 + 5]));
  }
  const edgeMat = new THREE.LineBasicMaterial({ color: 0xe2e8f0 });
  group.add(
    new THREE.Line(new THREE.BufferGeometry().setFromPoints(botPts), edgeMat),
    new THREE.Line(new THREE.BufferGeometry().setFromPoints(topPts), edgeMat)
  );

  // Üst ve alt daire kapakları — dikdörtgene daima teğet menteşeli!
  const circleGeom = new THREE.CircleGeometry(r, 48);
  const backZ = -(1 - t) * r;

  // Alt kapak: z = backZ ekseninden menteşeli
  const botPivot = new THREE.Group();
  botPivot.position.set(0, 0, backZ);
  botPivot.rotation.x = t * (Math.PI / 2); // t=0 yatay, t=1 dikey (dikdörtgenle aynı düzlemde)
  const botDisc = new THREE.Mesh(circleGeom, makeGlassMaterial(0x38bdf8, wireframe, 0.78));
  botDisc.rotation.x = -Math.PI / 2;
  botDisc.position.set(0, 0, r);
  botDisc.add(makeEdgeLines(circleGeom, 0xffffff));
  botPivot.add(botDisc);
  group.add(botPivot);

  // Üst kapak: y = h, z = backZ ekseninden menteşeli
  const topPivot = new THREE.Group();
  topPivot.position.set(0, h, backZ);
  topPivot.rotation.x = -t * (Math.PI / 2);
  const topDisc = new THREE.Mesh(circleGeom.clone(), makeGlassMaterial(0x38bdf8, wireframe, 0.78));
  topDisc.rotation.x = -Math.PI / 2;
  topDisc.position.set(0, 0, r);
  topDisc.add(makeEdgeLines(topDisc.geometry, 0xffffff));
  topPivot.add(topDisc);
  group.add(topPivot);

  // İç yükseklik & yarıçap kesiti
  if (showSections && t < 0.25) {
    group.add(makeSegment([0, 0, 0], [0, h, 0], 0xfbbf24, true));
    group.add(makeSegment([0, 0, 0], [r, 0, 0], 0x34d399, false));
    group.add(makeRightAngleMark([0, 0, 0], [1, 0, 0], [0, 1, 0], 0.2));
  }

  // En Kısa Karınca Yolu (LGS Görsel İspatı) — hem kapalıda helis hem açıkta diyagonal!
  if (proofActive) {
    const antPts = [];
    for (let i = 0; i <= segs; i++) {
      const frac = i / segs;
      const u = frac - 0.5;
      const theta = u * wrapAngle;
      const x = effRadius * Math.sin(theta);
      const z = effRadius * (1 - Math.cos(theta)) - (1 - t) * r + 0.02;
      const y = frac * h;
      antPts.push(new THREE.Vector3(x, y, z));
    }
    const antCurve = new THREE.CatmullRomCurve3(antPts);
    const tubeGeom = new THREE.TubeGeometry(antCurve, 48, 0.045, 8, false);
    const tubeMesh = new THREE.Mesh(
      tubeGeom,
      new THREE.MeshBasicMaterial({ color: 0xf43f5e })
    );
    group.add(tubeMesh);
  }
}

// 6) M.8.3.4.5 — 3B Dik Kare Piramit (İç Pisagor & Açınım)
function buildPyramid3D(group, { params, unfold, wireframe, showSections }) {
  const scale = 0.42;
  const a = (params.a || 6) * scale;
  const h = (params.h || 4) * scale;
  const halfA = a / 2;
  const hy = Math.hypot(h, halfA); // yan yüz yüksekliği
  const t = Math.max(0, Math.min(1, unfold));

  // Taban karesi
  const base = createFacePlane(a, a, 0x38bdf8, wireframe, 0.75);
  base.rotation.x = -Math.PI / 2;
  group.add(base);

  // Kapalı eğim açısı: taban düzlemi ile yan yüz arasındaki açı
  const closedDihedral = Math.atan2(h, halfA); // ~0..pi/2
  // t=0: kapalı (π - closedDihedral), t=1: tamamen yere serilmiş (0)
  const foldRot = (1 - t) * (Math.PI - closedDihedral);

  // 4 eş ikizkenar üçgen yan yüz
  const triShape = new THREE.Shape();
  triShape.moveTo(-halfA, 0);
  triShape.lineTo(halfA, 0);
  triShape.lineTo(0, hy);
  triShape.closePath();
  const triGeom = new THREE.ShapeGeometry(triShape);

  const dirs = [
    { pos: [0, 0, halfA], rotY: 0 },
    { pos: [halfA, 0, 0], rotY: Math.PI / 2 },
    { pos: [0, 0, -halfA], rotY: Math.PI },
    { pos: [-halfA, 0, 0], rotY: -Math.PI / 2 },
  ];

  dirs.forEach(({ pos, rotY }, idx) => {
    const outer = new THREE.Group();
    outer.position.set(...pos);
    outer.rotation.y = rotY;

    const hinge = new THREE.Group();
    hinge.rotation.x = Math.PI / 2 - foldRot;
    const mesh = new THREE.Mesh(
      triGeom.clone(),
      makeGlassMaterial(idx % 2 === 0 ? 0x8b5cf6 : 0x6366f1, wireframe, 0.66)
    );
    mesh.add(makeEdgeLines(mesh.geometry, 0xf8fafc));
    hinge.add(mesh);
    outer.add(hinge);
    group.add(outer);
  });

  // İç Pisagor Dik Üçgeni: h — (a/2) — h_y ve 90° karesi
  if (showSections && t < 0.25) {
    group.add(makeSegment([0, 0, 0], [0, h, 0], 0xfbbf24, true)); // h
    group.add(makeSegment([0, 0, 0], [0, 0, halfA], 0x34d399, false)); // a/2
    group.add(makeSegment([0, h, 0], [0, 0, halfA], 0xf43f5e, false)); // h_y
    group.add(makeRightAngleMark([0, 0, 0], [0, 0, 1], [0, 1, 0], 0.22));
  }
}

// 7) M.8.3.4.6 — 3B Dik Dairesel Koni (Ana Doğru & Dilim Açınım)
function buildCone3D(group, { params, unfold, wireframe, showSections }) {
  const scale = 0.42;
  const r = (params.r || 3) * scale;
  const h = (params.h || 4) * scale;
  const l = Math.hypot(r, h);
  const t = Math.max(0, Math.min(1, unfold));
  const segs = 48;

  // Sürekli açılan koni yanal yüzeyi:
  // t=0: kapalı koni (yarıçap r, tepe (0,h,0))
  // t=1: düz daire dilimi (yarıçap l, merkez açısı α = 2π·(r/l))
  const alpha = (2 * Math.PI * r) / l;
  const coneApexHalf = Math.asin(Math.min(0.999, r / l));
  // Tepe açısı t arttıkça π/2'ye (düzleme) doğru açılır
  const currentHalfAngle = coneApexHalf + t * (Math.PI / 2 - coneApexHalf);
  const currentRadius = l * Math.sin(currentHalfAngle);
  const currentHeight = l * Math.cos(currentHalfAngle);
  const currentSweep = (2 * Math.PI * r) / Math.max(0.001, currentRadius);

  const positions = [];
  const indices = [];
  // Merkez tepe noktası (index 0)
  const apexZ = -t * (l * 0.3);
  positions.push(0, currentHeight, apexZ);

  const arcPts = [];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs - 0.5;
    const phi = u * currentSweep;
    const x = currentRadius * Math.sin(phi);
    const z = currentRadius * Math.cos(phi) - (1 - t) * 0 + apexZ - t * (currentRadius - r) * 0.25;
    // t=0'da daire merkezi (0,0,0) olsun:
    const x0 = r * Math.sin(u * Math.PI * 2);
    const z0 = r * Math.cos(u * Math.PI * 2);
    // t=1'de düz daire dilimi (tepe (0, 0.02, -l/2), yay +z yönünde):
    const phi1 = u * alpha;
    const x1 = l * Math.sin(phi1);
    const z1 = -l / 2 + l * Math.cos(phi1);

    const px = x0 * (1 - t) + x1 * t;
    const py = 0 * (1 - t) + 0.02 * t;
    const pz = z0 * (1 - t) + z1 * t;
    positions.push(px, py, pz);
    arcPts.push(new THREE.Vector3(px, py, pz));
  }
  // Tepe noktasını da (0,h,0) -> (0, 0.02, -l/2) interpole et
  positions[0] = 0;
  positions[1] = h * (1 - t) + 0.02 * t;
  positions[2] = 0 * (1 - t) + (-l / 2) * t;

  for (let i = 1; i <= segs; i++) {
    indices.push(0, i, i + 1);
  }

  const latGeom = new THREE.BufferGeometry();
  latGeom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  latGeom.setIndex(indices);
  latGeom.computeVertexNormals();
  const latMesh = new THREE.Mesh(latGeom, makeGlassMaterial(0x8b5cf6, wireframe, 0.68));
  group.add(latMesh);

  // Yay ve iki yan ana doğru kenarı
  const edgeMat = new THREE.LineBasicMaterial({ color: 0xf8fafc });
  const apexV = new THREE.Vector3(positions[0], positions[1], positions[2]);
  group.add(
    new THREE.Line(new THREE.BufferGeometry().setFromPoints(arcPts), edgeMat),
    new THREE.Line(new THREE.BufferGeometry().setFromPoints([apexV, arcPts[0]]), edgeMat),
    new THREE.Line(new THREE.BufferGeometry().setFromPoints([apexV, arcPts[arcPts.length - 1]]), edgeMat)
  );

  // Taban dairesi: kapalıda (0,0,0), açıkta dilimin en ucuna teğet (0, 0.02, l/2 + r)
  const circleGeom = new THREE.CircleGeometry(r, 48);
  const baseDisc = new THREE.Mesh(circleGeom, makeGlassMaterial(0x38bdf8, wireframe, 0.78));
  baseDisc.rotation.x = -Math.PI / 2;
  baseDisc.position.set(0, 0.01, t * (l / 2 + r));
  baseDisc.add(makeEdgeLines(circleGeom, 0xffffff));
  group.add(baseDisc);

  // İç h - r - l dik üçgeni
  if (showSections && t < 0.25) {
    group.add(makeSegment([0, 0, 0], [0, h, 0], 0xfbbf24, true)); // h
    group.add(makeSegment([0, 0, 0], [r, 0, 0], 0x34d399, false)); // r
    group.add(makeSegment([0, h, 0], [r, 0, 0], 0xf43f5e, false)); // l
    group.add(makeRightAngleMark([0, 0, 0], [1, 0, 0], [0, 1, 0], 0.22));
  }
}

/* ============================================================================
 * Ana Saf Three.js Bileşeni
 * ============================================================================ */
function ThreeMathCanvasInner({
  visualType,
  params = {},
  proofActive = false,
  extra = {},
  onExtraChange,
}) {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const contentGroupRef = useRef(null);
  const rendererRef = useRef(null);
  const autoRotateRef = useRef(false);

  const [wireframe, setWireframe] = useState(false);
  const [showSections, setShowSections] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [unfold, setUnfold] = useState(0); // 0..1
  const [playingNet, setPlayingNet] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [cubeTool, setCubeTool] = useState('add'); // 'add' | 'remove'

  const hasNet = [
    'rect_prism_net_3d',
    'right_prisms_3d',
    'cylinder_3d',
    'pyramid_3d',
    'cone_3d',
  ].includes(visualType);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  // Görsel ispat açıldığında açınımı veya dolumu tetikle
  useEffect(() => {
    if (hasNet && visualType !== 'cylinder_3d') {
      setUnfold(proofActive ? 1 : 0);
    }
  }, [proofActive, hasNet, visualType]);

  // Oynat / Duraklat açınım animasyonu
  useEffect(() => {
    if (!playingNet) return undefined;
    let dir = unfold >= 0.98 ? -1 : 1;
    let rafId = 0;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setUnfold((prev) => {
        let next = prev + dir * dt * 0.45;
        if (next >= 1) {
          next = 1;
          dir = -1;
        } else if (next <= 0) {
          next = 0;
          dir = 1;
        }
        return next;
      });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playingNet]);

  // WebGLRenderer + Scene + OrbitControls yaşam döngüsü (tek seferde mount)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setContextLost(true);
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || 480, container.clientHeight || 400);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      42,
      (container.clientWidth || 480) / (container.clientHeight || 400),
      0.1,
      100
    );
    camera.position.set(4.6, 3.6, 5.2);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 2.2;
    controls.maxDistance = 16;
    controls.target.set(0, 0.9, 0);
    controls.update();
    controlsRef.current = controls;

    // Stüdyo aydınlatması
    const amb = new THREE.AmbientLight(0xffffff, 0.72);
    const dir1 = new THREE.DirectionalLight(0xffffff, 0.95);
    dir1.position.set(6, 10, 7);
    const dir2 = new THREE.DirectionalLight(0x93c5fd, 0.45);
    dir2.position.set(-6, 4, -5);
    scene.add(amb, dir1, dir2);

    // İnce taban ızgarası
    const grid = new THREE.GridHelper(12, 24, 0x475569, 0x1e293b);
    grid.position.y = -0.01;
    scene.add(grid);

    const contentGroup = new THREE.Group();
    scene.add(contentGroup);
    contentGroupRef.current = contentGroup;

    // Context kaybı koruması
    const onLost = (e) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onRestored = () => setContextLost(false);
    renderer.domElement.addEventListener('webglcontextlost', onLost);
    renderer.domElement.addEventListener('webglcontextrestored', onRestored);

    // ResizeObserver
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width < 10 || rect.height < 10) return;
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
      renderer.setSize(rect.width, rect.height);
    });
    ro.observe(container);

    // 60fps render döngüsü
    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      controls.autoRotate = autoRotateRef.current;
      controls.autoRotateSpeed = 1.6;
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onRestored);
      controls.dispose();
      disposeObject3D(contentGroup);
      disposeObject3D(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      rendererRef.current = null;
      sceneRef.current = null;
      contentGroupRef.current = null;
    };
  }, []);

  // Geometriyi parametreler değiştikçe yeniden kur (WebGL context sıfırlanmaz!)
  useEffect(() => {
    const group = contentGroupRef.current;
    if (!group) return;
    disposeObject3D(group);
    group.clear();

    if (visualType === 'unit_cubes_3d') {
      buildUnitCubes3D(group, {
        cubes: extra?.cubes || [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 0, 1]],
        wireframe,
      });
    } else if (visualType === 'rect_prism_net_3d') {
      buildRectPrismNet3D(group, { params, unfold, wireframe, showSections, extra });
    } else if (visualType === 'volume_fill_3d') {
      buildVolumeFill3D(group, { params, wireframe, proofActive, extra });
    } else if (visualType === 'right_prisms_3d') {
      buildRightPrisms3D(group, { params, unfold, wireframe, showSections, extra });
    } else if (visualType === 'cylinder_3d') {
      buildCylinder3D(group, { params, unfold, wireframe, showSections, proofActive });
    } else if (visualType === 'pyramid_3d') {
      buildPyramid3D(group, { params, unfold, wireframe, showSections });
    } else if (visualType === 'cone_3d') {
      buildCone3D(group, { params, unfold, wireframe, showSections });
    }
  }, [visualType, params, unfold, wireframe, showSections, proofActive, extra]);

  // Birim küp atölyesinde tıklayarak küp ekle / sil (Raycaster)
  const handleCanvasClick = useCallback(
    (e) => {
      if (visualType !== 'unit_cubes_3d' || !rendererRef.current || !cameraRef.current || !contentGroupRef.current) {
        return;
      }
      const rect = rendererRef.current.domElement.getBoundingClientRect();
      const mouse = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(mouse, cameraRef.current);
      const hits = raycaster.intersectObjects(contentGroupRef.current.children, false);
      if (!hits.length) return;
      const hit = hits[0];
      const cubes = Array.isArray(extra?.cubes) ? [...extra.cubes] : [];
      const key = (c) => `${c[0]},${c[1]},${c[2]}`;

      if (cubeTool === 'remove' && hit.object.userData?.isUnitCube) {
        if (cubes.length <= 1) return;
        const target = key(hit.object.userData.coord);
        onExtraChange?.({ ...extra, cubes: cubes.filter((c) => key(c) !== target) });
        return;
      }

      if (cubeTool === 'add') {
        let nextCoord = null;
        if (hit.object.userData?.isBasePad) {
          const [bx, , bz] = hit.object.userData.coord;
          nextCoord = [bx, 0, bz];
        } else if (hit.object.userData?.isUnitCube && hit.face?.normal) {
          const [cx, cy, cz] = hit.object.userData.coord;
          const n = hit.face.normal;
          nextCoord = [cx + Math.round(n.x), cy + Math.round(n.y), cz + Math.round(n.z)];
        }
        if (
          nextCoord &&
          nextCoord[0] >= 0 &&
          nextCoord[0] <= 3 &&
          nextCoord[1] >= 0 &&
          nextCoord[1] <= 3 &&
          nextCoord[2] >= 0 &&
          nextCoord[2] <= 3 &&
          !cubes.some((c) => key(c) === key(nextCoord))
        ) {
          onExtraChange?.({ ...extra, cubes: [...cubes, nextCoord] });
        }
      }
    },
    [visualType, cubeTool, extra, onExtraChange]
  );

  // Kamera açısı butonları
  const setCameraPreset = (preset) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    setAutoRotate(false);
    const target = new THREE.Vector3(0, 0.9, 0);
    if (preset === 'iso') cam.position.set(4.6, 3.6, 5.2);
    else if (preset === 'front') cam.position.set(0, 1.1, 6.8);
    else if (preset === 'top') cam.position.set(0, 7.2, 0.01);
    else if (preset === 'right') cam.position.set(6.8, 1.1, 0);
    else if (preset === 'left') cam.position.set(-6.8, 1.1, 0);
    ctrl.target.copy(target);
    ctrl.update();
  };

  if (contextLost) {
    return (
      <div className="flex flex-col items-center justify-center h-[380px] sm:h-[440px] rounded-2xl bg-slate-900 border border-slate-700 p-6 text-center text-slate-200 gap-3">
        <Box className="w-10 h-10 text-amber-400" />
        <div className="text-sm font-extrabold">WebGL Bağlamı Kesintiye Uğradı</div>
        <button
          type="button"
          onClick={() => setContextLost(false)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-extrabold text-white"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Yeniden Başlat</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {/* GeoGebra 3D Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 rounded-xl bg-slate-900/90 border border-slate-700/80 p-1.5">
        <div className="flex flex-wrap items-center gap-1">
          {[
            { id: 'iso', label: 'İzometrik' },
            { id: 'front', label: 'Önden' },
            { id: 'top', label: 'Üstten' },
            { id: 'right', label: 'Sağdan' },
            ...(visualType === 'unit_cubes_3d' ? [{ id: 'left', label: 'Soldan' }] : []),
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setCameraPreset(btn.id)}
              className="rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white px-2.5 py-1.5 text-[11px] font-bold transition"
            >
              {btn.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setCameraPreset('iso');
              setUnfold(0);
              setPlayingNet(false);
            }}
            className="rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-1.5 text-[11px] font-bold inline-flex items-center gap-1"
            title="Sıfırla"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Sıfırla</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => setWireframe((v) => !v)}
            className={`rounded-lg px-2 py-1.5 text-[11px] font-bold inline-flex items-center gap-1 transition ${
              wireframe ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Grid3X3 className="w-3 h-3" />
            <span>{wireframe ? 'Tel Kafes' : 'Cam'}</span>
          </button>
          {visualType !== 'unit_cubes_3d' && visualType !== 'volume_fill_3d' && (
            <button
              type="button"
              onClick={() => setShowSections((v) => !v)}
              className={`rounded-lg px-2 py-1.5 text-[11px] font-bold inline-flex items-center gap-1 transition ${
                showSections ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'bg-slate-800 text-slate-300'
              }`}
            >
              <Eye className="w-3 h-3" />
              <span>İç Kesit</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className={`rounded-lg px-2 py-1.5 text-[11px] font-bold inline-flex items-center gap-1 transition ${
              autoRotate ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Compass className="w-3 h-3" />
            <span>Döndür</span>
          </button>
        </div>
      </div>

      {/* 3B WebGL Canvas */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#070d1f] via-[#0f172a] to-[#111c3a] border border-slate-700/80 shadow-inner">
        <div
          ref={mountRef}
          onClick={handleCanvasClick}
          className="w-full h-[340px] sm:h-[420px] cursor-grab active:cursor-grabbing touch-none"
        />
        <div className="pointer-events-none absolute top-2.5 left-3 rounded-full bg-slate-950/75 border border-slate-700/70 px-2.5 py-1 text-[10px] font-bold text-slate-300">
          360° Sürükle • Yakınlaştır
        </div>
        {visualType === 'unit_cubes_3d' && (
          <div className="absolute top-2.5 right-3 flex items-center gap-1">
            <button
              type="button"
              onClick={() => setCubeTool('add')}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold ${
                cubeTool === 'add' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-900/80 text-slate-300'
              }`}
            >
              + Küp Ekle
            </button>
            <button
              type="button"
              onClick={() => setCubeTool('remove')}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold ${
                cubeTool === 'remove' ? 'bg-rose-500 text-white' : 'bg-slate-900/80 text-slate-300'
              }`}
            >
              − Küp Sil
            </button>
          </div>
        )}
      </div>

      {/* Sürekli 3B Açınım Kontrolü (%0 -> %100) */}
      {hasNet && (
        <div className="rounded-xl bg-slate-900/90 border border-slate-700/80 px-3.5 py-2.5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setPlayingNet((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 text-xs font-extrabold text-white shrink-0"
          >
            {playingNet ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{playingNet ? 'Duraklat' : 'Açınımı Oynat'}</span>
          </button>
          <div className="flex-1 min-w-[160px]">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-200 mb-1">
              <span className="inline-flex items-center gap-1">
                <Scissors className="w-3 h-3 text-cyan-400" />
                3B Açınım (Katla / Aç)
              </span>
              <span className="text-cyan-300">%{Math.round(unfold * 100)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(unfold * 100)}
              onChange={(e) => {
                setPlayingNet(false);
                setUnfold(Number(e.target.value) / 100);
              }}
              className="w-full accent-cyan-400 cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* Modüle Özel Alt Şerit (Prizma Tipi / Kesim Tipi / Birim Küp İzdüşümleri) */}
      {visualType === 'rect_prism_net_3d' && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-900/80 border border-slate-700/80 px-3 py-2 text-xs">
          <span className="font-bold text-slate-300 inline-flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
            Açınım Kesimi:
          </span>
          {[
            { id: 'cross', label: 'Klasik Haç (T-Kesim)' },
            { id: 'stairs', label: 'Merdiven Kesim' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onExtraChange?.({ ...extra, netLayout: opt.id })}
              className={`rounded-lg px-2.5 py-1 font-bold transition ${
                (extra?.netLayout || 'cross') === opt.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      {visualType === 'right_prisms_3d' && (
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-900/80 border border-slate-700/80 px-3 py-2 text-xs">
          <span className="font-bold text-slate-300 mr-1">Prizma Tipi:</span>
          {[
            { id: 'triangular', label: 'Üçgen Dik Prizma' },
            { id: 'square', label: 'Kare Dik Prizma' },
            { id: 'rectangular', label: 'Dikdörtgen Prizma' },
            { id: 'hexagonal', label: 'Altıgen Dik Prizma' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onExtraChange?.({ ...extra, prismType: opt.id })}
              className={`rounded-lg px-2.5 py-1 font-bold transition ${
                (extra?.prismType || 'triangular') === opt.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      {visualType === 'volume_fill_3d' && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-900/80 border border-slate-700/80 px-3 py-2 text-xs">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onExtraChange?.({ ...extra, literMode: false })}
              className={`rounded-lg px-2.5 py-1 font-bold ${
                !extra?.literMode ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              Birim Küp Dolumu
            </button>
            <button
              type="button"
              onClick={() => onExtraChange?.({ ...extra, literMode: true })}
              className={`rounded-lg px-2.5 py-1 font-bold ${
                extra?.literMode ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-300'
              }`}
            >
              1 dm³ = 1 L Su Modu
            </button>
          </div>
          {proofActive && (
            <div className="flex items-center gap-2 min-w-[140px]">
              <span className="text-[11px] font-bold text-cyan-300">Doluluk:</span>
              <input
                type="range"
                min={10}
                max={100}
                value={Math.round((extra?.fillProgress ?? 1) * 100)}
                onChange={(e) =>
                  onExtraChange?.({ ...extra, fillProgress: Number(e.target.value) / 100 })
                }
                className="w-24 accent-cyan-400"
              />
            </div>
          )}
        </div>
      )}

      {visualType === 'unit_cubes_3d' && (
        <UnitCubes2DProjections cubes={extra?.cubes || []} />
      )}
    </div>
  );
}

/* ============================================================================
 * Birim Küp Atölyesi: Senkron 2B İzdüşüm Izgaraları (Önden / Üstten / Sağdan)
 * ============================================================================ */
function UnitCubes2DProjections({ cubes = [] }) {
  const hasFront = (x, y) => cubes.some((c) => c[0] === x && c[1] === y);
  const hasTop = (x, z) => cubes.some((c) => c[0] === x && c[2] === z);
  const hasRight = (z, y) => cubes.some((c) => c[2] === z && c[1] === y);

  const renderGrid = (title, checkFn, flipY = true) => (
    <div className="rounded-xl bg-slate-900/80 border border-slate-700/80 p-2 text-center">
      <div className="text-[10px] font-extrabold text-slate-300 mb-1.5">{title}</div>
      <div className="grid grid-cols-4 gap-0.5 w-20 mx-auto">
        {[0, 1, 2, 3].map((row) =>
          [0, 1, 2, 3].map((col) => {
            const yVal = flipY ? 3 - row : row;
            const active = checkFn(col, yVal);
            return (
              <div
                key={`${row}-${col}`}
                className={`w-4 h-4 rounded-[3px] border ${
                  active
                    ? 'bg-cyan-400 border-cyan-200'
                    : 'bg-slate-800/80 border-slate-700/60'
                }`}
              />
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-3 gap-2">
      {renderGrid('Önden Görünüm', (x, y) => hasFront(x, y), true)}
      {renderGrid('Üstten Görünüm', (x, z) => hasTop(x, z), false)}
      {renderGrid('Sağdan Görünüm', (z, y) => hasRight(3 - z, y), true)}
    </div>
  );
}

export default function ThreeMathCanvas(props) {
  return (
    <ThreeErrorBoundary>
      <ThreeMathCanvasInner {...props} />
    </ThreeErrorBoundary>
  );
}
