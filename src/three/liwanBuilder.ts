import * as THREE from 'three';
import {
  calculateLiwanMetrics,
  computeStairLayout,
  type LayerKey,
  type LiwanParams,
  type RenderMode,
} from '../utils/architectureMath';
import type { LiwanTextureSet } from './liwanTextures';

export interface AnnoAnchor {
  id: string;
  type: 'mat' | 'dim';
  title: string;
  arab?: string;
  desc?: string;
  group: LayerKey;
  pos: THREE.Vector3;
}

export interface BuiltLiwanHouse {
  groups: Record<LayerKey, THREE.Group>;
  annoAnchors: AnnoAnchor[];
  lanternPosition: THREE.Vector3;
  dispose: () => void;
}

interface MaterialPalette {
  stone: THREE.Material;
  stoneDark: THREE.Material;
  ablaqRed: THREE.Material;
  marble: THREE.Material;
  tileFloor: THREE.Material;
  wood: THREE.Material;
  glass: THREE.Material;
  parapet: THREE.Material;
  roof: THREE.Material;
  court: THREE.Material;
  brass: THREE.Material;
  clayPot: THREE.Material;
  foliage: THREE.Material;
  foliageDark: THREE.Material;
  lanternGlow: THREE.Material;
  edgeLine: THREE.LineBasicMaterial | null;
}

function createMaterialPalette(
  tex: LiwanTextureSet,
  renderMode: RenderMode,
  clipPlanes: THREE.Plane[]
): { palette: MaterialPalette; allMaterials: THREE.Material[] } {
  const common = { clippingPlanes: clipPlanes, side: THREE.DoubleSide };

  if (renderMode === 'blueprint') {
    const edgeLine = new THREE.LineBasicMaterial({
      color: 0x1e293b,
      opacity: 0.72,
      transparent: true,
      clippingPlanes: clipPlanes,
    });
    const palette: MaterialPalette = {
      stone: new THREE.MeshStandardMaterial({ color: 0xf6f2e8, roughness: 0.92, ...common }),
      stoneDark: new THREE.MeshStandardMaterial({ color: 0xe6dfd0, roughness: 0.92, ...common }),
      ablaqRed: new THREE.MeshStandardMaterial({ color: 0xc2654c, roughness: 0.85, ...common }),
      marble: new THREE.MeshStandardMaterial({ color: 0xfcfaf5, roughness: 0.65, ...common }),
      tileFloor: new THREE.MeshStandardMaterial({ color: 0xede7d8, roughness: 0.88, ...common }),
      wood: new THREE.MeshStandardMaterial({ color: 0x9b8266, roughness: 0.85, ...common }),
      glass: new THREE.MeshStandardMaterial({ color: 0x3b5369, roughness: 0.4, ...common }),
      parapet: new THREE.MeshStandardMaterial({ color: 0xe4dccb, roughness: 0.9, ...common }),
      roof: new THREE.MeshStandardMaterial({ color: 0xd9bfa8, roughness: 0.88, ...common }),
      court: new THREE.MeshStandardMaterial({ color: 0xeee9dc, roughness: 0.95, ...common }),
      brass: new THREE.MeshStandardMaterial({ color: 0xc69249, roughness: 0.5, metalness: 0.25, ...common }),
      clayPot: new THREE.MeshStandardMaterial({ color: 0xc89e82, roughness: 0.85, ...common }),
      foliage: new THREE.MeshStandardMaterial({ color: 0xc5cdb6, roughness: 0.9, ...common }),
      foliageDark: new THREE.MeshStandardMaterial({ color: 0xb1bba0, roughness: 0.92, ...common }),
      lanternGlow: new THREE.MeshBasicMaterial({ color: 0xffe4b3, ...common }),
      edgeLine,
    };
    const mats = Object.values(palette).filter((m): m is THREE.Material => m !== null);
    return { palette, allMaterials: mats };
  }

  const palette: MaterialPalette = {
    stone: new THREE.MeshStandardMaterial({
      map: tex.texStone,
      bumpMap: tex.texStoneBump,
      bumpScale: 0.045,
      color: 0xffffff,
      roughness: 0.84,
      metalness: 0.02,
      ...common,
    }),
    stoneDark: new THREE.MeshStandardMaterial({
      map: tex.texStone,
      bumpMap: tex.texStoneBump,
      bumpScale: 0.055,
      color: 0xdccbb0,
      roughness: 0.88,
      metalness: 0.02,
      ...common,
    }),
    ablaqRed: new THREE.MeshStandardMaterial({
      map: tex.texRedStone,
      bumpMap: tex.texStoneBump,
      bumpScale: 0.035,
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.04,
      ...common,
    }),
    marble: new THREE.MeshStandardMaterial({
      color: 0xf4ede1,
      roughness: 0.24,
      metalness: 0.08,
      ...common,
    }),
    tileFloor: new THREE.MeshStandardMaterial({
      map: tex.texTile,
      color: 0xffffff,
      roughness: 0.38,
      metalness: 0.04,
      ...common,
    }),
    wood: new THREE.MeshStandardMaterial({
      map: tex.texMash,
      color: 0xb68660,
      roughness: 0.74,
      metalness: 0.04,
      ...common,
    }),
    glass: new THREE.MeshStandardMaterial({
      color: 0x1a2631,
      roughness: 0.12,
      metalness: 0.45,
      ...common,
    }),
    parapet: new THREE.MeshStandardMaterial({
      map: tex.texParapet,
      transparent: true,
      alphaTest: 0.45,
      roughness: 0.85,
      ...common,
    }),
    roof: new THREE.MeshStandardMaterial({
      map: tex.texRoof,
      color: 0xffffff,
      roughness: 0.68,
      ...common,
    }),
    court: new THREE.MeshStandardMaterial({
      map: tex.texCourt,
      bumpMap: tex.texStoneBump,
      bumpScale: 0.02,
      color: 0xffffff,
      roughness: 0.9,
      ...common,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xd4a14a,
      roughness: 0.28,
      metalness: 0.82,
      ...common,
    }),
    clayPot: new THREE.MeshStandardMaterial({
      color: 0xa85234,
      roughness: 0.78,
      ...common,
    }),
    foliage: new THREE.MeshStandardMaterial({
      color: 0x5c6e46,
      roughness: 0.88,
      ...common,
    }),
    foliageDark: new THREE.MeshStandardMaterial({
      color: 0x3b4d2f,
      roughness: 0.92,
      ...common,
    }),
    lanternGlow: new THREE.MeshBasicMaterial({ color: 0xffc56b, ...common }),
    edgeLine: null,
  };

  const mats = Object.values(palette).filter((m): m is THREE.Material => m !== null);
  return { palette, allMaterials: mats };
}

