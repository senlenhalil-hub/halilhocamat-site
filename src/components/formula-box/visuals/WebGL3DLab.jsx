import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Edges, Grid, Html, Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import {
  Box,
  Compass,
  Eye,
  Grid3x3,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Tag,
} from 'lucide-react';

const CAMERA_PRESETS = {
  iso: { label: 'İzometrik', pos: [6.2, 5.2, 6.8] },
  front: { label: 'Önden', pos: [0, 1.8, 9.2] },
  top: { label: 'Üstten', pos: [0, 9.6, 0.01] },
  side: { label: 'Yandan', pos: [9.2, 1.8, 0] },
};

function CameraRig({ targetPreset, controlsRef }) {
  const { camera } = useThree();
  const desiredPos = useRef(null);

  useEffect(() => {
    if (!targetPreset) return;
    const p = CAMERA_PRESETS[targetPreset]?.pos;
    if (p) {
      desiredPos.current = new THREE.Vector3(...p);
    }
  }, [targetPreset]);

  useFrame((_, delta) => {
    if (!desiredPos.current) return;
    camera.position.lerp(desiredPos.current, Math.min(1, delta * 7));
    if (controlsRef.current) {
      controlsRef.current.target.lerp(new THREE.Vector3(0, 0.6, 0), Math.min(1, delta * 7));
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(desiredPos.current) < 0.04) {
      camera.position.copy(desiredPos.current);
      desiredPos.current = null;
    }
  });

  return null;
}

function Label3D({ position, children, color = '#e0f2fe', show = true }) {
  if (!show) return null;
  return (
    <Html position={position} center distanceFactor={10} zIndexRange={[10, 0]}>
      <div
        className="pointer-events-none whitespace-nowrap rounded-md px-1.5 py-0.5 text-[11px] font-black shadow-lg border border-white/20"
        style={{ background: 'rgba(11, 17, 32, 0.88)', color }}
      >
        {children}
      </div>
    </Html>
  );
}

function RightAngleMarker3D({ origin, uDir, vDir, size = 0.28, color = '#fbbf24' }) {
  const pts = useMemo(() => {
    const o = new THREE.Vector3(...origin);
    const u = new THREE.Vector3(...uDir).normalize().multiplyScalar(size);
    const v = new THREE.Vector3(...vDir).normalize().multiplyScalar(size);
    const p1 = o.clone().add(u);
    const p2 = p1.clone().add(v);
    const p3 = o.clone().add(v);
    return [
      [p1.x, p1.y, p1.z],
      [p2.x, p2.y, p2.z],
      [p3.x, p3.y, p3.z],
    ];
  }, [origin, uDir, vDir, size]);
  return <Line points={pts} color={color} lineWidth={2.2} />;
}

function Axes3D({ show }) {
  if (!show) return null;
  return (
    <group>
      <Line points={[[-4.5, 0, 0], [4.5, 0, 0]]} color="#f87171" lineWidth={1.5} />
      <Line points={[[0, 0, 0], [0, 4.5, 0]]} color="#34d399" lineWidth={1.5} />
      <Line points={[[0, 0, -4.5], [0, 0, 4.5]]} color="#60a5fa" lineWidth={1.5} />
      <Label3D position={[4.7, 0, 0]} color="#fca5a5" show>x</Label3D>
      <Label3D position={[0, 4.7, 0]} color="#6ee7b7" show>z</Label3D>
      <Label3D position={[0, 0, 4.7]} color="#93c5fd" show>y</Label3D>
    </group>
  );
}

/* ============================================================================
 * 1. KÜP & DİKDÖRTGENLER PRİZMASI (Menteşeli Sürekli 3B Açınım)
 * ============================================================================ */
