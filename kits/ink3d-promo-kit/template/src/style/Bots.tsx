import React, {useMemo, useLayoutEffect, useRef} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type {Cam} from './kit';

export type Shape = 'blob' | 'clover' | 'tri' | 'drop' | 'squircle' | 'pill' | 'apple';
export type Glaze = 'black' | 'wash' | 'porcelain' | 'zhu';
/** 3D 墨滴：x/y 地面坐标，h 高度，r 半径，v* 速度（用于拉长），zhu=朱砂 */
export type Drop = {x: number; y: number; h: number; r: number; vx?: number; vy?: number; vh?: number; zhu?: boolean};
export type BotState = {i: number; shape: Shape; glaze: Glaze; x: number; y: number; h: number; size: number; sq: number; rot: number; blink: number; look: number; badge?: boolean; spin?: number};

const P0X = 960;
const P0Y = 1080 * 0.38;
const D = 1700;

// ---------- geometry helpers (unit size: bot height ~1) ----------
const inkGradient = (geo: THREE.BufferGeometry, glaze: Glaze, y0: number, y1: number) => {
  const pos = geo.attributes.position;
  const cols = new Float32Array(pos.count * 3);
  // 釉色：墨漆黑 / 象牙瓷白 / 祭红釉（底部微微浸墨，但不发脏）
  const top = new THREE.Color(glaze === 'porcelain' ? '#FFFDF7' : glaze === 'zhu' ? '#B32A16' : glaze === 'wash' ? '#B8B5AE' : '#2E2C2A');
  const mid = new THREE.Color(glaze === 'porcelain' ? '#F2ECE0' : glaze === 'zhu' ? '#701408' : glaze === 'wash' ? '#77746E' : '#141413');
  const bot = new THREE.Color(glaze === 'black' ? '#070707' : glaze === 'zhu' ? '#4A1208' : glaze === 'porcelain' ? '#6E665B' : '#1C1B1A');
  const c = new THREE.Color();
  for (let k = 0; k < pos.count; k++) {
    const y = (pos.getY(k) - y0) / (y1 - y0);
    // ink soaked from the bottom, soft wash edge
    const t = THREE.MathUtils.smoothstep(y, glaze === 'porcelain' ? -0.02 : 0.02, glaze === 'black' ? 0.9 : glaze === 'zhu' ? 0.55 : glaze === 'porcelain' ? 0.16 : 0.42);
    const n = Math.sin(pos.getX(k) * 23.1 + pos.getZ(k) * 17.7) * 0.04;
    const u = THREE.MathUtils.clamp(t + n, 0, 1);
    if (u > 0.5) c.copy(mid).lerp(top, (u - 0.5) * 2);
    else c.copy(bot).lerp(mid, u * 2);
    cols[k * 3] = c.r; cols[k * 3 + 1] = c.g; cols[k * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  return geo;
};

const lathe = (pts: [number, number][], seg = 96) => {
  const curve = new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y)));
  return new THREE.LatheGeometry(curve.getPoints(80), seg);
};

type Part = {geo: THREE.BufferGeometry; pos: [number, number, number]; rot?: [number, number, number]; scale?: [number, number, number]};
type Built = {parts: Part[]; eyeZ: number; eyeY: number; eyeX: number; height: number};