function createArchPanelGeo(
  panelW: number,
  panelH: number,
  archW: number,
  springH: number,
  archRise: number,
  depth: number
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const hw = panelW / 2;
  const aw = archW / 2;
  shape.moveTo(-hw, 0);
  shape.lineTo(-aw, 0);
  shape.lineTo(-aw, springH);
  shape.quadraticCurveTo(-aw * 0.85, springH + archRise * 0.82, 0, springH + archRise);
  shape.quadraticCurveTo(aw * 0.85, springH + archRise * 0.82, aw, springH);
  shape.lineTo(aw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, panelH);
  shape.lineTo(-hw, panelH);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 22,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

function createGroinVaultGeo(w: number, d: number, rise: number, thickness: number): THREE.BufferGeometry {
  const seg = 18;
  const positions: number[] = [];
  const indices: number[] = [];
  const uvs: number[] = [];
  const profile = (t: number) => rise * Math.max(0, 1 - Math.pow(Math.abs(t), 1.68));

  for (let layer = 0; layer < 2; layer++) {
    const yOff = layer * thickness;
    for (let iz = 0; iz <= seg; iz++) {
      const vz = (iz / seg) * 2 - 1;
      const z = vz * (d / 2);
      for (let ix = 0; ix <= seg; ix++) {
        const ux = (ix / seg) * 2 - 1;
        const x = ux * (w / 2);
        positions.push(x, Math.max(profile(ux), profile(vz)) + yOff, z);
        uvs.push(ix / seg, iz / seg);
      }
    }
  }

  const stride = seg + 1;
  const topBase = stride * stride;
  for (let iz = 0; iz < seg; iz++) {
    for (let ix = 0; ix < seg; ix++) {
      const a = iz * stride + ix;
      const b = a + 1;
      const c = a + stride;
      const dIdx = c + 1;
      indices.push(a, c, b, b, c, dIdx);

      const ta = topBase + a;
      const tb = topBase + b;
      const tc = topBase + c;
      const td = topBase + dIdx;
      indices.push(ta, tb, tc, tb, td, tc);
    }
  }

  for (let i = 0; i < seg; i++) {
    const b1 = seg * stride + i;
    const b2 = b1 + 1;
    const t1 = topBase + b1;
    const t2 = topBase + b2;
    indices.push(b1, t1, b2, b2, t1, t2);

    const bb1 = i;
    const bb2 = i + 1;
    const tt1 = topBase + bb1;
    const tt2 = topBase + bb2;
    indices.push(bb1, bb2, tt1, bb2, tt2, tt1);

    const lb1 = i * stride;
    const lb2 = (i + 1) * stride;
    const lt1 = topBase + lb1;
    const lt2 = topBase + lb2;
    indices.push(lb1, lt1, lb2, lb2, lt1, lt2);

    const rb1 = i * stride + seg;
    const rb2 = (i + 1) * stride + seg;
    const rt1 = topBase + rb1;
    const rt2 = topBase + rb2;
    indices.push(rb1, rb2, rt1, rb2, rt2, rt1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createHipRoofGeo(w: number, d: number, ridgeW: number, h: number): THREE.BufferGeometry {
  const hw = w / 2;
  const hd = d / 2;
  const hr = ridgeW / 2;
  const verts = new Float32Array([
    -hw, 0, hd, hw, 0, hd, hr, h, 0,
    -hw, 0, hd, hr, h, 0, -hr, h, 0,
    hw, 0, -hd, -hw, 0, -hd, -hr, h, 0,
    hw, 0, -hd, -hr, h, 0, hr, h, 0,
    -hw, 0, -hd, -hw, 0, hd, -hr, h, 0,
    hw, 0, hd, hw, 0, -hd, hr, h, 0,
  ]);
  const uvs = new Float32Array([
    0, 0, 1, 0, 0.8, 1,
    0, 0, 0.8, 1, 0.2, 1,
    0, 0, 1, 0, 0.8, 1,
    0, 0, 0.8, 1, 0.2, 1,
    0, 0, 1, 0, 0.5, 1,
    0, 0, 1, 0, 0.5, 1,
  ]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

function createClayJarGeo(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.14, 0.02),
    new THREE.Vector2(0.28, 0.35),
    new THREE.Vector2(0.24, 0.65),
    new THREE.Vector2(0.11, 0.82),
    new THREE.Vector2(0.15, 0.92),
    new THREE.Vector2(0.12, 0.92),
  ];
  return new THREE.LatheGeometry(pts, 18);
}

export function buildLiwanHouse(
  params: LiwanParams,
  tex: LiwanTextureSet,
  clipPlanes: THREE.Plane[]
): BuiltLiwanHouse {
  const metrics = calculateLiwanMetrics(params);
  const {
    sideW,
    totalW,
    totalD,
    gfH,
    slabT,
    baseY,
    colH,
    archRise,
    vaultSpringY,
    vaultRise,
  } = metrics;

  const W = params.liwanW;
  const D = params.depth;
  const H = params.height;
  const tw = params.wallT;
  const stair = computeStairLayout(totalW, totalD, baseY);

  const { palette, allMaterials } = createMaterialPalette(tex, params.renderMode, clipPlanes);
  const geometries: THREE.BufferGeometry[] = [];
  const edgeGeometries: THREE.BufferGeometry[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  const addMesh = (
    parent: THREE.Group,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    rx = 0,
    ry = 0,
    rz = 0
  ) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    m.receiveShadow = true;
    if (palette.edgeLine) {
      const edges = new THREE.EdgesGeometry(geo, 22);
      edgeGeometries.push(edges);
      const line = new THREE.LineSegments(edges, palette.edgeLine);
      m.add(line);
    }
    parent.add(m);
    return m;
  };

  const addAblaqVoussoirs = (
    parent: THREE.Group,
    cx: number,
    yBase: number,
    zPos: number,
    archW: number,
    springH: number,
    rise: number,
    depth: number
  ) => {
    const aw = archW / 2;
    const curveL = new THREE.QuadraticBezierCurve(
      new THREE.Vector2(-aw, springH),
      new THREE.Vector2(-aw * 0.85, springH + rise * 0.82),
      new THREE.Vector2(0, springH + rise)
    );
    const vGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.22, depth + 0.05));
    const steps = 6;
    for (const side of [-1, 1] as const) {
      for (let i = 0; i < steps; i++) {
        const t = (i + 0.35) / (steps + 0.2);
        const pt = curveL.getPoint(t);
        const tan = curveL.getTangent(t);
        const angle = Math.atan2(tan.y, tan.x);
        const isRed = i % 2 === 0;
        const vx = cx + side * -pt.x;
        const vy = yBase + pt.y;
        const rotZ = side === -1 ? angle - Math.PI / 2 : -(angle - Math.PI / 2);
        addMesh(parent, vGeo, isRed ? palette.ablaqRed : palette.stone, vx, vy, zPos, 0, 0, rotZ);
      }
    }
    const kGeo = trackGeo(new THREE.BoxGeometry(0.17, 0.28, depth + 0.08));
    addMesh(parent, kGeo, palette.ablaqRed, cx, yBase + springH + rise + 0.04, zPos);
  };

  const addTurnedColumn = (parent: THREE.Group, x: number, yBase: number, z: number, height: number) => {
    const plinthGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.27, 0.22, 8));
    const torusGeo = trackGeo(new THREE.TorusGeometry(0.17, 0.045, 8, 16));
    const shaftH = height - 0.62;
    const shaftGeo = trackGeo(new THREE.CylinderGeometry(0.125, 0.155, shaftH, 20));
    const neckGeo = trackGeo(new THREE.TorusGeometry(0.135, 0.025, 8, 16));
    const capGeo = trackGeo(new THREE.CylinderGeometry(0.23, 0.13, 0.28, 8));
    const abacusGeo = trackGeo(new THREE.BoxGeometry(0.46, 0.09, 0.46));

    addMesh(parent, plinthGeo, palette.marble, x, yBase + 0.11, z);
    addMesh(parent, torusGeo, palette.marble, x, yBase + 0.24, z, Math.PI / 2, 0, 0);
    addMesh(parent, shaftGeo, palette.marble, x, yBase + 0.26 + shaftH / 2, z);
    addMesh(parent, neckGeo, palette.marble, x, yBase + 0.26 + shaftH, z, Math.PI / 2, 0, 0);
    addMesh(parent, capGeo, palette.marble, x, yBase + height - 0.2, z);
    addMesh(parent, abacusGeo, palette.marble, x, yBase + height - 0.045, z);
  };

  const groups: Record<LayerKey, THREE.Group> = {
    site: new THREE.Group(),
    ground: new THREE.Group(),
    walls: new THREE.Group(),
    arcade: new THREE.Group(),
    vaults: new THREE.Group(),
    roof: new THREE.Group(),
  };

  // 1. COURTYARD (Hosh), CISTERN WELL, JARS & MEDITERRANEAN TREES
  const { courtW, courtD, courtFloorY, frontWallZ } = stair;
  addMesh(groups.site, trackGeo(new THREE.BoxGeometry(courtW, courtFloorY, courtD)), palette.court, 0, courtFloorY / 2, 1.3);
  const swH = 1.15;
  addMesh(groups.site, trackGeo(new THREE.BoxGeometry(0.45, swH, courtD)), palette.stoneDark, -courtW / 2 + 0.22, swH / 2, 1.3);
  addMesh(groups.site, trackGeo(new THREE.BoxGeometry(0.45, swH, courtD)), palette.stoneDark, courtW / 2 - 0.22, swH / 2, 1.3);
  addMesh(
    groups.site,
    trackGeo(new THREE.BoxGeometry(courtW * 0.36, swH, 0.45)),
    palette.stoneDark,
    -courtW * 0.32,
    swH / 2,
    frontWallZ
  );
  addMesh(
    groups.site,
    trackGeo(new THREE.BoxGeometry(courtW * 0.36, swH, 0.45)),
    palette.stoneDark,
    courtW * 0.32,
    swH / 2,
    frontWallZ
  );
  // Courtyard gate pillars
  const gateGeo = trackGeo(new THREE.BoxGeometry(0.6, swH + 0.35, 0.6));
  addMesh(groups.site, gateGeo, palette.stone, -courtW * 0.14, (swH + 0.35) / 2, frontWallZ);
  addMesh(groups.site, gateGeo, palette.stone, courtW * 0.14, (swH + 0.35) / 2, frontWallZ);

  // Cistern wellhead & terracotta jars (anchored cleanly clear of balcony and stair)
  const wellZ = stair.balcFrontZ + 1.35;
  addMesh(
    groups.site,
    trackGeo(new THREE.CylinderGeometry(0.55, 0.62, 0.72, 12)),
    palette.stoneDark,
    -totalW * 0.32,
    0.45,
    wellZ
  );
  addMesh(
    groups.site,
    trackGeo(new THREE.TorusGeometry(0.52, 0.09, 8, 16)),
    palette.stone,
    -totalW * 0.32,
    0.82,
    wellZ,
    Math.PI / 2,
    0,
    0
  );
  const jarGeo = trackGeo(createClayJarGeo());
  addMesh(groups.site, jarGeo, palette.clayPot, -W / 2 - 0.55, courtFloorY, stair.balcFrontZ + 0.65);
  const smallJar = addMesh(
    groups.site,
    jarGeo,
    palette.clayPot,
    courtW * 0.14 - 0.75,
    courtFloorY,
    frontWallZ - 0.75
  );
  smallJar.scale.set(0.78, 0.78, 0.78);

  if (params.renderMode === 'realistic') {
    const ox = -totalW / 2 - 2.0;
    const oz = D / 2 + 2.2;
    addMesh(groups.site, trackGeo(new THREE.CylinderGeometry(0.14, 0.24, 1.9, 10)), palette.wood, ox, 0.95, oz, 0, 0, 0.08);
    addMesh(
      groups.site,
      trackGeo(new THREE.CylinderGeometry(0.08, 0.13, 1.1, 8)),
      palette.wood,
      ox - 0.35,
      1.9,
      oz + 0.2,
      0.3,
      0,
      0.45
    );
    const crownClusters: [number, number, number, number, boolean][] = [
      [0, 2.75, 0, 0.96, false],
      [-0.68, 2.45, 0.35, 0.78, true],
      [0.64, 2.52, -0.32, 0.82, false],
      [0.12, 2.35, 0.62, 0.72, true],
      [-0.25, 2.95, -0.25, 0.68, false],
    ];
    for (const [dx, dy, dz, r, dark] of crownClusters) {
      addMesh(
        groups.site,
        trackGeo(new THREE.DodecahedronGeometry(r, 1)),
        dark ? palette.foliageDark : palette.foliage,
        ox + dx,
        dy,
        oz + dz
      );
    }

    // Multi-tiered Mediterranean Cypress
    const cx = totalW / 2 + 2.1;
    const cz = D / 2 + 1.8;
    addMesh(groups.site, trackGeo(new THREE.CylinderGeometry(0.11, 0.18, 1.25, 8)), palette.wood, cx, 0.62, cz);
    const cypressTiers: [number, number, number, number, boolean][] = [
      [0.72, 1.85, 1.85, 0, true],
      [0.58, 1.75, 2.85, 0.3, false],
      [0.44, 1.6, 3.8, 0.6, true],
      [0.28, 1.35, 4.65, 0.9, false],
    ];
    for (const [rad, ht, py, rotY, dark] of cypressTiers) {
      addMesh(
        groups.site,
        trackGeo(new THREE.ConeGeometry(rad, ht, 10)),
        dark ? palette.foliageDark : palette.foliage,
        cx,
        py,
        cz,
        0,
        rotY,
        0
      );
    }
  }

  // 2. GROUND FLOOR / MASTABA & EXTERNAL STAIRCASE
  if (params.stories === 1) {
    addMesh(groups.ground, trackGeo(new THREE.BoxGeometry(totalW + 0.7, gfH, totalD + 2.2)), palette.stoneDark, 0, gfH / 2, 0.8);
    addMesh(
      groups.ground,
      trackGeo(new THREE.BoxGeometry(totalW + 0.85, 0.14, totalD + 2.35)),
      palette.stone,
      0,
      gfH - 0.05,
      0.8
    );
    const sh = gfH / 3;
    const stepGeo = trackGeo(new THREE.BoxGeometry(W * 0.78, sh, 0.44));
    for (let s = 0; s < 3; s++) {
      addMesh(groups.ground, stepGeo, palette.stone, 0, sh * (s + 0.5), totalD / 2 + 1.9 + (2 - s) * 0.44);
    }
  } else {
    addMesh(groups.ground, trackGeo(new THREE.BoxGeometry(totalW, gfH, tw)), palette.stoneDark, 0, gfH / 2, -D / 2 - tw / 2);
    const gfWallSideGeo = trackGeo(new THREE.BoxGeometry(tw, gfH, D));
    addMesh(groups.ground, gfWallSideGeo, palette.stoneDark, -totalW / 2 + tw / 2, gfH / 2, 0);
    addMesh(groups.ground, gfWallSideGeo, palette.stoneDark, totalW / 2 - tw / 2, gfH / 2, 0);
    addMesh(groups.ground, gfWallSideGeo, palette.stoneDark, -W / 2 - tw / 2, gfH / 2, 0);
    addMesh(groups.ground, gfWallSideGeo, palette.stoneDark, W / 2 + tw / 2, gfH / 2, 0);

    addMesh(
      groups.ground,
      trackGeo(createArchPanelGeo(W, gfH, 1.85, 1.65, 0.75, tw)),
      palette.stoneDark,
      0,
      0,
      D / 2 + tw / 2
    );
    addAblaqVoussoirs(groups.ground, 0, 0, D / 2 + tw / 2, 1.85, 1.65, 0.75, tw);
    addMesh(groups.ground, trackGeo(new THREE.BoxGeometry(1.85, 2.35, 0.14)), palette.wood, 0, 1.17, D / 2 + tw / 2 - 0.15);

    const sideDoorGeo = trackGeo(new THREE.BoxGeometry(1.35, 2.05, 0.14));
    const sideArchGeo = trackGeo(createArchPanelGeo(sideW + tw * 2, gfH, 1.35, 1.55, 0.55, tw));
    for (const dir of [-1, 1] as const) {
      const sx = dir * (W / 2 + tw + sideW / 2);
      addMesh(groups.ground, sideArchGeo, palette.stoneDark, sx, 0, D / 2 + tw / 2);
      addAblaqVoussoirs(groups.ground, sx, 0, D / 2 + tw / 2, 1.35, 1.55, 0.55, tw);
      addMesh(groups.ground, sideDoorGeo, palette.wood, sx, 1.02, D / 2 + tw / 2 - 0.15);
    }

    const {
      balcD,
      balcFrontZ,
      stairD,
      stairFrontZ,
      stairCenterZ,
      landingW,
      landingLeftX,
      landingRightX,
      landingCenterX,
      numTreads,
      stepH,
      stepRun,
      bottomX,
    } = stair;

    addMesh(
      groups.ground,
      trackGeo(new THREE.BoxGeometry(totalW + 0.35, slabT, totalD + balcD)),
      palette.stone,
      0,
      gfH + slabT / 2,
      balcD / 2
    );
    addMesh(
      groups.ground,
      trackGeo(new THREE.BoxGeometry(totalW + 0.5, 0.15, totalD + balcD + 0.16)),
      palette.stoneDark,
      0,
      gfH + slabT - 0.06,
      balcD / 2
    );

    const corbelGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.36, 0.75));
    for (let cx = -totalW / 2 + 0.8; cx <= totalW / 2 - 0.8; cx += 1.65) {
      addMesh(groups.ground, corbelGeo, palette.stoneDark, cx, gfH - 0.15, D / 2 + tw + 0.85);
    }

    // Balcony front balustrade — continuous across center & wings, with dedicated portal at landingLeftX..totalW/2
    const balH = 0.95;
    const balRailZ = balcFrontZ - 0.12;
    const pierGeo = trackGeo(new THREE.BoxGeometry(0.28, balH + 0.14, 0.28));
    const frontPierXs = [-totalW / 2 + 0.12, -W / 2, W / 2, landingLeftX];
    frontPierXs.forEach((px) => {
      addMesh(groups.ground, pierGeo, palette.stone, px, baseY + (balH + 0.14) / 2, balRailZ);
    });
    for (let idx = 0; idx < frontPierXs.length - 1; idx++) {
      const xStart = frontPierXs[idx];
      const xEnd = frontPierXs[idx + 1];
      const segW = Math.max(0.4, xEnd - xStart - 0.24);
      const midX = (xStart + xEnd) / 2;
      addMesh(groups.ground, trackGeo(new THREE.PlaneGeometry(segW, balH)), palette.parapet, midX, baseY + balH / 2, balRailZ);
      addMesh(groups.ground, trackGeo(new THREE.BoxGeometry(segW + 0.24, 0.12, 0.24)), palette.stone, midX, baseY + balH, balRailZ);
    }

    // Balcony side return railings (left & right ends)
    const sideRailLen = balcD - 0.18;
    const sideRailZ = totalD / 2 + sideRailLen / 2;
    const sideRailPlane = trackGeo(new THREE.PlaneGeometry(sideRailLen, balH));
    const sideHandrailGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.12, sideRailLen + 0.14));
    for (const dir of [-1, 1] as const) {
      const sideX = dir * (totalW / 2 - 0.12);
      addMesh(groups.ground, sideRailPlane, palette.parapet, sideX, baseY + balH / 2, sideRailZ, 0, Math.PI / 2, 0);
      addMesh(groups.ground, sideHandrailGeo, palette.stone, sideX, baseY + balH, sideRailZ);
    }
    // Pier at balcony outer right corner behind landing
    addMesh(groups.ground, pierGeo, palette.stone, landingRightX - 0.07, baseY + (balH + 0.14) / 2, balRailZ);

    // Exterior Staircase Top Landing flush with balcony portal
    addMesh(
      groups.ground,
      trackGeo(new THREE.BoxGeometry(landingW, slabT, stairD)),
      palette.stone,
      landingCenterX,
      gfH + slabT / 2,
      stairCenterZ
    );
    addMesh(
      groups.ground,
      trackGeo(new THREE.BoxGeometry(landingW + 0.14, 0.14, stairD + 0.14)),
      palette.stoneDark,
      landingCenterX,
      gfH + slabT - 0.06,
      stairCenterZ
    );

    // Vaulted masonry support pier under the top stair landing
    const underLandingH = gfH - courtFloorY;
    addMesh(
      groups.ground,
      trackGeo(
        createArchPanelGeo(
          landingW - 0.08,
          underLandingH,
          landingW * 0.56,
          underLandingH * 0.52,
          0.34,
          stairD - 0.1
        )
      ),
      palette.stoneDark,
      landingCenterX,
      courtFloorY,
      stairCenterZ
    );

    // Landing railings (front & right outer edges; left side open to stair flight, back open to balcony)
    const landOuterZ = stairFrontZ - 0.12;
    const landRightRailX = landingRightX - 0.12;
    addMesh(groups.ground, pierGeo, palette.stone, landRightRailX, baseY + (balH + 0.14) / 2, landOuterZ);
    addMesh(groups.ground, pierGeo, palette.stone, landingLeftX, baseY + (balH + 0.14) / 2, landOuterZ);
    const landFrontRailW = Math.max(0.4, landRightRailX - landingLeftX - 0.24);
    addMesh(
      groups.ground,
      trackGeo(new THREE.PlaneGeometry(landFrontRailW, balH)),
      palette.parapet,
      (landingLeftX + landRightRailX) / 2,
      baseY + balH / 2,
      landOuterZ
    );
    addMesh(
      groups.ground,
      trackGeo(new THREE.BoxGeometry(landFrontRailW + 0.26, 0.12, 0.24)),
      palette.stone,
      (landingLeftX + landRightRailX) / 2,
      baseY + balH,
      landOuterZ
    );
    const landSideLen = Math.max(0.4, landOuterZ - balRailZ - 0.24);
    addMesh(
      groups.ground,
      trackGeo(new THREE.PlaneGeometry(landSideLen, balH)),
      palette.parapet,
      landRightRailX,
      baseY + balH / 2,
      (balRailZ + landOuterZ) / 2,
      0,
      Math.PI / 2,
      0
    );
    addMesh(
      groups.ground,
      trackGeo(new THREE.BoxGeometry(0.24, 0.12, landSideLen + 0.24)),
      palette.stone,
      landRightRailX,
      baseY + balH,
      (balRailZ + landOuterZ) / 2
    );

    // Parallel Stone Stair Flight descending leftward (-X) inside the courtyard
    const treadGeo = trackGeo(new THREE.BoxGeometry(stepRun + 0.03, stepH, stairD));
    for (let i = 0; i < numTreads; i++) {
      const sx = bottomX + (i + 0.5) * stepRun;
      const topY = courtFloorY + (i + 1) * stepH;
      addMesh(groups.ground, treadGeo, palette.stone, sx, topY - stepH / 2, stairCenterZ);
      const underH = topY - stepH - courtFloorY;
      if (underH > 0.02) {
        addMesh(
          groups.ground,
          trackGeo(new THREE.BoxGeometry(stepRun, underH, stairD - 0.1)),
          palette.stoneDark,
          sx,
          courtFloorY + underH / 2,
          stairCenterZ
        );
      }
    }

    // Sloped masonry stair parapet wall & stone coping handrail along front outer edge
    const railStartY = courtFloorY + stepH + balH;
    const railEndY = baseY + balH;
    const parapetShape = new THREE.Shape();
    parapetShape.moveTo(bottomX, courtFloorY);
    parapetShape.lineTo(landingLeftX, courtFloorY);
    parapetShape.lineTo(landingLeftX, railEndY);
    parapetShape.lineTo(bottomX, railStartY);
    parapetShape.closePath();
    const slopedWallGeo = trackGeo(
      new THREE.ExtrudeGeometry(parapetShape, { depth: 0.2, bevelEnabled: false })
    );
    slopedWallGeo.translate(0, 0, -0.1);
    addMesh(groups.ground, slopedWallGeo, palette.stone, 0, 0, landOuterZ);

    const dxSlope = landingLeftX - bottomX;
    const dySlope = railEndY - railStartY;
    const slopeLen = Math.hypot(dxSlope, dySlope) + 0.12;
    const slopeAngle = Math.atan2(dySlope, dxSlope);
    addMesh(
      groups.ground,
      trackGeo(new THREE.BoxGeometry(slopeLen, 0.12, 0.26)),
      palette.stoneDark,
      (bottomX + landingLeftX) / 2,
      (railStartY + railEndY) / 2 + 0.02,
      landOuterZ,
      0,
      0,
      slopeAngle
    );

    // Bottom stair newel post at courtyard arrival
    const newelH = stepH + balH + 0.18;
    addMesh(
      groups.ground,
      trackGeo(new THREE.BoxGeometry(0.32, newelH, 0.32)),
      palette.stone,
      bottomX - 0.12,
      courtFloorY + newelH / 2,
      landOuterZ
    );
  }

  // 3. MAIN LIVING LEVEL WALLS, TILE FLOOR & HANGING BRASS LANTERN
  addMesh(groups.walls, trackGeo(new THREE.BoxGeometry(totalW - tw * 0.5, 0.08, totalD - tw * 0.5)), palette.tileFloor, 0, baseY + 0.04, 0);

  addMesh(groups.walls, trackGeo(new THREE.BoxGeometry(W, 1.0, tw)), palette.stone, 0, baseY + 0.5, -D / 2 - tw / 2);
  addMesh(
    groups.walls,
    trackGeo(createArchPanelGeo(W, H - 1.0, 1.35, 1.4, 0.65, tw)),
    palette.stone,
    0,
    baseY + 1.0,
    -D / 2 - tw / 2
  );
  addAblaqVoussoirs(groups.walls, 0, baseY + 1.0, -D / 2 - tw / 2, 1.35, 1.4, 0.65, tw);
  addMesh(groups.walls, trackGeo(new THREE.BoxGeometry(1.3, 1.9, 0.06)), palette.glass, 0, baseY + 1.95, -D / 2 - tw / 2);
  addMesh(groups.walls, trackGeo(new THREE.BoxGeometry(1.3, 1.9, 0.09)), palette.wood, 0, baseY + 1.95, -D / 2 - tw / 2 + 0.06);

  const rearSillGeo = trackGeo(new THREE.BoxGeometry(sideW + tw * 2, 1.0, tw));
  const rearArchGeo = trackGeo(createArchPanelGeo(sideW + tw * 2, H - 1.0, 1.15, 1.3, 0.5, tw));
  const rearMashGeo = trackGeo(new THREE.BoxGeometry(1.1, 1.7, 0.08));
  const outerSillGeo = trackGeo(new THREE.BoxGeometry(tw, 1.0, D));
  const outerArchGeo = trackGeo(createArchPanelGeo(D, H - 1.0, 1.3, 1.4, 0.6, tw));
  const outerMashGeo = trackGeo(new THREE.BoxGeometry(0.08, 1.7, 1.25));
  const intWallGeo = trackGeo(createArchPanelGeo(D, H, 1.25, 2.0, 0.6, tw));
  const intDoorGeo = trackGeo(new THREE.BoxGeometry(0.08, 2.1, 1.1));

  for (const dir of [-1, 1] as const) {
    const cx = dir * (W / 2 + tw + sideW / 2);
    addMesh(groups.walls, rearSillGeo, palette.stone, cx, baseY + 0.5, -D / 2 - tw / 2);
    addMesh(groups.walls, rearArchGeo, palette.stone, cx, baseY + 1.0, -D / 2 - tw / 2);
    addMesh(groups.walls, rearMashGeo, palette.wood, cx, baseY + 1.85, -D / 2 - tw / 2);

    const wx = dir * (totalW / 2 - tw / 2);
    addMesh(groups.walls, outerSillGeo, palette.stone, wx, baseY + 0.5, 0);
    addMesh(groups.walls, outerArchGeo, palette.stone, wx, baseY + 1.0, 0, 0, Math.PI / 2, 0);
    addMesh(groups.walls, outerMashGeo, palette.wood, wx, baseY + 1.85, 0);

    const ix = dir * (W / 2 + tw / 2);
    addMesh(groups.walls, intWallGeo, palette.stone, ix, baseY, 0, 0, Math.PI / 2, 0);
    addMesh(groups.walls, intDoorGeo, palette.wood, ix - dir * 0.15, baseY + 1.05, 0.35, 0, dir * 0.35, 0);
  }

  const lantY = baseY + H * 0.68;
  addMesh(groups.walls, trackGeo(new THREE.CylinderGeometry(0.015, 0.015, H * 0.32, 6)), palette.brass, 0, lantY + H * 0.16, 0.4);
  addMesh(groups.walls, trackGeo(new THREE.CylinderGeometry(0.14, 0.09, 0.32, 6)), palette.lanternGlow, 0, lantY, 0.4);
  addMesh(groups.walls, trackGeo(new THREE.ConeGeometry(0.18, 0.15, 6)), palette.brass, 0, lantY + 0.21, 0.4);
  const lanternPosition = new THREE.Vector3(0, lantY, 0.4);

  // 4. TRIPLE-ARCH FACADE WITH ABLAQ VOUSSOIRS & MARBLE COLUMNS
  const facadeZ = D / 2 + tw / 2;
  const colSpan = W / 3;
  addTurnedColumn(groups.arcade, -colSpan / 2, baseY, facadeZ, colH);
  addTurnedColumn(groups.arcade, colSpan / 2, baseY, facadeZ, colH);

  [-colSpan, 0, colSpan].forEach((ax, idx) => {
    const aw = idx === 1 ? colSpan - 0.26 : colSpan - 0.28;
    const archPanel = trackGeo(createArchPanelGeo(colSpan, H, aw, colH, archRise, tw * 0.72));
    addMesh(groups.arcade, archPanel, palette.stone, ax, baseY, facadeZ);
    addAblaqVoussoirs(groups.arcade, ax, baseY, facadeZ, aw, colH, archRise, tw * 0.72);
  });

  const oculusY = baseY + colH + archRise + (H - (colH + archRise)) * 0.48;
  if (oculusY + 0.3 < baseY + H) {
    addMesh(groups.arcade, trackGeo(new THREE.TorusGeometry(0.3, 0.065, 10, 24)), palette.ablaqRed, 0, oculusY, facadeZ + tw * 0.36);
    addMesh(groups.arcade, trackGeo(new THREE.TorusGeometry(0.22, 0.03, 8, 8)), palette.brass, 0, oculusY, facadeZ + tw * 0.37);
    const barGeo = trackGeo(new THREE.BoxGeometry(0.42, 0.035, 0.04));
    addMesh(groups.arcade, barGeo, palette.brass, 0, oculusY, facadeZ + tw * 0.37, 0, 0, Math.PI / 4);
    addMesh(groups.arcade, barGeo, palette.brass, 0, oculusY, facadeZ + tw * 0.37, 0, 0, -Math.PI / 4);
  }

  const winW = Math.min(1.6, sideW * 0.54);
  const sideFrontSillGeo = trackGeo(new THREE.BoxGeometry(sideW + tw * 2, 0.95, tw));
  const sideFrontArchGeo = trackGeo(createArchPanelGeo(sideW + tw * 2, H - 0.95, winW, 1.45, 0.6, tw));
  const sideSillTrimGeo = trackGeo(new THREE.BoxGeometry(winW + 0.35, 0.12, tw + 0.18));
  const mullionGeo = trackGeo(new THREE.CylinderGeometry(0.06, 0.07, 1.75, 12));
  const sideGlassGeo = trackGeo(new THREE.BoxGeometry(winW - 0.05, 1.75, 0.05));
  const sideWoodGeo = trackGeo(new THREE.BoxGeometry(winW - 0.05, 1.55, 0.07));

  for (const dir of [-1, 1] as const) {
    const sx = dir * (W / 2 + tw + sideW / 2);
    addMesh(groups.arcade, sideFrontSillGeo, palette.stone, sx, baseY + 0.475, facadeZ);
    addMesh(groups.arcade, sideFrontArchGeo, palette.stone, sx, baseY + 0.95, facadeZ);
    addAblaqVoussoirs(groups.arcade, sx, baseY + 0.95, facadeZ, winW, 1.45, 0.6, tw);
    addMesh(groups.arcade, sideSillTrimGeo, palette.stoneDark, sx, baseY + 0.95, facadeZ + 0.05);
    addMesh(groups.arcade, mullionGeo, palette.marble, sx, baseY + 1.82, facadeZ + 0.08);
    addMesh(groups.arcade, sideGlassGeo, palette.glass, sx, baseY + 1.82, facadeZ - 0.12);
    addMesh(groups.arcade, sideWoodGeo, palette.wood, sx, baseY + 1.72, facadeZ - 0.05);
  }

  // 5. POINTED CROSS-VAULTS
  const vaultThick = 0.24;
  addMesh(groups.vaults, trackGeo(createGroinVaultGeo(W, D, vaultRise, vaultThick)), palette.stone, 0, vaultSpringY, 0);
  const vSideGeo = trackGeo(createGroinVaultGeo(sideW, D, vaultRise * 0.92, vaultThick));
  addMesh(groups.vaults, vSideGeo, palette.stone, -W / 2 - tw - sideW / 2, vaultSpringY, 0);
  addMesh(groups.vaults, vSideGeo, palette.stone, W / 2 + tw + sideW / 2, vaultSpringY, 0);
  addMesh(groups.vaults, trackGeo(new THREE.BoxGeometry(totalW, 0.18, totalD)), palette.stoneDark, 0, baseY + H + 0.12, 0);

  // 6. ROOF SYSTEM (FLAT PARAPET VS MARSEILLE TILES)
  const roofBaseY = baseY + H + 0.22;
  addMesh(groups.roof, trackGeo(new THREE.BoxGeometry(totalW + 0.38, 0.18, totalD + 0.38)), palette.stoneDark, 0, roofBaseY - 0.04, 0);

  if (params.roofType === 'flat') {
    const pH = 0.8;
    addMesh(groups.roof, trackGeo(new THREE.PlaneGeometry(totalW - 0.4, pH)), palette.parapet, 0, roofBaseY + pH / 2, totalD / 2 - 0.12);
    addMesh(groups.roof, trackGeo(new THREE.BoxGeometry(totalW, 0.12, 0.26)), palette.stone, 0, roofBaseY + pH, totalD / 2 - 0.12);
    addMesh(groups.roof, trackGeo(new THREE.BoxGeometry(totalW, pH, 0.28)), palette.stone, 0, roofBaseY + pH / 2, -totalD / 2 + 0.14);
    const sideParGeo = trackGeo(new THREE.BoxGeometry(0.28, pH, totalD));
    addMesh(groups.roof, sideParGeo, palette.stone, -totalW / 2 + 0.14, roofBaseY + pH / 2, 0);
    addMesh(groups.roof, sideParGeo, palette.stone, totalW / 2 - 0.14, roofBaseY + pH / 2, 0);

    const pierGeo = trackGeo(new THREE.BoxGeometry(0.36, pH + 0.16, 0.36));
    [-totalW / 2 + 0.15, -W / 2 - tw / 2, W / 2 + tw / 2, totalW / 2 - 0.15].forEach((px) => {
      addMesh(groups.roof, pierGeo, palette.stone, px, roofBaseY + (pH + 0.16) / 2, totalD / 2 - 0.14);
    });
    const spoutGeo = trackGeo(new THREE.BoxGeometry(0.22, 0.14, 0.72));
    [-W / 2, W / 2].forEach((gx) => {
      addMesh(groups.roof, spoutGeo, palette.stoneDark, gx, roofBaseY + 0.1, totalD / 2 + 0.22);
    });
  } else {
    const roofH = 2.15;
    const rw = totalW + 0.75;
    const rd = totalD + 0.75;
    const ridgeW = Math.max(2.0, rw - rd * 0.75);
    addMesh(groups.roof, trackGeo(createHipRoofGeo(rw, rd, ridgeW, roofH)), palette.roof, 0, roofBaseY, 0);
    addMesh(groups.roof, trackGeo(new THREE.BoxGeometry(rw, 0.16, rd)), palette.wood, 0, roofBaseY - 0.04, 0);
  }

  const annoAnchors: AnnoAnchor[] = [
    {
      id: 'triple-arch',
      type: 'mat',
      title: 'שלוש הקשתות ואבני אבלק',
      arab: 'العقود الثلاثية وأحجار الأبلق',
      desc: 'חזית הליוואן הלבנטינית המזוהה ביותר: שלוש קשתות מחודדות מוקפות באבני אבלק (אבן אדומה ולבנה לסירוגין), הנישאות על שני עמודי שיש חרוטים.',
      group: 'arcade',
      pos: new THREE.Vector3(0, baseY + colH + 0.55, facadeZ + 0.45),
    },
    {
      id: 'cross-vault',
      type: 'mat',
      title: 'קמרון צולב (Cross-Vault)',
      arab: 'العقد المتصالب',
      desc: 'תקרת אבן קשתית מהצטלבות שני קמרונות, המעבירה עומסים לפינות ויוצרת חלל אוורירי וקריר בקיץ.',
      group: 'vaults',
      pos: new THREE.Vector3(-W * 0.2, vaultSpringY + vaultRise + 0.3, -D * 0.18),
    },
    {
      id: 'rubble-wall',
      type: 'mat',
      title: 'קיר דבש מאבן גיר ירושלמית',
      arab: 'جدار الدبش المزدوج',
      desc: `קירות בעובי ${(tw * 100).toFixed(0)} ס"מ הבנויים משני נדבכי אבן גיר מסותתת (טובזה) עם מילוי אבני שדה וטיט סיד – מסה תרמית לבידוד פסיבי.`,
      group: 'walls',
      pos: new THREE.Vector3(-totalW / 2 + tw / 2, baseY + H * 0.55, -D * 0.15),
    },
    {
      id: 'carpet-tiles',
      type: 'mat',
      title: 'מרצפות שטיח ומשרבייה',
      arab: 'بلاط السجادة والمشربية',
      desc: 'ריצוף אריחי מלט מצוירים ביד בדגם ערבסקה, יחד עם סורגי עץ משרבייה המסננים אור שמש ישיר ושומרים על פרטיות.',
      group: 'walls',
      pos: new THREE.Vector3(W * 0.65, baseY + 0.3, 1.3),
    },
    {
      id: 'roof-system',
      type: 'mat',
      title: params.roofType === 'flat' ? 'גג סאטח ומעקה סבכה' : 'גג רעפי מרסיי',
      arab: params.roofType === 'flat' ? 'السطح والدرابزين المفرغ' : 'سقف القرميد الأحمر',
      desc:
        params.roofType === 'flat'
          ? 'גג שטוח עם מרזבי אבן להובלת מי גשמים לבאר שבחצר, מוקף מעקה אבן וחרס מנוקב.'
          : 'גג רעפי חרס אדומים שיובאו מנמל מרסיי מסוף המאה ה-19 ויצרו שפה משולבת בעיר הלבנטינית.',
      group: 'roof',
      pos: new THREE.Vector3(totalW * 0.34, roofBaseY + (params.roofType === 'flat' ? 0.9 : 1.55), -D * 0.25),
    },
    {
      id: 'courtyard-access',
      type: 'mat',
      title: params.stories === 2 ? 'דרג חיצוני ומעקה סבכה' : 'באר מים, חאביה והחוש',
      arab: params.stories === 2 ? 'الدرج الخارجي والدرابزين' : 'خرزة البئر والحوش',
      desc:
        params.stories === 2
          ? 'גרם המדרגות החיצוני מאבן מסותתת, העולה מחצר החוש במקביל לחזית על גבי קשת תמך אל פתח הכניסה במרפסת קומת המגורים.'
          : 'באר איסוף מי גשמים, כדי חרס (חאביה) לצינון מים וחצר אבן מרוצפת בצל עץ הזית.',
      group: params.stories === 2 ? 'ground' : 'site',
      pos: new THREE.Vector3(
        params.stories === 2 ? (stair.bottomX + stair.landingLeftX) / 2 : -totalW * 0.32,
        params.stories === 2 ? stair.courtFloorY + baseY * 0.55 : 0.9,
        params.stories === 2 ? stair.stairCenterZ : stair.balcFrontZ + 1.35
      ),
    },
    {
      id: 'dim-w',
      type: 'dim',
      title: `W ${W.toFixed(2)}m`,
      group: 'arcade',
      pos: new THREE.Vector3(0, baseY + 0.15, facadeZ + 2.1),
    },
    {
      id: 'dim-h',
      type: 'dim',
      title: `H ${H.toFixed(2)}m`,
      group: 'walls',
      pos: new THREE.Vector3(totalW / 2 + 0.65, baseY + H / 2, facadeZ),
    },
    {
      id: 'dim-d',
      type: 'dim',
      title: `D ${D.toFixed(1)}m`,
      group: 'walls',
      pos: new THREE.Vector3(-totalW / 2 - 0.75, baseY + 0.6, 0.9),
    },
    {
      id: 'dim-tw',
      type: 'dim',
      title: `T ${tw.toFixed(2)}m`,
      group: 'walls',
      pos: new THREE.Vector3(W / 2 + tw / 2, baseY + H + 0.1, -D * 0.38),
    },
  ];

  return {
    groups,
    annoAnchors,
    lanternPosition,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      edgeGeometries.forEach((g) => g.dispose());
      allMaterials.forEach((m) => m.dispose());
    },
  };
}