function BoxNetMesh({ w, d, h, unfold, wireframe, showLabels, showInternals }) {
  const angle = unfold * (Math.PI / 2);
  const matProps = {
    color: '#38bdf8',
    transparent: true,
    opacity: wireframe ? 0.08 : 0.42,
    side: THREE.DoubleSide,
    roughness: 0.25,
    metalness: 0.1,
    wireframe,
  };
  const topMatProps = { ...matProps, color: '#818cf8' };
  const baseMatProps = { ...matProps, color: '#10b981', opacity: wireframe ? 0.1 : 0.55 };

  return (
    <group position={[0, 0.02, 0]}>
      {/* Alt Taban (Sabit) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial {...baseMatProps} />
        <Edges color="#6ee7b7" />
      </mesh>

      {/* Ön Yüz (+Z kenarından menteşeli) + Üst Yüz buna menteşeli */}
      <group position={[0, 0, d / 2]} rotation={[angle, 0, 0]}>
        <mesh position={[0, h / 2, 0]}>
          <planeGeometry args={[w, h]} />
          <meshStandardMaterial {...matProps} />
          <Edges color="#7dd3fc" />
        </mesh>
        {/* Üst Yüz: Ön yüzün üst kenarından menteşeli */}
        <group position={[0, h, 0]} rotation={[angle, 0, 0]}>
          <mesh position={[0, 0, -d / 2]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[w, d]} />
            <meshStandardMaterial {...topMatProps} />
            <Edges color="#c7d2fe" />
          </mesh>
        </group>
      </group>

      {/* Arka Yüz (-Z kenarından menteşeli) */}
      <group position={[0, 0, -d / 2]} rotation={[-angle, 0, 0]}>
        <mesh position={[0, h / 2, 0]}>
          <planeGeometry args={[w, h]} />
          <meshStandardMaterial {...matProps} />
          <Edges color="#7dd3fc" />
        </mesh>
      </group>

      {/* Sağ Yüz (+X kenarından menteşeli) */}
      <group position={[w / 2, 0, 0]} rotation={[0, 0, -angle]}>
        <mesh position={[0, h / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[d, h]} />
          <meshStandardMaterial {...matProps} />
          <Edges color="#7dd3fc" />
        </mesh>
      </group>

      {/* Sol Yüz (-X kenarından menteşeli) */}
      <group position={[-w / 2, 0, 0]} rotation={[0, 0, angle]}>
        <mesh position={[0, h / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[d, h]} />
          <meshStandardMaterial {...matProps} />
          <Edges color="#7dd3fc" />
        </mesh>
      </group>

      {/* İç Yükseklik & 90° */}
      {showInternals && unfold < 0.25 && (
        <group>
          <Line points={[[0, 0, 0], [0, h, 0]]} color="#fbbf24" lineWidth={2.5} dashed dashSize={0.14} gapSize={0.08} />
          <RightAngleMarker3D origin={[0, 0, 0]} uDir={[1, 0, 0]} vDir={[0, 1, 0]} />
        </group>
      )}

      {/* Etiketler */}
      <Label3D position={[0, 0.08, d / 2 + 0.32]} color="#7dd3fc" show={showLabels}>
        a = {(w * 2).toFixed(0)} cm
      </Label3D>
      <Label3D position={[w / 2 + 0.35, 0.08, 0]} color="#6ee7b7" show={showLabels}>
        b = {(d * 2).toFixed(0)} cm
      </Label3D>
      <Label3D position={[w / 2 + 0.35, h / 2, d / 2]} color="#fde68a" show={showLabels}>
        h = {(h * 2).toFixed(0)} cm
      </Label3D>
    </group>
  );
}

/* ============================================================================
 * 2. DİK DAİRESEL SİLİNDİR (Gerçek Bükülebilir 3B Yanal Yüzey + Teğet Kapaklar)
 * ============================================================================ */
function CylinderNetMesh({ rVal, hVal, unfold, wireframe, showLabels, showInternals }) {
  const r = rVal * 0.36;
  const h = hVal * 0.36;
  const circumference = 2 * Math.PI * r;
  const segs = 36;

  // Bükülebilir yanal yüzey geometrisi (unfold: 0 = tam silindir, 1 = düz 2πr × h dikdörtgen)
  const lateralGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = [];
    const indices = [];
    const thetaSpan = Math.max(0.001, (1 - unfold) * Math.PI * 2);
    const Rcurr = circumference / thetaSpan;

    for (let i = 0; i <= segs; i++) {
      const t = i / segs - 0.5; // -0.5 .. +0.5
      let x, z;
      if (unfold > 0.995) {
        x = t * circumference;
        z = 0;
      } else {
        const ang = t * thetaSpan;
        x = Rcurr * Math.sin(ang);
        z = Rcurr * (1 - Math.cos(ang)); // z=0 noktasında teğet
      }
      positions.push(x, 0, z);
      positions.push(x, h, z);
    }
    for (let i = 0; i < segs; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, [r, h, circumference, unfold]);

  useEffect(() => () => lateralGeo.dispose(), [lateralGeo]);

  // Kapaklar z=0, x=0 çizgisine teğet olarak menteşelenir!
  // unfold=0 iken kapak yatay (y=h ve y=0, merkez z=+r), unfold=1 iken dikey düzleme açılır (y=h+r ve y=-r, z=0)
  const lidAngle = unfold * (Math.PI / 2);

  return (
    <group position={[0, 0.02, -r * (1 - unfold)]}>
      {/* Yanal Yüzey */}
      <mesh geometry={lateralGeo}>
        <meshStandardMaterial
          color="#38bdf8"
          transparent
          opacity={wireframe ? 0.1 : 0.45}
          side={THREE.DoubleSide}
          roughness={0.25}
          wireframe={wireframe}
        />
        <Edges color="#7dd3fc" threshold={20} />
      </mesh>

      {/* Üst Kapak: (0, h, 0) noktasından menteşeli, daima teğet */}
      <group position={[0, h, 0]} rotation={[-lidAngle, 0, 0]}>
        <mesh position={[0, 0, r]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[r, 40]} />
          <meshStandardMaterial
            color="#34d399"
            transparent
            opacity={wireframe ? 0.12 : 0.58}
            side={THREE.DoubleSide}
            wireframe={wireframe}
          />
          <Edges color="#6ee7b7" />
        </mesh>
      </group>

      {/* Alt Kapak: (0, 0, 0) noktasından menteşeli, daima teğet */}
      <group position={[0, 0, 0]} rotation={[lidAngle, 0, 0]}>
        <mesh position={[0, 0, r]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[r, 40]} />
          <meshStandardMaterial
            color="#34d399"
            transparent
            opacity={wireframe ? 0.12 : 0.58}
            side={THREE.DoubleSide}
            wireframe={wireframe}
          />
          <Edges color="#6ee7b7" />
        </mesh>
      </group>

      {/* İç Yükseklik & Yarıçap */}
      {showInternals && unfold < 0.25 && (
        <group position={[0, 0, r]}>
          <Line points={[[0, 0, 0], [0, h, 0]]} color="#fbbf24" lineWidth={2.5} dashed dashSize={0.14} gapSize={0.08} />
          <Line points={[[0, 0, 0], [r, 0, 0]]} color="#34d399" lineWidth={2.5} />
          <RightAngleMarker3D origin={[0, 0, 0]} uDir={[1, 0, 0]} vDir={[0, 1, 0]} />
        </group>
      )}

      {/* Etiketler */}
      <Label3D position={[r * 0.55, 0.12, r * (1 - unfold)]} color="#6ee7b7" show={showLabels}>
        r = {rVal} cm
      </Label3D>
      <Label3D position={[unfold > 0.5 ? circumference / 2 + 0.45 : r + 0.45, h / 2, r * (1 - unfold)]} color="#fde68a" show={showLabels}>
        h = {hVal} cm
      </Label3D>
      {unfold > 0.55 && (
        <Label3D position={[0, h / 2, 0.25]} color="#bae6fd" show={showLabels}>
          2πr ≈ {(2 * 3 * rVal).toFixed(0)} cm (π=3)
        </Label3D>
      )}
    </group>
  );
}

/* ============================================================================
 * 3. DİK DAİRESEL KONİ (Sürekli 3B Açınım: Daire Dilimi α=(r/l)·360° + Taban + h-r-l Dik Üçgen)
 * ============================================================================ */
function ConeNetMesh({ rVal, hVal, unfold, wireframe, showLabels, showInternals }) {
  const r = rVal * 0.36;
  const h = hVal * 0.36;
  const l = Math.hypot(r, h);
  const alphaRad = (2 * Math.PI * r) / l; // tam açınımdaki merkez açı (radyan)
  const alphaDeg = Math.round((rVal / Math.hypot(rVal, hVal)) * 360);
  const segs = 40;

  // Konik yüzeyden düz daire dilimine sürekli geçiş
  const coneGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = [];
    const indices = [];

    // Apex (0, h*(1-u) + l*u, 0) -> u=0 iken tepe (0, h, 0), u=1 iken tepe (0, l, 0)
    // Kapalı konide yarım tepe açısı sin(beta) = r / l
    // u arttıkça koni taban kenarı boyunca düz XY düzlemine açılır
    const phiSpan = (1 - unfold) * Math.PI * 2 + unfold * alphaRad;
    // Yüzeyin dikey eksenle yaptığı eğim: u=0 -> atan2(r, h), u=1 -> düzlemde açılmış
    const radiusAtBottom = (2 * Math.PI * r) / phiSpan;
    const coneHeight = Math.sqrt(Math.max(0, l * l - radiusAtBottom * radiusAtBottom));
    // u=0 -> (0, h, 0), u=1 -> düzlemde y=l
    const apexY = coneHeight;

    positions.push(0, apexY, 0); // index 0 = tepe

    for (let i = 0; i <= segs; i++) {
      const t = i / segs - 0.5;
      if (unfold > 0.995) {
        const ang = t * alphaRad;
        const x = l * Math.sin(ang);
        const y = l - l * Math.cos(ang);
        positions.push(x, y, 0);
      } else {
        const ang = t * phiSpan;
        const x = radiusAtBottom * Math.sin(ang);
        const z = radiusAtBottom * (1 - Math.cos(ang)); // z=0 teğet
        positions.push(x, 0, z);
      }
    }

    for (let i = 1; i <= segs; i++) {
      indices.push(0, i, i + 1);
    }

    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, [r, h, l, alphaRad, unfold]);

  useEffect(() => () => coneGeo.dispose(), [coneGeo]);

  const baseFoldAngle = unfold * (Math.PI / 2);

  return (
    <group position={[0, 0.02, -r * (1 - unfold)]}>
      {/* Yanal Yüzey */}
      <mesh geometry={coneGeo}>
        <meshStandardMaterial
          color="#a855f7"
          transparent
          opacity={wireframe ? 0.1 : 0.44}
          side={THREE.DoubleSide}
          roughness={0.25}
          wireframe={wireframe}
        />
        <Edges color="#e9d5ff" threshold={25} />
      </mesh>

      {/* Taban Dairesi: (0, 0, 0) noktasından menteşeli, açınımda daima teğet */}
      <group position={[0, 0, 0]} rotation={[baseFoldAngle, 0, 0]}>
        <mesh position={[0, 0, r]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[r, 40]} />
          <meshStandardMaterial
            color="#10b981"
            transparent
            opacity={wireframe ? 0.12 : 0.56}
            side={THREE.DoubleSide}
            wireframe={wireframe}
          />
          <Edges color="#6ee7b7" />
        </mesh>
      </group>

      {/* İçte Parlayan h - r - l Dik Üçgeni ve 90° Karesi */}
      {showInternals && unfold < 0.25 && (
        <group position={[0, 0, r]}>
          <Line points={[[0, 0, 0], [0, h, 0]]} color="#fbbf24" lineWidth={3} dashed dashSize={0.14} gapSize={0.08} />
          <Line points={[[0, 0, 0], [r, 0, 0]]} color="#34d399" lineWidth={3} />
          <Line points={[[0, h, 0], [r, 0, 0]]} color="#f472b6" lineWidth={3} />
          <RightAngleMarker3D origin={[0, 0, 0]} uDir={[1, 0, 0]} vDir={[0, 1, 0]} />
        </group>
      )}

      {/* Etiketler */}
      <Label3D position={[r * 0.55, 0.14, r * (1 - unfold)]} color="#6ee7b7" show={showLabels}>
        r = {rVal} cm
      </Label3D>
      {unfold < 0.35 && (
        <Label3D position={[-0.35, h * 0.52, r * (1 - unfold)]} color="#fde68a" show={showLabels}>
          h = {hVal} cm
        </Label3D>
      )}
      <Label3D position={[r * 0.68 + 0.25, h * 0.55, r * (1 - unfold)]} color="#f9a8d4" show={showLabels}>
        l = {Math.hypot(rVal, hVal).toFixed(1)} cm
      </Label3D>
      {unfold > 0.55 && (
        <Label3D position={[0, l * 0.72, 0.2]} color="#e9d5ff" show={showLabels}>
          α = {alphaDeg}°
        </Label3D>
      )}
    </group>
  );
}

/* ============================================================================
 * 4. DİK PİRAMİT (4 Eş Üçgen + 1 Kare Menteşeli Açınım + h, a/2, h_y Dik Üçgeni)
 * ============================================================================ */
function PyramidNetMesh({ aVal, hVal, unfold, wireframe, showLabels, showInternals }) {
  const a = aVal * 0.38;
  const h = hVal * 0.38;
  const half = a / 2;
  const hy = Math.hypot(h, half);
  // Kapalı halde yan yüzün yatay düzlemle yaptığı açı: atan2(h, a/2)
  // Tam açık (unfold=1) halde yatay düzlemde dışa doğru 0° -> toplam dönüş = (PI - atan2(h, half))
  const closedAngle = Math.atan2(h, half);
  const currentTilt = (1 - unfold) * (Math.PI - closedAngle);

  const triGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    // Tabanı X ekseni boyunca [-half, half], tepesi +Z yönünde hy kadar uzanan üçgen (yatay düzlemde)
    const verts = new Float32Array([
      -half, 0, 0,
      half, 0, 0,
      0, 0, hy,
    ]);
    geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    geo.computeVertexNormals();
    return geo;
  }, [half, hy]);

  useEffect(() => () => triGeo.dispose(), [triGeo]);

  const faceMat = {
    color: '#f59e0b',
    transparent: true,
    opacity: wireframe ? 0.1 : 0.45,
    side: THREE.DoubleSide,
    roughness: 0.25,
    wireframe,
  };

  return (
    <group position={[0, 0.02, 0]}>
      {/* Kare Taban */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[a, a]} />
        <meshStandardMaterial
          color="#10b981"
          transparent
          opacity={wireframe ? 0.12 : 0.56}
          side={THREE.DoubleSide}
          wireframe={wireframe}
        />
        <Edges color="#6ee7b7" />
      </mesh>

      {/* 4 Eş Üçgen Yan Yüz (Her biri kendi taban kenarından menteşeli) */}
      {[0, 1, 2, 3].map((i) => (
        <group key={i} rotation={[0, (i * Math.PI) / 2, 0]}>
          <group position={[0, 0, half]} rotation={[-currentTilt, 0, 0]}>
            <mesh geometry={triGeo}>
              <meshStandardMaterial {...faceMat} />
              <Edges color="#fde68a" />
            </mesh>
          </group>
        </group>
      ))}

      {/* İçte h, a/2, h_y Dik Üçgeni ve 90° Karesi */}
      {showInternals && unfold < 0.25 && (
        <group>
          <Line points={[[0, 0, 0], [0, h, 0]]} color="#fbbf24" lineWidth={3} dashed dashSize={0.14} gapSize={0.08} />
          <Line points={[[0, 0, 0], [half, 0, 0]]} color="#34d399" lineWidth={3} />
          <Line points={[[0, h, 0], [half, 0, 0]]} color="#f43f5e" lineWidth={3} />
          <RightAngleMarker3D origin={[0, 0, 0]} uDir={[1, 0, 0]} vDir={[0, 1, 0]} />
        </group>
      )}

      {/* Etiketler */}
      <Label3D position={[0, 0.12, half + 0.35]} color="#6ee7b7" show={showLabels}>
        a = {aVal} cm
      </Label3D>
      {unfold < 0.35 && (
        <Label3D position={[-0.38, h * 0.55, 0]} color="#fde68a" show={showLabels}>
          h = {hVal} cm
        </Label3D>
      )}
      <Label3D position={[half * 0.72 + 0.3, h * 0.55, 0]} color="#fda4af" show={showLabels}>
        h<sub>y</sub> = {Math.hypot(hVal, aVal / 2).toFixed(1)} cm
      </Label3D>
    </group>
  );
}