const build = (shape: Shape, glaze: Glaze): Built => {
  const parts: Part[] = [];
  const g = (geo: THREE.BufferGeometry, y0 = -0.6, y1 = 0.6) => inkGradient(geo, glaze, y0, y1);
  switch (shape) {
    case 'blob': {
      const geo = new THREE.SphereGeometry(0.5, 96, 72);
      parts.push({geo: g(geo, -0.5, 0.5), pos: [0, 0.48, 0], scale: [1.02, 0.96, 0.96]});
      return {parts, eyeZ: 0.47, eyeY: 0.56, eyeX: 0.09, height: 0.96};
    }
    case 'clover': {
      const c = new THREE.SphereGeometry(0.31, 72, 56);
      g(c, -0.3, 0.3);
      parts.push({geo: c, pos: [0, 0.5, 0.02]});
      for (const [dx, dy] of [[0, 0.27], [0.27, 0], [0, -0.27], [-0.27, 0]]) {
        const l = g(new THREE.SphereGeometry(0.25, 64, 48), -0.25 - dy, 0.25 - dy);
        parts.push({geo: l, pos: [dx, 0.5 + dy, -0.02]});
      }
      return {parts, eyeZ: 0.33, eyeY: 0.56, eyeX: 0.07, height: 1.02};
    }
    case 'tri': {
      const geo = lathe([[0.0, 0], [0.36, 0.01], [0.47, 0.07], [0.45, 0.17], [0.3, 0.5], [0.14, 0.82], [0.05, 0.94], [0.0, 0.96]]);
      parts.push({geo: g(geo, 0, 0.96), pos: [0, 0, 0]});
      return {parts, eyeZ: 0.33, eyeY: 0.42, eyeX: 0.07, height: 0.96};
    }
    case 'drop': {
      const geo = lathe([[0.0, 0], [0.18, 0.04], [0.36, 0.2], [0.42, 0.42], [0.34, 0.66], [0.16, 0.86], [0.0, 0.92]]);
      parts.push({geo: g(geo, 0, 0.92), pos: [-0.04, 0.46, 0], rot: [0, 0, -Math.PI / 2], scale: [1.05, 0.9, 0.9]});
      return {parts, eyeZ: 0.33, eyeY: 0.5, eyeX: 0.08, height: 0.86};
    }
    case 'squircle': {
      const geo = new RoundedBoxGeometry(0.84, 0.84, 0.66, 8, 0.24);
      parts.push({geo: g(geo, -0.42, 0.42), pos: [0, 0.44, 0], rot: [0, 0, -0.17]});
      return {parts, eyeZ: 0.34, eyeY: 0.5, eyeX: 0.1, height: 0.9};
    }
    case 'pill': {
      const geo = new THREE.CapsuleGeometry(0.33, 0.36, 24, 64);
      parts.push({geo: g(geo, -0.5, 0.5), pos: [0, 0.35, 0], rot: [0, 0, Math.PI / 2], scale: [1, 1, 0.92]});
      return {parts, eyeZ: 0.31, eyeY: 0.42, eyeX: 0.1, height: 0.7};
    }
    case 'apple': {
      const geo = new THREE.SphereGeometry(0.43, 96, 72);
      parts.push({geo: g(geo, -0.43, 0.43), pos: [0, 0.43, 0], scale: [1.04, 0.94, 1]});
      return {parts, eyeZ: 0.41, eyeY: 0.48, eyeX: 0.08, height: 0.92};
    }
  }
};

const MATS: Record<Glaze, THREE.MeshPhysicalMaterial> = {} as any;
const getMat = (glaze: Glaze) => {
  if (!MATS[glaze]) {
    MATS[glaze] = new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: glaze === 'black' ? 0.2 : glaze === 'zhu' ? 0.2 : glaze === 'porcelain' ? 0.26 : 0.38, clearcoat: 1,
      clearcoatRoughness: glaze === 'black' ? 0.02 : 0.05, sheen: glaze === 'porcelain' ? 0.5 : glaze === 'zhu' ? 0.25 : 0, sheenColor: new THREE.Color(glaze === 'zhu' ? '#FFB49C' : '#FFF6E6'), sheenRoughness: 0.4,
      envMapIntensity: glaze === 'black' ? 0.75 : glaze === 'zhu' ? 0.85 : 1.0, specularIntensity: 1});
  }
  return MATS[glaze];
};
const EYE_LIGHT = new THREE.MeshPhysicalMaterial({color: '#FFFFFF', emissive: '#FFFFFF', emissiveIntensity: 0.55, roughness: 0.15, clearcoat: 1});
const EYE_DARK = new THREE.MeshPhysicalMaterial({color: '#0B0B0B', roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05});
const SEAL = new THREE.MeshPhysicalMaterial({color: '#B8301C', roughness: 0.5, clearcoat: 0.4});
const EYE_GEO = new THREE.CapsuleGeometry(0.042, 0.11, 10, 24);
const SEAL_GEO = new RoundedBoxGeometry(0.2, 0.2, 0.2, 4, 0.04);
const SPARK = new THREE.MeshBasicMaterial({color: '#FFFFFF'});
const SPARK_GEO = new THREE.SphereGeometry(0.018, 16, 12);
const BLUSH_GEO = new THREE.SphereGeometry(0.075, 24, 16);
const BLUSH: Record<string, THREE.MeshBasicMaterial> = {
  black: new THREE.MeshBasicMaterial({color: '#D2452C', transparent: true, opacity: 0.75, depthWrite: false}),
  porcelain: new THREE.MeshBasicMaterial({color: '#E8735C', transparent: true, opacity: 0.42, depthWrite: false}),
  zhu: new THREE.MeshBasicMaterial({color: '#FFB8A2', transparent: true, opacity: 0.45, depthWrite: false}),
  wash: new THREE.MeshBasicMaterial({color: '#E8735C', transparent: true, opacity: 0.4, depthWrite: false}),
};
const STEM_GEO = new THREE.CylinderGeometry(0.018, 0.026, 0.14, 16);
const LEAF_GEO = new THREE.SphereGeometry(0.09, 32, 16);

