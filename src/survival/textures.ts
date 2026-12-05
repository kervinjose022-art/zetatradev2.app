import * as THREE from 'three';

export interface ProceduralTextureSet {
  groundColor: THREE.CanvasTexture;
  groundBump: THREE.CanvasTexture;
  rustedMetal: THREE.CanvasTexture;
  weatheredConcrete: THREE.CanvasTexture;
  charredWood: THREE.CanvasTexture;
  tacticalCloth: THREE.CanvasTexture;
  ornateArmor: THREE.CanvasTexture;
  armorBump: THREE.CanvasTexture;
  skinDetail: THREE.CanvasTexture;
  hairStrands: THREE.CanvasTexture;
  wingEnergy: THREE.CanvasTexture;
  dispose: () => void;
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const allTextures: THREE.CanvasTexture[] = [];
  const register = (
    tex: THREE.CanvasTexture,
    isColor: boolean,
    repeatX = 1,
    repeatY = 1,
    clamp = false,
  ) => {
    tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
    tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = Math.min(maxAnisotropy, 16);
    if (isColor) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    tex.needsUpdate = true;
    allTextures.push(tex);
    return tex;
  };

  // 1. Cracked Arid Wasteland Ground (Albedo + Bump)
  const [gCanvas, gCtx] = makeCanvas(512);
  const [bCanvas, bCtx] = makeCanvas(512);
  const rng1 = seededRand(4109);
  gCtx.fillStyle = '#9a8064';
  gCtx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 650; i++) {
    const x = rng1() * 512;
    const y = rng1() * 512;
    const r = 4 + rng1() * 26;
    const shade = rng1();
    gCtx.fillStyle =
      shade < 0.35
        ? 'rgba(116, 94, 72, 0.22)'
        : shade < 0.7
          ? 'rgba(176, 150, 118, 0.2)'
          : 'rgba(72, 61, 52, 0.14)';
    gCtx.beginPath();
    gCtx.arc(x, y, r, 0, Math.PI * 2);
    gCtx.fill();

    const bv = Math.floor(110 + shade * 45);
    bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.28)`;
    bCtx.beginPath();
    bCtx.arc(x, y, r * 0.75, 0, Math.PI * 2);
    bCtx.fill();
  }

  gCtx.strokeStyle = 'rgba(42, 34, 28, 0.35)';
  bCtx.strokeStyle = 'rgba(30, 30, 30, 0.58)';
  gCtx.lineWidth = 1.4;
  bCtx.lineWidth = 1.6;
  for (let c = 0; c < 48; c++) {
    let cx = rng1() * 512;
    let cy = rng1() * 512;
    gCtx.beginPath();
    bCtx.beginPath();
    gCtx.moveTo(cx, cy);
    bCtx.moveTo(cx, cy);
    for (let s = 0; s < 5; s++) {
      cx += (rng1() - 0.5) * 48;
      cy += (rng1() - 0.5) * 48;
      gCtx.lineTo(cx, cy);
      bCtx.lineTo(cx, cy);
    }
    gCtx.stroke();
    bCtx.stroke();
  }
  for (let p = 0; p < 1600; p++) {
    const px = rng1() * 512;
    const py = rng1() * 512;
    const sz = 1 + rng1() * 2.2;
    gCtx.fillStyle = rng1() > 0.5 ? 'rgba(208,190,162,0.36)' : 'rgba(56,48,40,0.32)';
    gCtx.fillRect(px, py, sz, sz);
    bCtx.fillStyle = rng1() > 0.5 ? 'rgba(220,220,220,0.48)' : 'rgba(65,65,65,0.48)';
    bCtx.fillRect(px, py, sz, sz);
  }

  const groundColor = register(new THREE.CanvasTexture(gCanvas), true, 36, 36);
  const groundBump = register(new THREE.CanvasTexture(bCanvas), false, 36, 36);

  // 2. Rusted Corrugated Scrap Metal
  const [mCanvas, mCtx] = makeCanvas(256);
  const rng2 = seededRand(8821);
  mCtx.fillStyle = '#5c4b43';
  mCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) {
    const grad = mCtx.createLinearGradient(0, y, 0, y + 16);
    grad.addColorStop(0, '#443934');
    grad.addColorStop(0.5, '#726056');
    grad.addColorStop(1, '#362d29');
    mCtx.fillStyle = grad;
    mCtx.fillRect(0, y, 256, 16);
  }
  for (let i = 0; i < 280; i++) {
    const x = rng2() * 256;
    const y = rng2() * 256;
    const w = 4 + rng2() * 24;
    const h = 3 + rng2() * 14;
    mCtx.fillStyle =
      rng2() < 0.6 ? 'rgba(154, 72, 34, 0.34)' : 'rgba(115, 120, 126, 0.25)';
    mCtx.fillRect(x, y, w, h);
  }
  const rustedMetal = register(new THREE.CanvasTexture(mCanvas), true, 2, 2);

  // 3. Weathered Cracked Concrete
  const [cCanvas, cCtx] = makeCanvas(512);
  const rng3 = seededRand(1933);
  cCtx.fillStyle = '#7c7770';
  cCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1100; i++) {
    const v = Math.floor(96 + rng3() * 52);
    cCtx.fillStyle = `rgba(${v},${v - 2},${v - 6},0.28)`;
    cCtx.fillRect(rng3() * 512, rng3() * 512, 4 + rng3() * 14, 4 + rng3() * 14);
  }
  cCtx.strokeStyle = 'rgba(30, 28, 25, 0.45)';
  cCtx.lineWidth = 1.6;
  for (let k = 0; k < 22; k++) {
    let x = rng3() * 512;
    let y = rng3() * 512;
    cCtx.beginPath();
    cCtx.moveTo(x, y);
    for (let s = 0; s < 5; s++) {
      x += (rng3() - 0.5) * 90;
      y += (rng3() - 0.5) * 90;
      cCtx.lineTo(x, y);
    }
    cCtx.stroke();
  }
  const weatheredConcrete = register(new THREE.CanvasTexture(cCanvas), true, 2, 2);

  // 4. Charred Deadwood Bark
  const [wCanvas, wCtx] = makeCanvas(256);
  const rng4 = seededRand(5527);
  wCtx.fillStyle = '#47372b';
  wCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 160; i++) {
    const x = rng4() * 256;
    const w = 2 + rng4() * 5;
    wCtx.fillStyle = rng4() > 0.45 ? 'rgba(31, 22, 16, 0.55)' : 'rgba(98, 76, 56, 0.35)';
    wCtx.fillRect(x, 0, w, 256);
  }
  const charredWood = register(new THREE.CanvasTexture(wCanvas), true, 1, 2);

  // 5. Tactical Worn Cloth / Cape
  const [tCanvas, tCtx] = makeCanvas(256);
  const rng5 = seededRand(7741);
  tCtx.fillStyle = '#928a7e';
  tCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 3) {
    tCtx.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.09)';
    tCtx.fillRect(0, y, 256, 1);
  }
  for (let i = 0; i < 240; i++) {
    tCtx.fillStyle = rng5() > 0.5 ? 'rgba(225,215,200,0.16)' : 'rgba(35,30,25,0.16)';
    tCtx.fillRect(rng5() * 256, rng5() * 256, 6 + rng5() * 14, 6 + rng5() * 14);
  }
  const tacticalCloth = register(new THREE.CanvasTexture(tCanvas), true, 2, 2);

  // 6. HD Ornate MMORPG Steel/Scale Plate Armor Texture + Bump Map
  const [aCanvas, aCtx] = makeCanvas(512);
  const [abCanvas, abCtx] = makeCanvas(512);
  aCtx.fillStyle = '#dcdce2';
  aCtx.fillRect(0, 0, 512, 512);
  abCtx.fillStyle = '#808080';
  abCtx.fillRect(0, 0, 512, 512);

  const aGrad = aCtx.createLinearGradient(0, 0, 512, 512);
  aGrad.addColorStop(0, 'rgba(255,255,255,0.38)');
  aGrad.addColorStop(0.5, 'rgba(135,140,152,0.22)');
  aGrad.addColorStop(1, 'rgba(250,250,255,0.32)');
  aCtx.fillStyle = aGrad;
  aCtx.fillRect(0, 0, 512, 512);

  // Fine brushed steel grain
  const rngArmor = seededRand(6143);
  for (let i = 0; i < 650; i++) {
    const y = rngArmor() * 512;
    const x = rngArmor() * 512;
    const len = 18 + rngArmor() * 64;
    aCtx.fillStyle = rngArmor() > 0.5 ? 'rgba(255,255,255,0.09)' : 'rgba(25,28,36,0.09)';
    aCtx.fillRect(x, y, len, 1.2);
    abCtx.fillStyle = rngArmor() > 0.5 ? 'rgba(165,165,165,0.18)' : 'rgba(95,95,95,0.18)';
    abCtx.fillRect(x, y, len, 1.2);
  }

  aCtx.strokeStyle = 'rgba(25, 25, 32, 0.36)';
  aCtx.lineWidth = 2.4;
  abCtx.strokeStyle = 'rgba(32, 32, 32, 0.68)';
  abCtx.lineWidth = 2.8;
  for (let row = 0; row < 12; row++) {
    const y = row * 44;
    const offset = (row % 2) * 22;
    for (let col = -1; col < 13; col++) {
      aCtx.beginPath();
      aCtx.arc(col * 44 + offset, y, 25, 0.15, Math.PI - 0.15);
      aCtx.stroke();

      abCtx.beginPath();
      abCtx.arc(col * 44 + offset, y, 25, 0.15, Math.PI - 0.15);
      abCtx.stroke();
    }
  }
  aCtx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
  aCtx.lineWidth = 1.6;
  abCtx.strokeStyle = 'rgba(235, 235, 235, 0.65)';
  abCtx.lineWidth = 2.0;
  for (let r = 24; r < 512; r += 96) {
    aCtx.beginPath();
    aCtx.moveTo(0, r);
    aCtx.lineTo(512, r);
    aCtx.stroke();

    abCtx.beginPath();
    abCtx.moveTo(0, r);
    abCtx.lineTo(512, r);
    abCtx.stroke();
  }
  const ornateArmor = register(new THREE.CanvasTexture(aCanvas), true, 2, 2);
  const armorBump = register(new THREE.CanvasTexture(abCanvas), false, 2, 2);

  // 7. Natural Human Skin Micro-Tone & Pore Shading Texture
  const [skCanvas, skCtx] = makeCanvas(256);
  const rngSk = seededRand(9011);
  skCtx.fillStyle = '#f5e8df';
  skCtx.fillRect(0, 0, 256, 256);
  const skGrad = skCtx.createLinearGradient(0, 0, 0, 256);
  skGrad.addColorStop(0, 'rgba(255, 240, 228, 0.25)');
  skGrad.addColorStop(0.55, 'rgba(235, 198, 175, 0.15)');
  skGrad.addColorStop(1, 'rgba(210, 165, 140, 0.22)');
  skCtx.fillStyle = skGrad;
  skCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1200; i++) {
    const x = rngSk() * 256;
    const y = rngSk() * 256;
    skCtx.fillStyle =
      rngSk() > 0.5 ? 'rgba(255, 238, 225, 0.16)' : 'rgba(195, 145, 120, 0.12)';
    skCtx.fillRect(x, y, 1.5, 1.5);
  }
  const skinDetail = register(new THREE.CanvasTexture(skCanvas), true, 1, 1);

  // 8. Fine Stranded Hair Texture
  const [hCanvas, hCtx] = makeCanvas(256);
  const rngHair = seededRand(3119);
  hCtx.fillStyle = '#dedede';
  hCtx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 2) {
    const shade = Math.floor(155 + rngHair() * 95);
    hCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
    hCtx.fillRect(x, 0, 1.4, 256);
  }
  const hairStrands = register(new THREE.CanvasTexture(hCanvas), true, 2, 1);

  // 9. HD MU-Style Translucent Feathered Energy Wing Alpha Texture
  const [wgCanvas, wgCtx] = makeCanvas(512);
  wgCtx.clearRect(0, 0, 512, 512);
  const plumeSpecs = [
    { x1: 28, y1: 240, x2: 488, y2: 52, w: 62 },
    { x1: 28, y1: 260, x2: 460, y2: 144, w: 54 },
    { x1: 28, y1: 284, x2: 410, y2: 240, w: 48 },
    { x1: 28, y1: 310, x2: 348, y2: 336, w: 42 },
    { x1: 28, y1: 336, x2: 272, y2: 430, w: 38 },
  ];
  plumeSpecs.forEach((p, idx) => {
    const grad = wgCtx.createLinearGradient(p.x1, p.y1, p.x2, p.y2);
    grad.addColorStop(0, 'rgba(255,255,255,0.98)');
    grad.addColorStop(0.55, idx === 0 ? 'rgba(255,255,255,0.84)' : 'rgba(255,255,255,0.6)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    wgCtx.strokeStyle = grad;
    wgCtx.lineCap = 'round';
    wgCtx.lineWidth = p.w;
    wgCtx.beginPath();
    wgCtx.moveTo(p.x1, p.y1);
    wgCtx.quadraticCurveTo((p.x1 + p.x2) * 0.55, p.y1 - 48, p.x2, p.y2);
    wgCtx.stroke();
  });
  const wingEnergy = register(new THREE.CanvasTexture(wgCanvas), true, 1, 1, true);

  return {
    groundColor,
    groundBump,
    rustedMetal,
    weatheredConcrete,
    charredWood,
    tacticalCloth,
    ornateArmor,
    armorBump,
    skinDetail,
    hairStrands,
    wingEnergy,
    dispose: () => {
      allTextures.forEach((t) => t.dispose());
    },
  };
}
