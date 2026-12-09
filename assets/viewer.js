import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.05, 100);
camera.position.set(0.35, 3.65, 4.15);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

const pmremGenerator = new THREE.PMREMGenerator(renderer);
scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.74;

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 1.45;
controls.maxDistance = 9.5;
controls.maxPolarAngle = Math.PI * 0.485;
controls.target.set(0.12, 0.2, 0.14);
controls.update();

const hemiLight = new THREE.HemisphereLight(0xFFFDF8, 0xD8CFC2, 0.78);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xFFF6E8, 2.25);
sunLight.position.set(4.5, 6.8, 3.8);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 2048;
sunLight.shadow.mapSize.height = 2048;
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 20;
const shadowExtent = 4.8;
sunLight.shadow.camera.left = -shadowExtent;
sunLight.shadow.camera.right = shadowExtent;
sunLight.shadow.camera.top = shadowExtent;
sunLight.shadow.camera.bottom = -shadowExtent;
sunLight.shadow.bias = -0.0005;
sunLight.shadow.radius = 3.5;
scene.add(sunLight);

const fillLight = new THREE.DirectionalLight(0xE8F0F2, 0.65);
fillLight.position.set(-4.5, 3.2, -3.0);
scene.add(fillLight);

function drawTrackedText(ctx, text, x, y, letterSpacing) {
  const chars = text.split('');
  let totalWidth = 0;
  const widths = chars.map((c) => {
    const w = ctx.measureText(c).width;
    totalWidth += w;
    return w;
  });
  totalWidth += letterSpacing * (chars.length - 1);

  let currentX = x - totalWidth / 2;
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], currentX + widths[i] / 2, y);
    currentX += widths[i] + letterSpacing;
  }
}