const INK_MAT = new THREE.MeshPhysicalMaterial({color: '#050505', roughness: 0.1, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 0.7, specularIntensity: 1});
const ZHU_MAT = new THREE.MeshPhysicalMaterial({color: '#B8301C', roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.1});
const DROP_GEO = new THREE.SphereGeometry(1, 28, 20);
const MAXD = 900;
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
const DropMesh: React.FC<{drops: Drop[]; zhu: boolean}> = ({drops, zhu}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    let n = 0;
    for (const d of drops) {
      if (!!d.zhu !== zhu || n >= MAXD) continue;
      _v.set(d.vx ?? 0, d.vh ?? 0, d.vy ?? 0);
      const sp = _v.length();
      const st = Math.min(2.6, 1 + sp / 900);
      if (sp > 1e-3) _q.setFromUnitVectors(_up, _v.normalize()); else _q.identity();
      _p.set(d.x, d.h + d.r, d.y);
      _s.set(d.r / Math.sqrt(st), d.r * st, d.r / Math.sqrt(st));
      _m.compose(_p, _q, _s); m.setMatrixAt(n++, _m);
    }
    m.count = n; m.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[DROP_GEO, zhu ? ZHU_MAT : INK_MAT, MAXD]} castShadow frustumCulled={false} />;
};

const CACHE = new Map<string, Built>();
const getBuilt = (shape: Shape, glaze: Glaze) => {
  const key = shape + glaze;
  if (!CACHE.has(key)) CACHE.set(key, build(shape, glaze));
  return CACHE.get(key)!;
};

const Bot: React.FC<{b: BotState}> = ({b}) => {
  const built = getBuilt(b.shape, b.glaze);
  const mat = getMat(b.glaze);
  const eyeMat = b.glaze === 'porcelain' ? EYE_DARK : EYE_LIGHT;
  const sx = 1 / Math.sqrt(b.sq);
  return (
    <group position={[b.x, b.h, b.y]} scale={[b.size, b.size, b.size]}>
      <group rotation={[0, b.look * 0.35 + (b.spin ?? 0), 0]}>
        <group rotation={[0, 0, (-b.rot * Math.PI) / 180]} scale={[sx, b.sq, sx]}>
          {built.parts.map((p, k) => (
            <mesh key={k} geometry={p.geo} material={mat} position={p.pos} rotation={p.rot ?? [0, 0, 0]} scale={p.scale ?? [1, 1, 1]} castShadow receiveShadow />
          ))}
          {[-1, 1].map((s) => (
            <mesh key={s} geometry={EYE_GEO} material={eyeMat} position={[built.eyeX * s + 0.05, built.eyeY, built.eyeZ]} rotation={[0, 0, -0.28]} scale={[1, b.blink, 0.7]} />
          ))}
          {/* 眼神光 + 朱砂腮红：让瓷 Bot 活起来 */}
          {b.glaze === 'porcelain' && b.blink > 0.5 && [-1, 1].map((s) => (
            <mesh key={`sp${s}`} geometry={SPARK_GEO} material={SPARK} position={[built.eyeX * s + 0.065, built.eyeY + 0.035, built.eyeZ + 0.03]} />
          ))}
          {[-1, 1].map((s) => (
            <mesh key={`bl${s}`} geometry={BLUSH_GEO} material={BLUSH[b.glaze]} position={[(built.eyeX + 0.13) * s + 0.04, built.eyeY - 0.11, built.eyeZ - 0.035]} scale={[1.15, 0.6, 0.35]} />
          ))}
          {b.shape === 'apple' && (
            <>
              <mesh geometry={STEM_GEO} material={EYE_DARK} position={[0.02, 0.88, 0]} rotation={[0, 0, -0.3]} />
              <mesh geometry={LEAF_GEO} material={getMat('black')} position={[0.12, 0.92, 0]} scale={[1.2, 0.35, 0.6]} rotation={[0, 0, 0.4]} />
            </>
          )}
          {b.badge && <mesh geometry={SEAL_GEO} material={SEAL} position={[0.36, 0.2, 0.3]} rotation={[0.2, -0.5, 0.15]} castShadow />}
        </group>
      </group>
    </group>
  );
};

