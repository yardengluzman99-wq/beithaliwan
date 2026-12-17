import type { LiwanExample } from '../data/liwanArchive';

export type ViewMode = '3d' | 'plan' | 'secA' | 'secB' | 'elev';
export type RenderMode = 'realistic' | 'blueprint';
export type SunTime = 'noon' | 'sunset' | 'night';

export type LayerKey = 'roof' | 'vaults' | 'arcade' | 'walls' | 'ground' | 'site';

export interface LiwanParams {
  liwanW: number;
  depth: number;
  height: number;
  wallT: number;
  stories: 1 | 2;
  roofType: 'flat' | 'tile';
  explode: number;
  renderMode: RenderMode;
  sunTime: SunTime;
  viewMode: ViewMode;
  showMatAnno: boolean;
  showDimAnno: boolean;
  layers: Record<LayerKey, boolean>;
}

export interface LiwanMetrics {
  sideW: number;
  totalW: number;
  totalD: number;
  floorArea: number;
  gfH: number;
  slabT: number;
  baseY: number;
  archSpan: number;
  colH: number;
  archRise: number;
  vaultSpringY: number;
  vaultRise: number;
  hwRatio: number;
  isProportionallyCanonical: boolean;
}

export interface ExplodeOffsets {
  site: [number, number, number];
  ground: [number, number, number];
  walls: [number, number, number];
  arcade: [number, number, number];
  vaults: [number, number, number];
  roof: [number, number, number];
}

export const DEFAULT_LIWAN_PARAMS: LiwanParams = {
  liwanW: 4.4,
  depth: 7.6,
  height: 4.5,
  wallT: 0.75,
  stories: 2,
  roofType: 'flat',
  explode: 0,
  renderMode: 'realistic',
  sunTime: 'sunset',
  viewMode: '3d',
  showMatAnno: false,
  showDimAnno: false,
  layers: {
    roof: true,
    vaults: true,
    arcade: true,
    walls: true,
    ground: true,
    site: true,
  },
};

export function calculateLiwanMetrics(
  params: Pick<LiwanParams, 'liwanW' | 'depth' | 'height' | 'wallT' | 'stories'>
): LiwanMetrics {
  const W = params.liwanW;
  const sideW = Number((W * 0.88).toFixed(2));
  const D = params.depth;
  const H = params.height;
  const tw = params.wallT;

  const totalW = Number((W + 2 * sideW + 4 * tw).toFixed(2));
  const totalD = Number((D + 2 * tw).toFixed(2));
  const floorArea = Math.round(totalW * totalD);

  const gfH = params.stories === 2 ? 3.2 : 0.65;
  const slabT = params.stories === 2 ? 0.42 : 0;
  const baseY = Number((gfH + slabT).toFixed(2));

  // Triple-arch canonical proportions (1/3 span minus column/pier allowance)
  const archSpan = Number(((W - 0.5) / 3).toFixed(2));
  const colH = Number((H * 0.56).toFixed(2));
  const archRise = Number((H * 0.24).toFixed(2));

  const vaultSpringY = Number((baseY + H * 0.66).toFixed(2));
  const vaultRise = Number((H * 0.34).toFixed(2));
  const hwRatio = Number((H / W).toFixed(2));

  // Canonical Levantine ratio check: height-to-width between 0.72 and 1.35, wall >= 0.45m
  const isProportionallyCanonical =
    hwRatio >= 0.72 && hwRatio <= 1.35 && tw >= 0.45 && D >= W * 1.25;

  return {
    sideW,
    totalW,
    totalD,
    floorArea,
    gfH,
    slabT,
    baseY,
    archSpan,
    colH,
    archRise,
    vaultSpringY,
    vaultRise,
    hwRatio,
    isProportionallyCanonical,
  };
}

export function computeExplodeOffsets(explodePercent: number): ExplodeOffsets {
  const e = Math.max(0, Math.min(100, explodePercent)) / 100;
  return {
    site: [0, 0, 0],
    ground: [0, Number((e * 0.35).toFixed(3)), 0],
    walls: [0, Number((e * 1.9).toFixed(3)), Number((-e * 0.6).toFixed(3))],
    arcade: [0, Number((e * 2.1).toFixed(3)), Number((e * 3.5).toFixed(3))],
    vaults: [0, Number((e * 4.7).toFixed(3)), 0],
    roof: [0, Number((e * 7.4).toFixed(3)), 0],
  };
}

export function filterArchiveExamples(
  examples: LiwanExample[],
  query: string,
  region: string
): LiwanExample[] {
  const q = query.trim().toLowerCase();
  return examples.filter((ex) => {
    const regionOk = region === 'all' || ex.region === region;
    if (!regionOk) return false;
    if (!q) return true;
    return (
      ex.name.toLowerCase().includes(q) ||
      ex.arabName.toLowerCase().includes(q) ||
      ex.loc.toLowerCase().includes(q) ||
      ex.desc.toLowerCase().includes(q)
    );
  });
}

export interface StairLayout {
  courtW: number;
  courtD: number;
  courtFloorY: number;
  frontWallZ: number;
  balcD: number;
  balcFrontZ: number;
  stairD: number;
  stairFrontZ: number;
  stairCenterZ: number;
  landingW: number;
  landingLeftX: number;
  landingRightX: number;
  landingCenterX: number;
  numRisers: number;
  numTreads: number;
  stepH: number;
  stepRun: number;
  bottomX: number;
}

export function computeStairLayout(totalW: number, totalD: number, baseY: number): StairLayout {
  const courtW = Number((totalW + 7.5).toFixed(3));
  const courtD = Number((totalD + 8.5).toFixed(3));
  const courtFloorY = 0.16;
  const frontWallZ = Number((1.3 + courtD / 2 - 0.22).toFixed(3));

  const balcD = 2.1;
  const balcFrontZ = Number((totalD / 2 + balcD).toFixed(3));

  const stairD = 1.45;
  const stairFrontZ = Number((balcFrontZ + stairD).toFixed(3));
  const stairCenterZ = Number((balcFrontZ + stairD / 2).toFixed(3));

  const landingW = 1.55;
  const landingRightX = Number((totalW / 2 - 0.05).toFixed(3));
  const landingLeftX = Number((landingRightX - landingW).toFixed(3));
  const landingCenterX = Number(((landingLeftX + landingRightX) / 2).toFixed(3));

  const numRisers = 14;
  const numTreads = numRisers - 1;
  const stepH = Number(((baseY - courtFloorY) / numRisers).toFixed(4));
  const stepRun = Number(Math.min(0.32, Math.max(0.25, (landingLeftX - 0.55) / numTreads)).toFixed(4));
  const bottomX = Number((landingLeftX - numTreads * stepRun).toFixed(4));

  return {
    courtW,
    courtD,
    courtFloorY,
    frontWallZ,
    balcD,
    balcFrontZ,
    stairD,
    stairFrontZ,
    stairCenterZ,
    landingW,
    landingLeftX,
    landingRightX,
    landingCenterX,
    numRisers,
    numTreads,
    stepH,
    stepRun,
    bottomX,
  };
}