function createMatteFilmBumpMap() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const imgData = ctx.createImageData(size, size);
  for (let i = 0; i < imgData.data.length; i += 4) {
    const v = 115 + Math.floor(Math.random() * 26);
    imgData.data[i] = v;
    imgData.data[i + 1] = v;
    imgData.data[i + 2] = v;
    imgData.data[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);

  ctx.strokeStyle = 'rgba(60, 60, 60, 0.35)';
  ctx.lineWidth = 2;
  const margin = size * 0.085;
  for (let x = 0; x < size; x += 6) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, margin);
    ctx.moveTo(x, size - margin);
    ctx.lineTo(x, size);
    ctx.stroke();
  }
  for (let y = 0; y < size; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(margin, y);
    ctx.moveTo(size - margin, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createPouchFrontTexture() {
  const w = 1024;
  const h = 1536;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#EBE7DF';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(0,0,0,0.014)';
  for (let i = 0; i < 4500; i++) {
    ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
  }

  ctx.strokeStyle = 'rgba(0,0,0,0.055)';
  ctx.lineWidth = 4;
  ctx.strokeRect(86, 98, w - 172, h - 196);

  ctx.fillStyle = '#1A1A1A';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = '500 132px Inter, sans-serif';
  drawTrackedText(ctx, 'KOVA', w / 2, h * 0.44, 34);

  ctx.font = '400 34px Inter, sans-serif';
  ctx.fillStyle = '#242424';
  drawTrackedText(ctx, 'CLEAN PROTEIN GEL', w / 2, h * 0.515, 10);

  ctx.font = '500 32px Inter, sans-serif';
  ctx.fillStyle = '#2A2A2A';
  drawTrackedText(ctx, 'VANILLA & RASPBERRY', w / 2, h * 0.745, 7);

  ctx.font = '400 26px Inter, sans-serif';
  ctx.fillStyle = '#4A4A4A';
  drawTrackedText(ctx, 'NET WT. 40g', w / 2, h * 0.79, 5);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createPouchBackTexture() {
  const w = 1024;
  const h = 1536;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#EAE4D8';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(0,0,0,0.055)';
  ctx.lineWidth = 4;
  ctx.strokeRect(86, 98, w - 172, h - 196);

  ctx.fillStyle = '#191919';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = '500 54px Inter, sans-serif';
  drawTrackedText(ctx, 'KOVA', w / 2, h * 0.23, 18);

  ctx.font = '400 24px Inter, sans-serif';
  ctx.fillStyle = '#333333';
  drawTrackedText(ctx, 'CLEAN PROTEIN GEL', w / 2, h * 0.275, 8);

  const bx = 210;
  const by = h * 0.33;
  const bw = w - 420;
  const bh = 310;
  ctx.strokeStyle = 'rgba(25,25,25,0.28)';
  ctx.lineWidth = 3;
  ctx.strokeRect(bx, by, bw, bh);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#191919';
  ctx.font = '600 26px Inter, sans-serif';
  ctx.fillText('NUTRITION FACTS', bx + 28, by + 44);
  ctx.font = '400 21px Inter, sans-serif';
  ctx.fillStyle = '#4A4A4A';
  ctx.fillText('Serving Size: 1 Pouch (40g)', bx + 28, by + 78);

  ctx.fillStyle = 'rgba(25,25,25,0.22)';
  ctx.fillRect(bx + 28, by + 102, bw - 56, 3);

  const rows = [
    ['Protein', '20g'],
    ['Calories', '100'],
    ['Added Sugars', '0g'],
    ['Artificial Sweeteners', '0g']
  ];
  rows.forEach(([label, val], idx) => {
    const ry = by + 142 + idx * 42;
    ctx.textAlign = 'left';
    ctx.fillStyle = idx === 0 ? '#191919' : '#3A3A3A';
    ctx.font = idx === 0 ? '600 24px Inter, sans-serif' : '400 22px Inter, sans-serif';
    ctx.fillText(label, bx + 28, ry);
    ctx.textAlign = 'right';
    ctx.fillText(val, bx + bw - 28, ry);
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#2A2A2A';
  ctx.font = '500 23px Inter, sans-serif';
  drawTrackedText(ctx, 'GUM-FREE · ENZYME-BACKED', w / 2, h * 0.61, 4);
  drawTrackedText(ctx, 'THIRD-PARTY LAB TESTED', w / 2, h * 0.645, 4);

  ctx.fillStyle = '#4A4A4A';
  ctx.font = '400 22px Inter, sans-serif';
  ctx.fillText('Tear along top notch and enjoy directly.', w / 2, h * 0.705);
  ctx.fillText('No water, no shaker, no clumping.', w / 2, h * 0.735);

  ctx.fillStyle = '#191919';
  ctx.font = '500 24px Inter, sans-serif';
  drawTrackedText(ctx, 'KOVA.COM', w / 2, h * 0.8, 7);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createGelTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(size * 0.5, size * 0.5, 20, size * 0.5, size * 0.5, size * 0.6);
  grad.addColorStop(0, '#D95B7A');
  grad.addColorStop(0.65, '#C24263');
  grad.addColorStop(1, '#9E2D4B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 650; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const isVanilla = Math.random() > 0.35;
    ctx.fillStyle = isVanilla ? 'rgba(55, 28, 22, 0.38)' : 'rgba(255, 220, 225, 0.25)';
    ctx.beginPath();
    ctx.arc(x, y, isVanilla ? 0.9 + Math.random() * 1.1 : 1.2 + Math.random() * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTinLidTextures() {
  const size = 1024;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#CFD3D7';
  ctx.fillRect(0, 0, size, size);

  for (let r = 6; r < size * 0.52; r += 2) {
    const alpha = 0.02 + Math.random() * 0.045;
    ctx.strokeStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(80,86,92,${alpha})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = '#1C1E20';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = '500 124px Inter, sans-serif';
  drawTrackedText(ctx, 'KOVA', cx, cy - 42, 32);

  ctx.font = '400 36px Inter, sans-serif';
  ctx.fillStyle = '#2A2D30';
  drawTrackedText(ctx, 'DAILY SUPPLEMENT', cx, cy + 48, 10);

  ctx.font = '400 34px Inter, sans-serif';
  ctx.fillStyle = '#383C40';
  drawTrackedText(ctx, '30g', cx, cy + 178, 6);

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.anisotropy = 8;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 512;
  roughCanvas.height = 512;
  const rCtx = roughCanvas.getContext('2d');
  rCtx.fillStyle = '#4A4A4A';
  rCtx.fillRect(0, 0, 512, 512);
  for (let r = 4; r < 260; r += 2) {
    const g = 55 + Math.floor(Math.random() * 40);
    rCtx.strokeStyle = `rgb(${g},${g},${g})`;
    rCtx.beginPath();
    rCtx.arc(256, 256, r, 0, Math.PI * 2);
    rCtx.stroke();
  }
  const roughTex = new THREE.CanvasTexture(roughCanvas);

  return { colorTex, roughTex };
}

function createBrushedSideTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#CFD3D7';
  ctx.fillRect(0, 0, 512, 256);

  for (let y = 0; y < 256; y += 2) {
    const alpha = 0.03 + Math.random() * 0.06;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(70,75,80,${alpha})`;
    ctx.fillRect(0, y, 512, 1.5);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTravertineTextures() {
  const size = 1024;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  ctx.fillStyle = '#E2D9CB';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#CCCCCC';
  bCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 3) {
    const shade = Math.sin(y * 0.045) * 8 + (Math.random() - 0.5) * 10;
    const r = Math.min(255, Math.max(0, 226 + shade));
    const g = Math.min(255, Math.max(0, 217 + shade));
    const b = Math.min(255, Math.max(0, 203 + shade));
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, y, size, 3);
  }

  for (let i = 0; i < 1600; i++) {
    const px = Math.random() * size;
    const py = Math.random() * size;
    const pw = 2 + Math.random() * 14;
    const ph = 1 + Math.random() * 4.5;
    const dark = 0.08 + Math.random() * 0.18;

    ctx.fillStyle = `rgba(115, 102, 86, ${dark})`;
    ctx.beginPath();
    ctx.ellipse(px, py, pw * 0.5, ph * 0.5, (Math.random() - 0.5) * 0.18, 0, Math.PI * 2);
    ctx.fill();

    bCtx.fillStyle = `rgba(45, 45, 45, ${dark * 2.4})`;
    bCtx.beginPath();
    bCtx.ellipse(px, py, pw * 0.5, ph * 0.5, 0, 0, Math.PI * 2);
    bCtx.fill();
  }

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.wrapS = THREE.RepeatWrapping;
  colorTex.wrapT = THREE.RepeatWrapping;
  colorTex.anisotropy = 8;

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;

  return { colorTex, bumpTex };
}

const { colorTex: travColorTex, bumpTex: travBumpTex } = createTravertineTextures();
const travertineMat = new THREE.MeshStandardMaterial({
  map: travColorTex,
  bumpMap: travBumpTex,
  bumpScale: 0.022,
  roughness: 0.88,
  metalness: 0.02
});

const slabW = 5.4;
const slabH = 0.26;
const slabD = 3.9;
const slabGeo = new THREE.BoxGeometry(slabW, slabH, slabD, 44, 4, 32);
const sPos = slabGeo.attributes.position;
for (let i = 0; i < sPos.count; i++) {
  let sx = sPos.getX(i);
  let sy = sPos.getY(i);
  let sz = sPos.getZ(i);

  const edgeX = Math.max(0, Math.abs(sx) - (slabW * 0.5 - 0.16)) / 0.16;
  const edgeZ = Math.max(0, Math.abs(sz) - (slabD * 0.5 - 0.16)) / 0.16;
  const edgeFactor = Math.max(edgeX, edgeZ);

  if (edgeFactor > 0.01) {
    const chip = (Math.sin(sx * 9.5 + sz * 7.2) * 0.014 + Math.cos(sx * 17.0 - sz * 13.0) * 0.008) * edgeFactor;
    sx += Math.sign(sx) * chip * edgeX;
    sz += Math.sign(sz) * chip * edgeZ;
    if (sy > 0) {
      sy -= edgeFactor * edgeFactor * 0.018;
    }
  }
  sPos.setXYZ(i, sx, sy, sz);
}
slabGeo.computeVertexNormals();

const slabMesh = new THREE.Mesh(slabGeo, travertineMat);
slabMesh.position.set(0.1, -0.1, 0.12);
slabMesh.receiveShadow = true;
slabMesh.castShadow = true;
scene.add(slabMesh);

const floorShadow = new THREE.Mesh(
  new THREE.PlaneGeometry(18, 18),
  new THREE.ShadowMaterial({ opacity: 0.12 })
);
floorShadow.rotation.x = -Math.PI / 2;
floorShadow.position.y = -0.232;
floorShadow.receiveShadow = true;
scene.add(floorShadow);

const pouchGroup = new THREE.Group();
scene.add(pouchGroup);

const POUCH_W = 1.65;
const POUCH_H = 2.35;
const POUCH_THICK = 0.28;
const HALF_W = POUCH_W / 2;
const HALF_H = POUCH_H / 2;
const SEAL_X = 0.16;
const SEAL_Y = 0.16;
const TEAR_V = 0.84;
const TEAR_Y_BASE = -HALF_H + TEAR_V * POUCH_H;

function getTearSeamY(x) {
  const u = (x + HALF_W) / POUCH_W;
  const edgeTaper = Math.sin(Math.max(0, Math.min(1, u)) * Math.PI);
  const serration =
    (Math.sin(x * 34.0) * 0.007 +
      Math.sin(x * 73.0 + 1.2) * 0.004 +
      Math.cos(x * 19.0) * 0.005) * edgeTaper;
  return TEAR_Y_BASE + serration;
}

function evalPouchProfile(x, y) {
  const v = (y + HALF_H) / POUCH_H;
  let xAdj = x;
  const notchDist = Math.abs(v - TEAR_V);
  if (notchDist < 0.022 && Math.abs(x) > HALF_W - 0.065) {
    const indent = (1 - notchDist / 0.022) * 0.048;
    xAdj = x - Math.sign(x) * indent;
  }

  const innerX = Math.max(0, 1 - Math.abs(xAdj) / (HALF_W - SEAL_X));
  const innerY = Math.max(0, 1 - Math.abs(y) / (HALF_H - SEAL_Y));
  const pillowX = Math.sin(Math.min(1, innerX) * Math.PI * 0.5);
  const pillowY = Math.sin(Math.min(1, innerY) * Math.PI * 0.5);
  const z = Math.pow(pillowX * pillowY, 0.65) * (POUCH_THICK * 0.5) + 0.004;
  return { xAdj, z, u: (x + HALF_W) / POUCH_W, v };
}

const filmBumpTex = createMatteFilmBumpMap();
const pouchFrontMat = new THREE.MeshStandardMaterial({
  map: createPouchFrontTexture(),
  bumpMap: filmBumpTex,
  bumpScale: 0.008,
  roughness: 0.78,
  metalness: 0.03,
  side: THREE.FrontSide
});

const pouchBackMat = new THREE.MeshStandardMaterial({
  map: createPouchBackTexture(),
  bumpMap: filmBumpTex,
  bumpScale: 0.008,
  roughness: 0.78,
  metalness: 0.03,
  side: THREE.FrontSide
});

const pouchInnerMat = new THREE.MeshStandardMaterial({
  color: 0xD8D4CC,
  metalness: 0.52,
  roughness: 0.36,
  side: THREE.BackSide
});

function buildPouchSection(isTopStrip, isBack, segX, segY) {
  const geo = new THREE.PlaneGeometry(POUCH_W, 1, segX, segY);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const basePositions = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const t = pos.getY(i) + 0.5;
    const seamY = getTearSeamY(x);
    const y = isTopStrip
      ? seamY + t * (HALF_H - seamY)
      : -HALF_H + t * (seamY - (-HALF_H));

    const { xAdj, z, u, v } = evalPouchProfile(x, y);
    const finalZ = isBack ? -z : z;

    pos.setXYZ(i, xAdj, y, finalZ);
    basePositions[i * 3] = xAdj;
    basePositions[i * 3 + 1] = y;
    basePositions[i * 3 + 2] = finalZ;
    uv.setXY(i, isBack ? 1 - u : u, v);
  }

  if (isBack) {
    const idx = geo.index;
    for (let i = 0; i < idx.count; i += 3) {
      const b = idx.getX(i + 1);
      const c = idx.getX(i + 2);
      idx.setX(i + 1, c);
      idx.setX(i + 2, b);
    }
  }

  geo.computeVertexNormals();
  geo.userData.basePositions = basePositions;
  geo.userData.isBack = isBack;
  return geo;
}

const pouchBodyGroup = new THREE.Group();
pouchGroup.add(pouchBodyGroup);

const bodyFrontGeo = buildPouchSection(false, false, 48, 52);
const bodyBackGeo = buildPouchSection(false, true, 48, 52);

const bodyFrontMesh = new THREE.Mesh(bodyFrontGeo, pouchFrontMat);
const bodyBackMesh = new THREE.Mesh(bodyBackGeo, pouchBackMat);
const bodyFrontInner = new THREE.Mesh(bodyFrontGeo, pouchInnerMat);
const bodyBackInner = new THREE.Mesh(bodyBackGeo, pouchInnerMat);

bodyFrontMesh.castShadow = true;
bodyFrontMesh.receiveShadow = true;
bodyBackMesh.castShadow = true;
bodyBackMesh.receiveShadow = true;
pouchBodyGroup.add(bodyFrontMesh, bodyBackMesh, bodyFrontInner, bodyBackInner);

const gelMat = new THREE.MeshPhysicalMaterial({
  map: createGelTexture(),
  color: 0xE6708E,
  roughness: 0.14,
  metalness: 0.02,
  clearcoat: 1.0,
  clearcoatRoughness: 0.08,
  transmission: 0.18,
  thickness: 0.35
});

const gelGeo = new THREE.SphereGeometry(1, 32, 24);
const gPos = gelGeo.attributes.position;
for (let i = 0; i < gPos.count; i++) {
  const gx = gPos.getX(i);
  const gy = gPos.getY(i);
  const gz = gPos.getZ(i);
  const ripple = 1 + 0.04 * Math.sin(gx * 7.0) * Math.cos(gz * 6.0);
  gPos.setXYZ(i, gx * 0.56 * ripple, gy * 0.24 * ripple, gz * 0.16 * ripple);
}
gelGeo.computeVertexNormals();

const gelMesh = new THREE.Mesh(gelGeo, gelMat);
gelMesh.position.set(0, TEAR_Y_BASE - 0.14, 0);
gelMesh.scale.set(0.01, 0.01, 0.01);
gelMesh.visible = false;
pouchBodyGroup.add(gelMesh);

const tearStripGroup = new THREE.Group();
pouchGroup.add(tearStripGroup);

const stripFrontGeo = buildPouchSection(true, false, 64, 12);
const stripBackGeo = buildPouchSection(true, true, 64, 12);

const stripFrontMesh = new THREE.Mesh(stripFrontGeo, pouchFrontMat);
const stripBackMesh = new THREE.Mesh(stripBackGeo, pouchBackMat);
const stripFrontInner = new THREE.Mesh(stripFrontGeo, pouchInnerMat);
const stripBackInner = new THREE.Mesh(stripBackGeo, pouchInnerMat);

stripFrontMesh.castShadow = true;
stripFrontMesh.receiveShadow = true;
stripBackMesh.castShadow = true;
stripBackMesh.receiveShadow = true;
tearStripGroup.add(stripFrontMesh, stripBackMesh, stripFrontInner, stripBackInner);

pouchGroup.position.set(-0.92, 0.155, 0.16);
pouchGroup.rotation.set(-Math.PI / 2 + 0.025, 0, -0.2);

const tinGroup = new THREE.Group();
tinGroup.position.set(0.88, 0.03, 0.2);
scene.add(tinGroup);

const TIN_R = 0.72;
const { colorTex: lidColorTex, roughTex: lidRoughTex } = createTinLidTextures();
const sideBrushTex = createBrushedSideTexture();

const aluminumMat = new THREE.MeshStandardMaterial({
  color: 0xD2D6DA,
  map: sideBrushTex,
  metalness: 0.88,
  roughness: 0.26
});

const aluminumInnerMat = new THREE.MeshStandardMaterial({
  color: 0xC6CACF,
  metalness: 0.84,
  roughness: 0.32,
  side: THREE.DoubleSide
});

const lidTopMat = new THREE.MeshStandardMaterial({
  map: lidColorTex,
  roughnessMap: lidRoughTex,
  metalness: 0.84,
  roughness: 0.28
});

const basePoints = [
  new THREE.Vector2(0.0, 0.0),
  new THREE.Vector2(TIN_R - 0.08, 0.0),
  new THREE.Vector2(TIN_R - 0.02, 0.025),
  new THREE.Vector2(TIN_R, 0.075),
  new THREE.Vector2(TIN_R, 0.26),
  new THREE.Vector2(TIN_R - 0.025, 0.275),
  new THREE.Vector2(TIN_R - 0.025, 0.365),
  new THREE.Vector2(TIN_R - 0.058, 0.365),
  new THREE.Vector2(TIN_R - 0.058, 0.045),
  new THREE.Vector2(0.0, 0.045)
];
const baseMesh = new THREE.Mesh(new THREE.LatheGeometry(basePoints, 72), aluminumMat);
baseMesh.castShadow = true;
baseMesh.receiveShadow = true;
tinGroup.add(baseMesh);

for (let t = 0; t < 3; t++) {
  const threadMesh = new THREE.Mesh(new THREE.TorusGeometry(TIN_R - 0.02, 0.009, 10, 64), aluminumMat);
  threadMesh.rotation.x = Math.PI / 2;
  threadMesh.position.y = 0.295 + t * 0.024;
  tinGroup.add(threadMesh);
}

const miniPouchesGroup = new THREE.Group();
const miniPouchMat = new THREE.MeshStandardMaterial({
  color: 0xF5F2EB,
  bumpMap: filmBumpTex,
  bumpScale: 0.004,
  roughness: 0.86,
  metalness: 0.01
});

const miniPouchGeo = new THREE.BoxGeometry(0.185, 0.054, 0.295, 6, 2, 6);
const mpPos = miniPouchGeo.attributes.position;
for (let i = 0; i < mpPos.count; i++) {
  const x = mpPos.getX(i);
  const y = mpPos.getY(i);
  const z = mpPos.getZ(i);
  const nx = x / 0.0925;
  const nz = z / 0.1475;
  const pinch = Math.max(0.24, 1 - 0.48 * (nx * nx + nz * nz) * 0.5);
  mpPos.setY(i, y * pinch);
}
miniPouchGeo.computeVertexNormals();

for (let layer = 0; layer < 2; layer++) {
  const count = layer === 0 ? 15 : 12;
  const radius = layer === 0 ? 0.425 : 0.385;
  const yPos = 0.095 + layer * 0.072;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + layer * 0.22;
    const mp = new THREE.Mesh(miniPouchGeo, miniPouchMat);
    mp.position.set(Math.cos(angle) * radius, yPos, Math.sin(angle) * radius);
    mp.rotation.y = -angle + 0.45 + Math.sin(i * 3.1) * 0.04;
    mp.rotation.z = 0.18 + Math.cos(i * 2.3) * 0.03;
    mp.castShadow = true;
    mp.receiveShadow = true;
    miniPouchesGroup.add(mp);
  }
}
for (let c = 0; c < 3; c++) {
  const mp = new THREE.Mesh(miniPouchGeo, miniPouchMat);
  mp.position.set(0, 0.085 + c * 0.056, 0);
  mp.rotation.y = c * 1.05;
  mp.castShadow = true;
  mp.receiveShadow = true;
  miniPouchesGroup.add(mp);
}
tinGroup.add(miniPouchesGroup);

const tinLidGroup = new THREE.Group();
tinLidGroup.position.set(0, 0.26, 0);
tinGroup.add(tinLidGroup);

const lidWall = new THREE.Mesh(
  new THREE.CylinderGeometry(TIN_R + 0.022, TIN_R + 0.022, 0.15, 72, 1, true),
  aluminumMat
);
lidWall.position.y = 0.075;
lidWall.castShadow = true;
lidWall.receiveShadow = true;
tinLidGroup.add(lidWall);

const lidInner = new THREE.Mesh(new THREE.CircleGeometry(TIN_R + 0.018, 64), aluminumInnerMat);
lidInner.rotation.x = Math.PI / 2;
lidInner.position.y = 0.145;
tinLidGroup.add(lidInner);

const lidChamfer = new THREE.Mesh(new THREE.TorusGeometry(TIN_R + 0.002, 0.02, 16, 72), aluminumMat);
lidChamfer.rotation.x = Math.PI / 2;
lidChamfer.position.y = 0.15;
tinLidGroup.add(lidChamfer);

const lidTop = new THREE.Mesh(new THREE.CircleGeometry(TIN_R + 0.002, 72), lidTopMat);
lidTop.rotation.x = -Math.PI / 2;
lidTop.position.y = 0.17;
lidTop.receiveShadow = true;
tinLidGroup.add(lidTop);

const ribCount = 96;
const ribGeo = new THREE.BoxGeometry(0.014, 0.082, 0.014);
const ribInstanced = new THREE.InstancedMesh(ribGeo, aluminumMat, ribCount);
const dummy = new THREE.Object3D();
for (let i = 0; i < ribCount; i++) {
  const a = (i / ribCount) * Math.PI * 2;
  dummy.position.set(Math.cos(a) * (TIN_R + 0.024), 0.068, Math.sin(a) * (TIN_R + 0.024));
  dummy.rotation.set(0, -a, 0);
  dummy.updateMatrix();
  ribInstanced.setMatrixAt(i, dummy.matrix);
}
ribInstanced.castShadow = true;
tinLidGroup.add(ribInstanced);

let tinOpen = false;
let tinProgress = 0;

let pouchOpen = false;
let pouchProgress = 0;

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDownPos = { x: 0, y: 0 };

function getHoveredProduct(clientX, clientY) {
  pointer.x = (clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  const hits = raycaster.intersectObjects([tinGroup, pouchGroup], true);
  if (hits.length === 0) return null;

  let obj = hits[0].object;
  while (obj) {
    if (obj === tinGroup) return 'tin';
    if (obj === pouchGroup) return 'pouch';
    obj = obj.parent;
  }
  return null;
}

renderer.domElement.addEventListener('pointermove', (e) => {
  document.body.style.cursor = getHoveredProduct(e.clientX, e.clientY) ? 'pointer' : 'grab';
});

renderer.domElement.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointerup', (e) => {
  const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (dist >= 6) return;

  const target = getHoveredProduct(e.clientX, e.clientY);
  if (target === 'tin') {
    tinOpen = !tinOpen;
  } else if (target === 'pouch') {
    pouchOpen = !pouchOpen;
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();

function smoothstep(x) {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}

let lastPouchProgress = -1;
function updatePouchRipAnimation(p) {
  if (Math.abs(p - lastPouchProgress) < 0.0001) return;
  lastPouchProgress = p;

  const peelT = smoothstep(p / 0.65);
  const detachT = smoothstep((p - 0.55) / 0.45);
  const mouthT = smoothstep((p - 0.4) / 0.6);

  for (const geo of [stripFrontGeo, stripBackGeo]) {
    const pos = geo.attributes.position;
    const base = geo.userData.basePositions;

    for (let i = 0; i < pos.count; i++) {
      const x0 = base[i * 3];
      const y0 = base[i * 3 + 1];
      const z0 = base[i * 3 + 2];

      const u = (x0 + HALF_W) / POUCH_W;
      const localPeel = smoothstep((peelT * 1.32 - u) / 0.34);
      const curlStrength = localPeel * (1 - detachT * 0.42);
      const arch = Math.sin(u * Math.PI);

      const dx = curlStrength * 0.16 * (1 - u * 0.6);
      const dy = curlStrength * (0.14 + 0.08 * (1 - u));
      const dz = curlStrength * (0.28 + 0.14 * arch);

      pos.setXYZ(i, x0 + dx, y0 + dy, z0 + dz);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }

  const arcZ = Math.sin(detachT * Math.PI) * 0.24;
  tearStripGroup.position.set(
    detachT * 0.38,
    detachT * 0.46,
    arcZ - detachT * 0.13
  );
  tearStripGroup.rotation.set(
    detachT * 0.12,
    -detachT * 0.08,
    -detachT * 0.28
  );

  for (const geo of [bodyFrontGeo, bodyBackGeo]) {
    const pos = geo.attributes.position;
    const base = geo.userData.basePositions;
    const sign = geo.userData.isBack ? -1 : 1;

    for (let i = 0; i < pos.count; i++) {
      const x0 = base[i * 3];
      const y0 = base[i * 3 + 1];
      const z0 = base[i * 3 + 2];

      const distFromTop = Math.max(0, TEAR_Y_BASE - y0);
      const verticalWeight = Math.exp(-distFromTop * 3.8);

      const innerSpan = Math.max(0, 1 - Math.abs(x0) / (HALF_W - SEAL_X * 0.75));
      const horizontalWeight = Math.sin(innerSpan * Math.PI * 0.5);

      const spread = mouthT * verticalWeight * horizontalWeight * 0.22;
      const lipCurlY = -mouthT * verticalWeight * horizontalWeight * 0.025;

      pos.setXYZ(i, x0, y0 + lipCurlY, z0 + sign * spread);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }

  if (mouthT > 0.02) {
    gelMesh.visible = true;
    const gScale = 0.2 + mouthT * 0.85;
    gelMesh.scale.set(gScale, gScale, gScale);
    gelMesh.position.set(0, TEAR_Y_BASE - 0.14 + mouthT * 0.11, 0);
  } else {
    gelMesh.visible = false;
  }
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  const tinTarget = tinOpen ? 1 : 0;
  const tinSpeed = 1.65;
  if (tinProgress < tinTarget) {
    tinProgress = Math.min(tinTarget, tinProgress + dt * tinSpeed);
  } else if (tinProgress > tinTarget) {
    tinProgress = Math.max(tinTarget, tinProgress - dt * tinSpeed);
  }

  const pouchTarget = pouchOpen ? 1 : 0;
  const pouchSpeed = 1 / 1.35;
  if (pouchProgress < pouchTarget) {
    pouchProgress = Math.min(pouchTarget, pouchProgress + dt * pouchSpeed);
  } else if (pouchProgress > pouchTarget) {
    pouchProgress = Math.max(pouchTarget, pouchProgress - dt * pouchSpeed);
  }
  updatePouchRipAnimation(pouchProgress);

  const t1 = smoothstep(tinProgress / 0.45);
  const t2 = smoothstep((tinProgress - 0.45) / 0.55);

  const liftY = 0.26 + t1 * 0.36;
  const restY = 0.0;
  const arcBoost = Math.sin(t2 * Math.PI) * 0.16;

  tinLidGroup.position.y = liftY * (1 - t2) + restY * t2 + arcBoost;
  tinLidGroup.position.x = t2 * 1.62;
  tinLidGroup.position.z = t2 * 0.16;
  tinLidGroup.rotation.y = t1 * Math.PI * 2;
  tinLidGroup.rotation.z = -Math.sin(t2 * Math.PI) * 0.14;

  controls.update();
  renderer.render(scene, camera);
}

function startViewer() {
  animate();
  const loader = document.getElementById('loader');
  setTimeout(() => {
    loader.style.opacity = '0';
    loader.style.visibility = 'hidden';
  }, 250);
}

if (document.readyState === 'complete') {
  startViewer();
} else {
  window.addEventListener('load', startViewer);
}
