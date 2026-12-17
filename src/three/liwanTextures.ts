import * as THREE from 'three';

export interface LiwanTextureSet {
  texStone: THREE.CanvasTexture;
  texStoneBump: THREE.CanvasTexture;
  texRedStone: THREE.CanvasTexture;
  texTile: THREE.CanvasTexture;
  texMash: THREE.CanvasTexture;
  texParapet: THREE.CanvasTexture;
  texRoof: THREE.CanvasTexture;
  texCourt: THREE.CanvasTexture;
  dispose: () => void;
}

function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createLiwanTextures(maxAnisotropy: number): LiwanTextureSet {
  const rand = makeRng(1926);

  // 1. Jerusalem Honey Limestone + Chiselled Bossage Bump Map (512x512)
  const cDiff = document.createElement('canvas');
  cDiff.width = 512;
  cDiff.height = 512;
  const cBump = document.createElement('canvas');
  cBump.width = 512;
  cBump.height = 512;
  const dCtx = cDiff.getContext('2d')!;
  const bCtx = cBump.getContext('2d')!;

  dCtx.fillStyle = '#9D8667';
  dCtx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = '#2E2E2E';
  bCtx.fillRect(0, 0, 512, 512);

  const rows = 9;
  const cols = 4;
  const rh = 512 / rows;
  const cw = 512 / cols;

  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw / 2);
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + off;
      const y = r * rh;
      const v = 196 + Math.floor(rand() * 24);
      const warm = Math.floor(rand() * 14);
      dCtx.fillStyle = `rgb(${v + warm}, ${v - 12}, ${v - 38})`;
      dCtx.fillRect(x + 2.5, y + 2.5, cw - 5, rh - 5);

      bCtx.fillStyle = '#B5B5B5';
      bCtx.fillRect(x + 2.5, y + 2.5, cw - 5, rh - 5);
      bCtx.fillStyle = '#E0E0E0';
      bCtx.fillRect(x + 7, y + 7, cw - 14, rh - 14);

      for (let k = 0; k < 45; k++) {
        const px = x + 4 + rand() * (cw - 8);
        const py = y + 4 + rand() * (rh - 8);
        dCtx.fillStyle = rand() > 0.5 ? 'rgba(95,70,45,0.16)' : 'rgba(255,245,225,0.18)';
        dCtx.fillRect(px, py, 2.5, 2);
        bCtx.fillStyle = 'rgba(130,130,130,0.4)';
        bCtx.fillRect(px, py, 2.5, 2);
      }
    }
  }

  const texStone = new THREE.CanvasTexture(cDiff);
  const texStoneBump = new THREE.CanvasTexture(cBump);
  texStone.colorSpace = THREE.SRGBColorSpace;
  [texStone, texStoneBump].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2.4, 2.0);
    t.anisotropy = maxAnisotropy;
  });

  // 2. Rose-Terracotta Ablaq Stone
  const cRed = document.createElement('canvas');
  cRed.width = 256;
  cRed.height = 256;
  const rCtx = cRed.getContext('2d')!;
  rCtx.fillStyle = '#A8563E';
  rCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 400; i++) {
    rCtx.fillStyle = rand() > 0.5 ? 'rgba(70,25,15,0.18)' : 'rgba(235,175,145,0.16)';
    rCtx.fillRect(rand() * 256, rand() * 256, 3, 2);
  }
  const texRedStone = new THREE.CanvasTexture(cRed);
  texRedStone.colorSpace = THREE.SRGBColorSpace;
  texRedStone.anisotropy = maxAnisotropy;

  // 3. Ottoman Carpet Tile Floor
  const cTile = document.createElement('canvas');
  cTile.width = 256;
  cTile.height = 256;
  const tCtx = cTile.getContext('2d')!;
  tCtx.fillStyle = '#EADBC2';
  tCtx.fillRect(0, 0, 256, 256);
  tCtx.strokeStyle = '#3B2518';
  tCtx.lineWidth = 7;
  tCtx.strokeRect(7, 7, 242, 242);
  tCtx.save();
  tCtx.translate(128, 128);
  for (let i = 0; i < 4; i++) {
    tCtx.rotate(Math.PI / 4);
    tCtx.fillStyle = i % 2 === 0 ? '#243C54' : '#963E26';
    tCtx.fillRect(-52, -52, 104, 104);
  }
  tCtx.fillStyle = '#C9963B';
  tCtx.beginPath();
  tCtx.arc(0, 0, 26, 0, Math.PI * 2);
  tCtx.fill();
  tCtx.fillStyle = '#EADBC2';
  tCtx.beginPath();
  tCtx.arc(0, 0, 12, 0, Math.PI * 2);
  tCtx.fill();
  tCtx.restore();
  const texTile = new THREE.CanvasTexture(cTile);
  texTile.colorSpace = THREE.SRGBColorSpace;
  texTile.wrapS = THREE.RepeatWrapping;
  texTile.wrapT = THREE.RepeatWrapping;
  texTile.repeat.set(9, 7);
  texTile.anisotropy = maxAnisotropy;

  // 4. Mashrabiya Carved Cedar Lattice
  const cMash = document.createElement('canvas');
  cMash.width = 256;
  cMash.height = 256;
  const mCtx = cMash.getContext('2d')!;
  mCtx.fillStyle = '#361E11';
  mCtx.fillRect(0, 0, 256, 256);
  mCtx.strokeStyle = '#5C3822';
  mCtx.lineWidth = 8;
  for (let i = -256; i < 512; i += 28) {
    mCtx.beginPath();
    mCtx.moveTo(i, 0);
    mCtx.lineTo(i + 256, 256);
    mCtx.stroke();
    mCtx.beginPath();
    mCtx.moveTo(i, 256);
    mCtx.lineTo(i + 256, 0);
    mCtx.stroke();
  }
  mCtx.strokeStyle = '#2B170D';
  mCtx.lineWidth = 14;
  mCtx.strokeRect(0, 0, 256, 256);
  const texMash = new THREE.CanvasTexture(cMash);
  texMash.colorSpace = THREE.SRGBColorSpace;
  texMash.anisotropy = maxAnisotropy;

  // 5. Pierced Terracotta Parapet Screen
  const cPar = document.createElement('canvas');
  cPar.width = 128;
  cPar.height = 128;
  const pCtx = cPar.getContext('2d')!;
  pCtx.clearRect(0, 0, 128, 128);
  pCtx.fillStyle = '#D5BC96';
  pCtx.fillRect(0, 0, 128, 18);
  pCtx.fillRect(0, 110, 128, 18);
  pCtx.fillRect(0, 0, 18, 128);
  pCtx.fillRect(110, 0, 18, 128);
  pCtx.strokeStyle = '#C98A63';
  pCtx.lineWidth = 14;
  pCtx.beginPath();
  pCtx.moveTo(14, 14);
  pCtx.lineTo(114, 114);
  pCtx.stroke();
  pCtx.beginPath();
  pCtx.moveTo(114, 14);
  pCtx.lineTo(14, 114);
  pCtx.stroke();
  pCtx.strokeStyle = '#D5BC96';
  pCtx.lineWidth = 10;
  pCtx.beginPath();
  pCtx.arc(64, 64, 26, 0, Math.PI * 2);
  pCtx.stroke();
  const texParapet = new THREE.CanvasTexture(cPar);
  texParapet.colorSpace = THREE.SRGBColorSpace;
  texParapet.wrapS = THREE.RepeatWrapping;
  texParapet.wrapT = THREE.RepeatWrapping;
  texParapet.repeat.set(6, 1);
  texParapet.anisotropy = maxAnisotropy;

  // 6. Marseille Terracotta Roof Tiles
  const cRoof = document.createElement('canvas');
  cRoof.width = 256;
  cRoof.height = 256;
  const rfCtx = cRoof.getContext('2d')!;
  rfCtx.fillStyle = '#9C3E24';
  rfCtx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 28) {
    const g = rfCtx.createLinearGradient(x, 0, x + 28, 0);
    g.addColorStop(0, '#6E2714');
    g.addColorStop(0.45, '#BA5032');
    g.addColorStop(1, '#6E2714');
    rfCtx.fillStyle = g;
    rfCtx.fillRect(x, 0, 28, 256);
  }
  for (let y = 0; y < 256; y += 38) {
    rfCtx.fillStyle = 'rgba(35,10,4,0.34)';
    rfCtx.fillRect(0, y, 256, 4);
  }
  const texRoof = new THREE.CanvasTexture(cRoof);
  texRoof.colorSpace = THREE.SRGBColorSpace;
  texRoof.wrapS = THREE.RepeatWrapping;
  texRoof.wrapT = THREE.RepeatWrapping;
  texRoof.repeat.set(6, 3);
  texRoof.anisotropy = maxAnisotropy;

  // 7. Courtyard Flagstone
  const cCourt = document.createElement('canvas');
  cCourt.width = 512;
  cCourt.height = 512;
  const ctCtx = cCourt.getContext('2d')!;
  ctCtx.fillStyle = '#8F7D63';
  ctCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    for (let x = 0; x < 512; x += 64) {
      const s = 185 + Math.floor(rand() * 24);
      ctCtx.fillStyle = `rgb(${s}, ${s - 16}, ${s - 36})`;
      ctCtx.fillRect(x + 2, y + 2, 60, 60);
    }
  }
  const texCourt = new THREE.CanvasTexture(cCourt);
  texCourt.colorSpace = THREE.SRGBColorSpace;
  texCourt.wrapS = THREE.RepeatWrapping;
  texCourt.wrapT = THREE.RepeatWrapping;
  texCourt.repeat.set(6, 4);
  texCourt.anisotropy = maxAnisotropy;

  return {
    texStone,
    texStoneBump,
    texRedStone,
    texTile,
    texMash,
    texParapet,
    texRoof,
    texCourt,
    dispose: () => {
      texStone.dispose();
      texStoneBump.dispose();
      texRedStone.dispose();
      texTile.dispose();
      texMash.dispose();
      texParapet.dispose();
      texRoof.dispose();
      texCourt.dispose();
    },
  };
}