/* ============================================================================
 * 5. DİK ÜÇGEN PRİZMA (Menteşeli Sürekli 3B Açınım)
 * ============================================================================ */
function TriangularPrismNetMesh({ aVal, bVal, hVal, unfold, wireframe, showLabels, showInternals }) {
  const a = aVal * 0.36;
  const b = bVal * 0.36;
  const h = hVal * 0.36;
  const c = Math.hypot(a, b);
  const fold90 = unfold * (Math.PI / 2);

  // Dik üçgen taban: (0,0), (a,0), (0,b) -> merkezle
  const triBaseGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(a, 0);
    shape.lineTo(0, b);
    shape.closePath();
    return new THREE.ShapeGeometry(shape);
  }, [a, b]);

  useEffect(() => () => triBaseGeo.dispose(), [triBaseGeo]);

  // Yan yüzler alt dikdörtgenden (a × h) dışa açılır
  // Basit ve temiz menteşeli açınım:
  // Merkez: a × h yüzeyi yatayda dursun mu? Dik duran prizma hissi için alt üçgen sabit!
  const hypAngle = Math.atan2(b, a);

  return (
    <group position={[-a / 2, 0.02, -b / 3]}>
      {/* Alt Üçgen Taban */}
      <mesh geometry={triBaseGeo} rotation={[-Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color="#10b981" transparent opacity={wireframe ? 0.12 : 0.58} side={THREE.DoubleSide} wireframe={wireframe} />
        <Edges color="#6ee7b7" />
      </mesh>

      {/* Ön Yüz (a kenarına menteşeli, z=0) + Üst Üçgen buna menteşeli */}
      <group position={[0, 0, 0]} rotation={[fold90, 0, 0]}>
        <mesh position={[a / 2, h / 2, 0]}>
          <planeGeometry args={[a, h]} />
          <meshStandardMaterial color="#38bdf8" transparent opacity={wireframe ? 0.1 : 0.44} side={THREE.DoubleSide} wireframe={wireframe} />
          <Edges color="#7dd3fc" />
        </mesh>
        {/* Üst Üçgen Taban */}
        <group position={[0, h, 0]} rotation={[fold90, 0, 0]}>
          <mesh geometry={triBaseGeo} rotation={[-Math.PI / 2, 0, 0]}>
            <meshStandardMaterial color="#818cf8" transparent opacity={wireframe ? 0.12 : 0.55} side={THREE.DoubleSide} wireframe={wireframe} />
            <Edges color="#c7d2fe" />
          </mesh>
        </group>
      </group>

      {/* Sol Yüz (b kenarına menteşeli, x=0) */}
      <group position={[0, 0, 0]} rotation={[0, 0, fold90]}>
        <mesh position={[0, h / 2, -b / 2]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[b, h]} />
          <meshStandardMaterial color="#38bdf8" transparent opacity={wireframe ? 0.1 : 0.44} side={THREE.DoubleSide} wireframe={wireframe} />
          <Edges color="#7dd3fc" />
        </mesh>
      </group>

      {/* Hipotenüs Yüzü (c kenarına menteşeli) */}
      <group position={[a, 0, 0]} rotation={[0, hypAngle, 0]}>
        <group rotation={[-fold90, 0, 0]}>
          <mesh position={[-c / 2, h / 2, 0]}>
            <planeGeometry args={[c, h]} />
            <meshStandardMaterial color="#0ea5e9" transparent opacity={wireframe ? 0.1 : 0.44} side={THREE.DoubleSide} wireframe={wireframe} />
            <Edges color="#bae6fd" />
          </mesh>
        </group>
      </group>

      {/* İç 90° Dik Üçgen İşareti */}
      {showInternals && (
        <RightAngleMarker3D origin={[0, 0.02, 0]} uDir={[1, 0, 0]} vDir={[0, 0, -1]} />
      )}

      <Label3D position={[a / 2, 0.12, 0.35]} color="#6ee7b7" show={showLabels}>
        a = {aVal} cm
      </Label3D>
      <Label3D position={[-0.4, 0.12, -b / 2]} color="#6ee7b7" show={showLabels}>
        b = {bVal} cm
      </Label3D>
      <Label3D position={[a + 0.35, h / 2, 0]} color="#fde68a" show={showLabels}>
        h = {hVal} cm
      </Label3D>
    </group>
  );
}

/* ============================================================================
 * 6. BİRİM KÜP GÖRÜNÜMLERİ (Çoklu Birim Küp Yapısı + Senkron 2B İzdüşüm)
 * ============================================================================ */
const UNIT_CUBE_PRESETS = {
  'L-tower': {
    label: 'L Kule (6 Küp)',
    cubes: [
      [0, 0, 0], [1, 0, 0], [2, 0, 0],
      [0, 1, 0], [0, 2, 0],
      [0, 0, 1],
    ],
  },
  stairs: {
    label: 'Merdiven (7 Küp)',
    cubes: [
      [0, 0, 0], [1, 0, 0], [2, 0, 0],
      [1, 1, 0], [2, 1, 0],
      [2, 2, 0],
      [2, 0, 1],
    ],
  },
  bridge: {
    label: 'Köprü (8 Küp)',
    cubes: [
      [0, 0, 0], [0, 1, 0], [0, 2, 0],
      [1, 2, 0],
      [2, 0, 0], [2, 1, 0], [2, 2, 0],
      [1, 0, 1],
    ],
  },
};

function UnitCubesMesh({ presetKey, wireframe, showLabels }) {
  const cubes = UNIT_CUBE_PRESETS[presetKey]?.cubes || UNIT_CUBE_PRESETS['L-tower'].cubes;
  return (
    <group position={[-1, 0.5, -0.5]}>
      {cubes.map(([x, y, z], idx) => (
        <mesh key={idx} position={[x, y, z]}>
          <boxGeometry args={[0.96, 0.96, 0.96]} />
          <meshStandardMaterial
            color={y === 0 ? '#38bdf8' : y === 1 ? '#818cf8' : '#34d399'}
            transparent
            opacity={wireframe ? 0.12 : 0.78}
            roughness={0.25}
            wireframe={wireframe}
          />
          <Edges color="#e0f2fe" />
        </mesh>
      ))}
      <Label3D position={[1, 3.2, 0]} color="#fde68a" show={showLabels}>
        Toplam: {cubes.length} Birim Küp
      </Label3D>
    </group>
  );
}

function ProjectionGrid2D({ cubes, view }) {
  const grid = useMemo(() => {
    const cells = new Set();
    cubes.forEach(([x, y, z]) => {
      if (view === 'front') cells.add(`${x},${2 - y}`);
      else if (view === 'top') cells.add(`${x},${z}`);
      else cells.add(`${2 - z},${2 - y}`); // side
    });
    return cells;
  }, [cubes, view]);

  const title = view === 'front' ? 'Önden Görünüm' : view === 'top' ? 'Üstten Görünüm' : 'Sağdan Görünüm';
  return (
    <div className="rounded-xl bg-slate-900/90 border border-indigo-400/30 p-2.5 text-center">
      <div className="text-[10px] font-extrabold text-sky-300 mb-1.5">{title}</div>
      <div className="grid grid-cols-3 gap-1 w-20 mx-auto">
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => {
            const active = grid.has(`${c},${r}`);
            return (
              <div
                key={`${r}-${c}`}
                className={`w-6 h-6 rounded-sm border ${
                  active
                    ? 'bg-sky-400/80 border-sky-200 shadow-sm'
                    : 'bg-slate-800/60 border-slate-700/60'
                }`}
              />
            );
          })
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * ANA WEBGL 3B LABORATUVARI
 * ============================================================================ */
export default function WebGL3DLab({ visualType, visualConfig = {}, onAlgebraChange }) {
  // Parametreler
  const [a, setA] = useState(Number(visualConfig.a || 4));
  const [b, setB] = useState(Number(visualConfig.b || 5));
  const [c, setC] = useState(Number(visualConfig.c || visualConfig.h || 3));
  const [r, setR] = useState(Number(visualConfig.r || 3));
  const [h, setH] = useState(Number(visualConfig.h || 5));
  const [cubePreset, setCubePreset] = useState(visualConfig.preset || 'L-tower');

  // Açınım (0 .. 1)
  const [unfold, setUnfold] = useState(0);
  const [playing, setPlaying] = useState(false);

  // GeoGebra Toolbar durumları
  const [wireframe, setWireframe] = useState(false);
  const [showInternals, setShowInternals] = useState(true);
  const [showGridAxes, setShowGridAxes] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [cameraPreset, setCameraPreset] = useState('iso');
  const [presetTick, setPresetTick] = useState(0);
  const controlsRef = useRef(null);

  const supportsUnfold = visualType !== 'unit_cubes_3d';

  // Açınım Oynat/Duraklat animasyonu
  useEffect(() => {
    if (!playing) return undefined;
    let dir = unfold >= 0.99 ? -1 : 1;
    let rafId;
    let last = performance.now();
    const step = (now) => {
      const dt = (now - last) / 1000;
      last = now;
      setUnfold((prev) => {
        let next = prev + dir * dt * 0.45;
        if (next >= 1) {
          next = 1;
          setPlaying(false);
        } else if (next <= 0) {
          next = 0;
          setPlaying(false);
        }
        return next;
      });
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [playing]);

  // Canlı Cebir Paneli verisini üret
  useEffect(() => {
    if (typeof onAlgebraChange !== 'function') return;
    const pi = 3;
    if (visualType === 'cube_3d') {
      onAlgebraChange({
        symbolic: 'V = a³   |   A = 6 · a²',
        substitution: `V = ${a}³   |   A = 6 · ${a}²`,
        result: `V = ${a ** 3} br³   •   A = ${6 * a * a} br²`,
        extras: [`Karesi: ${a}² = ${a * a}`, `Küpü: ${a}³ = ${a ** 3}`, `Ayrıt Toplamı: 12·${a} = ${12 * a} cm`],
      });
    } else if (visualType === 'rect_prism_3d') {
      const vol = a * b * c;
      const area = 2 * (a * b + a * c + b * c);
      onAlgebraChange({
        symbolic: 'V = a · b · c',
        substitution: `V = ${a} · ${b} · ${c}`,
        result: `V = ${vol} cm³`,
        extras: [`Taban Alanı: ${a * b} cm²`, `Yüzey Alanı: ${area} cm²`],
      });
    } else if (visualType === 'triangular_prism_3d') {
      const baseArea = (a * b) / 2;
      const hyp = Math.hypot(a, b);
      const perim = a + b + hyp;
      const vol = baseArea * h;
      const surf = 2 * baseArea + perim * h;
      onAlgebraChange({
        symbolic: 'V = A_taban · h',
        substitution: `V = (${a}·${b}/2) · ${h} = ${baseArea.toFixed(1)} · ${h}`,
        result: `V = ${vol.toFixed(1)} cm³`,
        extras: [`Hipotenüs: ${hyp.toFixed(1)} cm`, `Yüzey Alanı: ${surf.toFixed(1)} cm²`],
      });
    } else if (visualType === 'cylinder_3d') {
      const lateral = 2 * pi * r * h;
      const total = 2 * pi * r * r + lateral;
      const vol = pi * r * r * h;
      onAlgebraChange({
        symbolic: 'V = π · r² · h  (π ≈ 3)',
        substitution: `V = 3 · ${r}² · ${h}`,
        result: `V = ${vol} cm³`,
        extras: [`Yanal Alan: 2πrh = ${lateral} cm²`, `Toplam Alan: ${total} cm²`, `Açınım Genişliği: 2πr = ${2 * pi * r} cm`],
      });
    } else if (visualType === 'cone_3d') {
      const l = Math.hypot(r, h);
      const alpha = (r / l) * 360;
      const lateral = pi * r * l;
      onAlgebraChange({
        symbolic: 'l = √(h² + r²)   |   α = (r / l) · 360°',
        substitution: `l = √(${h}² + ${r}²)   |   α = (${r} / ${l.toFixed(1)}) · 360°`,
        result: `l = ${l.toFixed(2)} cm   •   α ≈ ${Math.round(alpha)}°`,
        extras: [`Yanal Alan (π=3): ${lateral.toFixed(1)} cm²`, `Taban Çevresi: ${2 * pi * r} cm`],
      });
    } else if (visualType === 'pyramid_3d') {
      const hy = Math.hypot(h, a / 2);
      const baseArea = a * a;
      const lateral = 2 * a * hy;
      const vol = (baseArea * h) / 3;
      onAlgebraChange({
        symbolic: 'h_y = √(h² + (a/2)²)',
        substitution: `h_y = √(${h}² + ${(a / 2).toFixed(1)}²)`,
        result: `h_y = ${hy.toFixed(2)} cm`,
        extras: [`Taban Alanı: ${baseArea} cm²`, `Yanal Alan: ${lateral.toFixed(1)} cm²`, `Hacim: ${vol.toFixed(1)} cm³`],
      });
    } else if (visualType === 'unit_cubes_3d') {
      const cubes = UNIT_CUBE_PRESETS[cubePreset]?.cubes || [];
      onAlgebraChange({
        symbolic: 'Hacim = Birim Küp Sayısı × 1 br³',
        substitution: `Seçili Yapı: ${UNIT_CUBE_PRESETS[cubePreset]?.label}`,
        result: `Toplam = ${cubes.length} br³`,
        extras: ['Önden/Üstten/Sağdan kamera açılarına dokunarak 2B izdüşümleri karşılaştır.'],
      });
    }
  }, [visualType, a, b, c, r, h, cubePreset, onAlgebraChange]);

  const triggerPreset = (key) => {
    setCameraPreset(key);
    setPresetTick((t) => t + 1);
  };

  return (
    <div className="space-y-3">
      {/* GeoGebra 3D Üst Araç Çubuğu */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 rounded-2xl bg-slate-900/90 border border-indigo-400/25 p-2 text-[11px] font-bold text-slate-200">
        <div className="flex flex-wrap items-center gap-1">
          {Object.entries(CAMERA_PRESETS).map(([key, item]) => (
            <button
              key={key}
              type="button"
              onClick={() => triggerPreset(key)}
              className={`rounded-lg px-2.5 py-1 transition ${
                cameraPreset === key
                  ? 'bg-sky-500 text-slate-950 font-black'
                  : 'bg-white/10 hover:bg-white/20 text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setUnfold(0);
              setPlaying(false);
              triggerPreset('iso');
            }}
            className="rounded-lg bg-white/10 hover:bg-white/20 px-2 py-1 text-slate-200 inline-flex items-center gap-1"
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
            className={`rounded-lg px-2 py-1 inline-flex items-center gap-1 border ${
              wireframe ? 'bg-indigo-500 border-indigo-400 text-white' : 'bg-white/5 border-white/15 text-slate-200'
            }`}
            title="Cam / Tel Kafes"
          >
            <Box className="w-3 h-3" />
            <span>{wireframe ? 'Tel Kafes' : 'Cam'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowInternals((v) => !v)}
            className={`rounded-lg px-2 py-1 inline-flex items-center gap-1 border ${
              showInternals ? 'bg-amber-400/20 border-amber-400/50 text-amber-200' : 'bg-white/5 border-white/15 text-slate-400'
            }`}
            title="İç Yükseklik & 90°"
          >
            <Compass className="w-3 h-3" />
            <span>90°</span>
          </button>
          <button
            type="button"
            onClick={() => setShowGridAxes((v) => !v)}
            className={`rounded-lg px-2 py-1 inline-flex items-center gap-1 border ${
              showGridAxes ? 'bg-emerald-400/20 border-emerald-400/50 text-emerald-200' : 'bg-white/5 border-white/15 text-slate-400'
            }`}
            title="Eksenler & Izgara"
          >
            <Grid3x3 className="w-3 h-3" />
            <span>Izgara</span>
          </button>
          <button
            type="button"
            onClick={() => setShowLabels((v) => !v)}
            className={`rounded-lg px-2 py-1 inline-flex items-center gap-1 border ${
              showLabels ? 'bg-sky-400/20 border-sky-400/50 text-sky-200' : 'bg-white/5 border-white/15 text-slate-400'
            }`}
            title="Ölçü Etiketleri"
          >
            <Tag className="w-3 h-3" />
            <span>Etiket</span>
          </button>
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className={`rounded-lg px-2 py-1 inline-flex items-center gap-1 border ${
              autoRotate ? 'bg-emerald-400 border-emerald-400 text-slate-950 font-black' : 'bg-white/5 border-white/15 text-slate-300'
            }`}
            title="Otomatik Döndür"
          >
            <RotateCw className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Gerçek WebGL 3B Sahne */}
      <div className="relative h-[420px] sm:h-[450px] w-full rounded-2xl overflow-hidden border border-indigo-400/30 bg-gradient-to-b from-[#070d1f] via-[#0d1734] to-[#0f172a]">
        <Canvas camera={{ position: [6.2, 5.2, 6.8], fov: 38 }} dpr={[1, 2]}>
          <ambientLight intensity={0.75} />
          <directionalLight position={[8, 12, 8]} intensity={1.1} />
          <directionalLight position={[-6, 6, -6]} intensity={0.5} color="#818cf8" />

          {showGridAxes && (
            <Grid
              args={[14, 14]}
              cellSize={0.5}
              cellThickness={0.6}
              cellColor="#1e293b"
              sectionSize={2}
              sectionThickness={1}
              sectionColor="#334155"
              fadeDistance={16}
              position={[0, 0, 0]}
            />
          )}
          <Axes3D show={showGridAxes} />

          {visualType === 'cube_3d' && (
            <BoxNetMesh
              w={a * 0.5}
              d={a * 0.5}
              h={a * 0.5}
              unfold={unfold}
              wireframe={wireframe}
              showLabels={showLabels}
              showInternals={showInternals}
            />
          )}
          {visualType === 'rect_prism_3d' && (
            <BoxNetMesh
              w={a * 0.45}
              d={b * 0.45}
              h={c * 0.45}
              unfold={unfold}
              wireframe={wireframe}
              showLabels={showLabels}
              showInternals={showInternals}
            />
          )}
          {visualType === 'triangular_prism_3d' && (
            <TriangularPrismNetMesh
              aVal={a}
              bVal={b}
              hVal={h}
              unfold={unfold}
              wireframe={wireframe}
              showLabels={showLabels}
              showInternals={showInternals}
            />
          )}
          {visualType === 'cylinder_3d' && (
            <CylinderNetMesh
              rVal={r}
              hVal={h}
              unfold={unfold}
              wireframe={wireframe}
              showLabels={showLabels}
              showInternals={showInternals}
            />
          )}
          {visualType === 'cone_3d' && (
            <ConeNetMesh
              rVal={r}
              hVal={h}
              unfold={unfold}
              wireframe={wireframe}
              showLabels={showLabels}
              showInternals={showInternals}
            />
          )}
          {visualType === 'pyramid_3d' && (
            <PyramidNetMesh
              aVal={a}
              hVal={h}
              unfold={unfold}
              wireframe={wireframe}
              showLabels={showLabels}
              showInternals={showInternals}
            />
          )}
          {visualType === 'unit_cubes_3d' && (
            <UnitCubesMesh
              presetKey={cubePreset}
              wireframe={wireframe}
              showLabels={showLabels}
            />
          )}

          <CameraRig key={presetTick} targetPreset={cameraPreset} controlsRef={controlsRef} />
          <OrbitControls
            ref={controlsRef}
            enableDamping
            dampingFactor={0.08}
            autoRotate={autoRotate}
            autoRotateSpeed={1.6}
            minDistance={3}
            maxDistance={18}
          />
        </Canvas>

        <div className="pointer-events-none absolute bottom-2 left-3 rounded-lg bg-slate-950/75 border border-white/15 px-2.5 py-1 text-[10px] font-bold text-slate-300">
          360° döndürmek için sürükle • Yakınlaştırmak için kaydır / kıstır
        </div>
      </div>

      {/* GeoGebra Net() Sürekli Açınım Sürgüsü */}
      {supportsUnfold && (
        <div className="rounded-2xl bg-slate-900/90 border border-indigo-400/25 p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="unfold-slider" className="text-xs font-extrabold text-sky-300">
              3B Açınım (Net): %{Math.round(unfold * 100)}
            </label>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 px-3 py-1 text-xs font-black inline-flex items-center gap-1"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{playing ? 'Duraklat' : unfold > 0.9 ? 'Kapat' : 'Açınımı Oynat'}</span>
            </button>
          </div>
          <input
            id="unfold-slider"
            type="range"
            min={0}
            max={100}
            value={Math.round(unfold * 100)}
            onChange={(e) => {
              setPlaying(false);
              setUnfold(Number(e.target.value) / 100);
            }}
            className="w-full accent-sky-400"
          />
        </div>
      )}

      {/* Etiketli Canlı Parametre Sürgüleri */}
      <div className="rounded-2xl bg-slate-900/90 border border-indigo-400/25 p-3 grid sm:grid-cols-2 gap-3 text-xs text-slate-100">
        {visualType === 'cube_3d' && (
          <label className="space-y-1 sm:col-span-2">
            <div className="flex justify-between font-bold">
              <span>Ayrıt Uzunluğu (a)</span>
              <span className="text-emerald-300">{a} cm</span>
            </div>
            <input type="range" min={2} max={7} step={1} value={a} onChange={(e) => setA(Number(e.target.value))} className="w-full accent-emerald-400" />
          </label>
        )}

        {visualType === 'rect_prism_3d' && (
          <>
            <label className="space-y-1">
              <div className="flex justify-between font-bold"><span>En (a)</span><span className="text-sky-300">{a} cm</span></div>
              <input type="range" min={2} max={8} value={a} onChange={(e) => setA(Number(e.target.value))} className="w-full accent-sky-400" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-bold"><span>Boy (b)</span><span className="text-emerald-300">{b} cm</span></div>
              <input type="range" min={2} max={8} value={b} onChange={(e) => setB(Number(e.target.value))} className="w-full accent-emerald-400" />
            </label>
            <label className="space-y-1 sm:col-span-2">
              <div className="flex justify-between font-bold"><span>Yükseklik (c)</span><span className="text-amber-300">{c} cm</span></div>
              <input type="range" min={2} max={8} value={c} onChange={(e) => setC(Number(e.target.value))} className="w-full accent-amber-400" />
            </label>
          </>
        )}

        {visualType === 'triangular_prism_3d' && (
          <>
            <label className="space-y-1">
              <div className="flex justify-between font-bold"><span>Dik Kenar (a)</span><span className="text-emerald-300">{a} cm</span></div>
              <input type="range" min={3} max={8} value={a} onChange={(e) => setA(Number(e.target.value))} className="w-full accent-emerald-400" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-bold"><span>Dik Kenar (b)</span><span className="text-emerald-300">{b} cm</span></div>
              <input type="range" min={3} max={8} value={b} onChange={(e) => setB(Number(e.target.value))} className="w-full accent-emerald-400" />
            </label>
            <label className="space-y-1 sm:col-span-2">
              <div className="flex justify-between font-bold"><span>Prizma Yüksekliği (h)</span><span className="text-amber-300">{h} cm</span></div>
              <input type="range" min={3} max={10} value={h} onChange={(e) => setH(Number(e.target.value))} className="w-full accent-amber-400" />
            </label>
          </>
        )}

        {(visualType === 'cylinder_3d' || visualType === 'cone_3d') && (
          <>
            <label className="space-y-1">
              <div className="flex justify-between font-bold"><span>Yarıçap (r)</span><span className="text-emerald-300">{r} cm</span></div>
              <input type="range" min={2} max={6} value={r} onChange={(e) => setR(Number(e.target.value))} className="w-full accent-emerald-400" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-bold"><span>Yükseklik (h)</span><span className="text-amber-300">{h} cm</span></div>
              <input type="range" min={2} max={9} value={h} onChange={(e) => setH(Number(e.target.value))} className="w-full accent-amber-400" />
            </label>
          </>
        )}

        {visualType === 'pyramid_3d' && (
          <>
            <label className="space-y-1">
              <div className="flex justify-between font-bold"><span>Taban Kenarı (a)</span><span className="text-emerald-300">{a} cm</span></div>
              <input type="range" min={3} max={10} value={a} onChange={(e) => setA(Number(e.target.value))} className="w-full accent-emerald-400" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-bold"><span>Cisim Yüksekliği (h)</span><span className="text-amber-300">{h} cm</span></div>
              <input type="range" min={3} max={9} value={h} onChange={(e) => setH(Number(e.target.value))} className="w-full accent-amber-400" />
            </label>
          </>
        )}

        {visualType === 'unit_cubes_3d' && (
          <div className="sm:col-span-2 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(UNIT_CUBE_PRESETS).map(([k, item]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setCubePreset(k)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-extrabold border ${
                    cubePreset === k
                      ? 'bg-sky-400 border-sky-400 text-slate-950'
                      : 'bg-white/10 border-white/15 text-slate-200'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2">
              <ProjectionGrid2D cubes={UNIT_CUBE_PRESETS[cubePreset].cubes} view="front" />
              <ProjectionGrid2D cubes={UNIT_CUBE_PRESETS[cubePreset].cubes} view="top" />
              <ProjectionGrid2D cubes={UNIT_CUBE_PRESETS[cubePreset].cubes} view="side" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