const Rig: React.FC<{cam: Cam; shake: [number, number]; bots: BotState[]; drops: Drop[]}> = ({cam, shake, bots, drops}) => {
  const {camera, gl, scene} = useThree();
  useMemo(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.18;
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    (scene as any).environmentIntensity = 0.9;
  }, [gl, scene]);
  useLayoutEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    c.position.set(P0X, -P0Y, D);
    c.rotation.set(0, 0, 0);
    c.updateMatrixWorld();
    const n = 20;
    c.projectionMatrix.makePerspective((-P0X / D) * n, ((1920 - P0X) / D) * n, (P0Y / D) * n, ((P0Y - 1080) / D) * n, n, 20000);
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  });
  // root matrix: F * M_css * A
  const root = useMemo(() => {
    const M = new THREE.Matrix4();
    const t = new THREE.Matrix4();
    M.makeTranslation(960 + shake[0], 560 + shake[1], cam.z);
    M.multiply(t.makeRotationX((cam.rx * Math.PI) / 180));
    M.multiply(t.makeRotationZ((cam.rz * Math.PI) / 180));
    M.multiply(t.makeTranslation(-cam.x, -cam.y, 0));
    const F = new THREE.Matrix4().makeScale(1, -1, 1);
    const A = new THREE.Matrix4().set(1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1);
    return F.multiply(M).multiply(A);
  }, [cam.rx, cam.rz, cam.z, cam.x, cam.y, shake[0], shake[1]]);
  const g = useRef<THREE.Group>(null);
  const light = useRef<THREE.DirectionalLight>(null);
  useLayoutEffect(() => {
    if (g.current) { g.current.matrixAutoUpdate = false; g.current.matrix.copy(root); g.current.updateMatrixWorld(true); }
    if (light.current && g.current) {
      light.current.target.position.set(0, 0, 0);
      g.current.add(light.current.target);
      const sc = light.current.shadow.camera as THREE.OrthographicCamera;
      sc.left = -1800; sc.right = 1800; sc.top = 1800; sc.bottom = -1800; sc.near = 10; sc.far = 6000; sc.updateProjectionMatrix();
      light.current.shadow.mapSize.set(2048, 2048);
      light.current.shadow.radius = 8;
      light.current.shadow.bias = -0.0004;
    }
  });
  return (
    <group ref={g}>
      <hemisphereLight args={['#FFFDF6', '#B9B2A4', 1.1]} />
      <directionalLight ref={light} position={[-700, 1700, 1100]} intensity={2.4} color="#FFF8EC" castShadow />
      <directionalLight position={[900, 600, -900]} intensity={0.9} color="#EDE6DA" />
      <directionalLight position={[200, 900, -1800]} intensity={1.8} color="#FFF1DC" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.5, 0]} receiveShadow>
        <planeGeometry args={[8000, 8000]} />
        <shadowMaterial opacity={0.2} color="#1A1917" />
      </mesh>
      {bots.map((b, k) => <Bot key={`${b.i}_${k}`} b={b} />)}
      <DropMesh drops={drops} zhu={false} />
      <DropMesh drops={drops} zhu />
    </group>
  );
};

export const InkBots: React.FC<{cam: Cam; shake?: [number, number]; bots: BotState[]; drops?: Drop[]}> = ({cam, shake = [0, 0], bots, drops = []}) => (
  <ThreeCanvas width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}} gl={{antialias: true, alpha: true, preserveDrawingBuffer: true}} shadows={{type: THREE.PCFSoftShadowMap}} dpr={1}
    camera={{position: [P0X, -P0Y, D], near: 20, far: 20000, fov: 35}}>
    <Rig cam={cam} shake={shake} bots={bots} drops={drops} />
  </ThreeCanvas>
);
