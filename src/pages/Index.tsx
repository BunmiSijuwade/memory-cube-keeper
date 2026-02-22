import React, { useEffect, useRef, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import * as THREE from "three";

/* ── Face type ── */
type FaceData = { name: string; emoji: string; accentColour: string; colorBg: string; sub: string; count: number; photos?: string[]; subLabels?: string[] };

/* ── GLOBAL FACES (hero cube) ── */
const GLOBAL_FACES: FaceData[] = [
  { name:'LAGOS',    emoji:'🌊', accentColour:'#3DFFC0', colorBg:'#001a12', sub:'West Africa · Energy · Home',       count:97,  subLabels:['LEKKI','BALOGUN','LAGOON'] },
  { name:'LONDON',   emoji:'🌧️', accentColour:'#5BA8FF', colorBg:'#051428', sub:'Grey Skies · Old Streets · Alive',  count:213, subLabels:['SOHO','BRIXTON','PECKHAM'] },
  { name:'TOKYO',    emoji:'🏙️', accentColour:'#C084FC', colorBg:'#140a28', sub:'Neon · Chaos · Perfection',         count:189, subLabels:['SHINJUKU','ASAKUSA','YANAKA'] },
  { name:'NEW YORK', emoji:'🗽', accentColour:'#FCD34D', colorBg:'#1a1400', sub:'Always Moving · Never Sleeping',    count:521, subLabels:['BROOKLYN','HARLEM','CHELSEA'] },
  { name:'ACCRA',    emoji:'🌅', accentColour:'#FF7A3D', colorBg:'#1a0800', sub:'Gold Coast · Sun · Rising',         count:134, subLabels:['JAMESTOWN','OSU','LABADI'] },
  { name:'PARIS',    emoji:'🥐', accentColour:'#FF6B9D', colorBg:'#1e0518', sub:'Light · Stone · Something Eternal', count:156, subLabels:['MARAIS','BELLEVILLE','PIGALLE'] },
];

/* ── LAGOS CLUSTERS (demo section) ── */
const LAGOS_CLUSTERS: Record<string, FaceData[]> = {
  neighbourhood: [
    { name:'LEKKI',      emoji:'🌊', accentColour:'#3DFFC0', colorBg:'#001a12', sub:'Modern Lagos · Ocean · New Energy',     count:43, subLabels:['OCEAN','NEW MONEY','PHASE 1'] },
    { name:'BALOGUN',    emoji:'🛍️', accentColour:'#FCD34D', colorBg:'#1a1400', sub:'The Market · Colour · Beautiful Noise', count:38, subLabels:['THE MARKET','COLOUR','NOISE'] },
    { name:'VI',         emoji:'🏙️', accentColour:'#5BA8FF', colorBg:'#051428', sub:'Victoria Island · Glass · Hustle',      count:31, subLabels:['GLASS','HUSTLE','NIGHTLIFE'] },
    { name:'LAGOS ISL',  emoji:'⛪', accentColour:'#FF7A3D', colorBg:'#1a0800', sub:'Old Lagos · History · Character',       count:28, subLabels:['OLD LAGOS','HISTORY','THE BRIDGE'] },
    { name:'IKOYI',      emoji:'🌳', accentColour:'#C084FC', colorBg:'#140a28', sub:'Quiet Streets · Gardens · Old Money',   count:24, subLabels:['QUIET','GARDENS','OLD MONEY'] },
    { name:'THE LAGOON', emoji:'🚤', accentColour:'#FF6B9D', colorBg:'#1e0518', sub:'Water · Sunsets · The Crossing',        count:25, subLabels:['WATER','SUNSETS','CROSSING'] },
  ],
  mood: [
    { name:'ELECTRIC',   emoji:'⚡', accentColour:'#FCD34D', colorBg:'#1a1400', sub:'High energy · Movement · Alive',        count:31 },
    { name:'GOLDEN',     emoji:'✨', accentColour:'#FF7A3D', colorBg:'#1a0800', sub:'Warm light · Late afternoon · Glow',    count:28 },
    { name:'PEACEFUL',   emoji:'🌿', accentColour:'#3DFFC0', colorBg:'#001a12', sub:'Still moments · Breath · Quiet joy',   count:22 },
    { name:'CHAOTIC',    emoji:'🌀', accentColour:'#FF6B9D', colorBg:'#1e0518', sub:'Loud · Beautiful · Overwhelming',      count:38 },
    { name:'NOSTALGIC',  emoji:'🌅', accentColour:'#C084FC', colorBg:'#140a28', sub:'Soft edges · Memory · Familiar',       count:19 },
    { name:'JOYFUL',     emoji:'🎉', accentColour:'#5BA8FF', colorBg:'#051428', sub:'Laughter · People · Full moments',     count:35 },
  ],
  food: [
    { name:'SUYA',        emoji:'🔥', accentColour:'#FF7A3D', colorBg:'#1a0800', sub:'Roadside · Smoke · 11pm perfection',  count:18 },
    { name:'PEPPER SOUP', emoji:'🍲', accentColour:'#FF6B9D', colorBg:'#1e0518', sub:'Heat · Healing · Sunday ritual',      count:14 },
    { name:'JOLLOF',      emoji:'🍚', accentColour:'#FCD34D', colorBg:'#1a1400', sub:'The debate · The rice · The smoke',   count:22 },
    { name:'PUFF PUFF',   emoji:'🍩', accentColour:'#3DFFC0', colorBg:'#001a12', sub:'Street food · Childhood · Golden',    count:11 },
    { name:'FRIED FISH',  emoji:'🐟', accentColour:'#5BA8FF', colorBg:'#051428', sub:'Lagoon fresh · Market stalls',        count:16 },
    { name:'ZOBO',        emoji:'🥤', accentColour:'#C084FC', colorBg:'#140a28', sub:'Hibiscus · Cold · Deeply Lagos',      count:9  },
  ],
  timeofday: [
    { name:'DAWN',       emoji:'🌄', accentColour:'#FF7A3D', colorBg:'#1a0800', sub:'5am Lagos · Empty roads · Promise',    count:12 },
    { name:'MORNING',    emoji:'☀️', accentColour:'#FCD34D', colorBg:'#1a1400', sub:'Traffic building · Heat rising',       count:28 },
    { name:'AFTERNOON',  emoji:'🌞', accentColour:'#3DFFC0', colorBg:'#001a12', sub:'Full sun · Peak chaos · Alive',        count:35 },
    { name:'GOLDEN HR',  emoji:'🌇', accentColour:'#FF6B9D', colorBg:'#1e0518', sub:'Everything glows · Magic hour',        count:22 },
    { name:'NIGHT',      emoji:'🌃', accentColour:'#C084FC', colorBg:'#140a28', sub:'Lekki lights · Generator hum · Live',  count:31 },
    { name:'LATE NIGHT', emoji:'🌙', accentColour:'#5BA8FF', colorBg:'#051428', sub:'After midnight · Still moving',        count:18 },
  ],
  people: [
    { name:'FAMILY',     emoji:'🏠', accentColour:'#FF6B9D', colorBg:'#1e0518', sub:'Sunday gatherings · Loud · Love',    count:29, subLabels:['SUNDAY','GATHERING','LOVE'] },
    { name:'FRIENDS',    emoji:'🫂', accentColour:'#3DFFC0', colorBg:'#001a12', sub:'Your people · Inside jokes · Home',    count:34, subLabels:['YOUR PEOPLE','INSIDE JOKES'] },
    { name:'STRANGERS',  emoji:'🌍', accentColour:'#5BA8FF', colorBg:'#051428', sub:'Faces in the market · Fleeting',      count:21, subLabels:['FLEETING','FACES','WORLD'] },
    { name:'ELDERS',     emoji:'🌳', accentColour:'#FCD34D', colorBg:'#1a1400', sub:'Wisdom · Stories · The before times',  count:16, subLabels:['WISDOM','STORIES','BEFORE'] },
    { name:'CHILDREN',   emoji:'🌱', accentColour:'#FF7A3D', colorBg:'#1a0800', sub:'Future Lagos · Joy without context',   count:19, subLabels:['FUTURE','JOY','GROWTH'] },
    { name:'SOLO',       emoji:'🪞', accentColour:'#C084FC', colorBg:'#140a28', sub:'Just you · The city as mirror',        count:14, subLabels:['JUST YOU','MIRROR','ALONE'] },
  ],
};

const CLUSTER_PILLS: { key: string; label: string; emoji: string; accent: string }[] = [
  { key: 'neighbourhood', label: 'NEIGHBOURHOOD', emoji: '📍', accent: '#C084FC' },
  { key: 'mood',          label: 'MOOD',          emoji: '🎭', accent: '#FF6B9D' },
  { key: 'food',          label: 'FOOD',          emoji: '🍜', accent: '#FCD34D' },
  { key: 'timeofday',     label: 'TIME OF DAY',   emoji: '🌅', accent: '#5BA8FF' },
  { key: 'people',        label: 'PEOPLE',        emoji: '🫂', accent: '#3DFFC0' },
];

/* ── Unsplash photo maps ── */
const LAGOS_PHOTOS: Record<string, string[]> = {
  LEKKI: [
    'https://source.unsplash.com/400x400/?lekki,lagos,beach',
    'https://source.unsplash.com/400x400/?lagos,ocean,nigeria',
    'https://source.unsplash.com/400x400/?lagos,modern,city',
    'https://source.unsplash.com/400x400/?nigeria,sunset,water',
    'https://source.unsplash.com/400x400/?africa,beach,palm',
    'https://source.unsplash.com/400x400/?lagos,night,lights',
    'https://source.unsplash.com/400x400/?nigeria,architecture',
    'https://source.unsplash.com/400x400/?west,africa,coast',
  ],
  BALOGUN: [
    'https://source.unsplash.com/400x400/?africa,market,colour',
    'https://source.unsplash.com/400x400/?nigeria,market,fabric',
    'https://source.unsplash.com/400x400/?west,africa,street,market',
    'https://source.unsplash.com/400x400/?africa,textile,pattern',
    'https://source.unsplash.com/400x400/?nigeria,people,busy',
    'https://source.unsplash.com/400x400/?africa,spices,market',
    'https://source.unsplash.com/400x400/?lagos,street,life',
    'https://source.unsplash.com/400x400/?africa,crowd,colour',
  ],
  VI: [
    'https://source.unsplash.com/400x400/?lagos,skyline,nigeria',
    'https://source.unsplash.com/400x400/?africa,business,city',
    'https://source.unsplash.com/400x400/?nigeria,glass,building',
    'https://source.unsplash.com/400x400/?africa,urban,night',
    'https://source.unsplash.com/400x400/?lagos,restaurant,dining',
    'https://source.unsplash.com/400x400/?nigeria,luxury,hotel',
    'https://source.unsplash.com/400x400/?africa,rooftop,city',
    'https://source.unsplash.com/400x400/?nigeria,traffic,city',
  ],
  'LAGOS ISL': [
    'https://source.unsplash.com/400x400/?lagos,island,bridge',
    'https://source.unsplash.com/400x400/?nigeria,historic,building',
    'https://source.unsplash.com/400x400/?africa,harbour,boat',
    'https://source.unsplash.com/400x400/?lagos,waterfront,old',
    'https://source.unsplash.com/400x400/?nigeria,colonial,architecture',
    'https://source.unsplash.com/400x400/?africa,fishing,boat',
    'https://source.unsplash.com/400x400/?lagos,church,old',
    'https://source.unsplash.com/400x400/?nigeria,heritage,culture',
  ],
  IKOYI: [
    'https://source.unsplash.com/400x400/?nigeria,garden,green',
    'https://source.unsplash.com/400x400/?africa,mansion,tree',
    'https://source.unsplash.com/400x400/?lagos,quiet,street',
    'https://source.unsplash.com/400x400/?nigeria,flowers,garden',
    'https://source.unsplash.com/400x400/?africa,villa,pool',
    'https://source.unsplash.com/400x400/?nigeria,coffee,cafe',
    'https://source.unsplash.com/400x400/?africa,green,nature',
    'https://source.unsplash.com/400x400/?nigeria,peaceful,park',
  ],
  'THE LAGOON': [
    'https://source.unsplash.com/400x400/?lagos,lagoon,water',
    'https://source.unsplash.com/400x400/?nigeria,sunset,lagoon',
    'https://source.unsplash.com/400x400/?africa,boat,river',
    'https://source.unsplash.com/400x400/?lagos,water,reflection',
    'https://source.unsplash.com/400x400/?nigeria,fishing,sunset',
    'https://source.unsplash.com/400x400/?africa,lagoon,golden',
    'https://source.unsplash.com/400x400/?nigeria,water,evening',
    'https://source.unsplash.com/400x400/?lagos,bridge,night',
  ],
};

const MOOD_PHOTOS: Record<string, string[]> = {
  ELECTRIC: ['https://source.unsplash.com/400x400/?lagos,nightlife,energy','https://source.unsplash.com/400x400/?africa,concert,crowd','https://source.unsplash.com/400x400/?nigeria,party,night','https://source.unsplash.com/400x400/?africa,dance,music','https://source.unsplash.com/400x400/?nigeria,festival,colour','https://source.unsplash.com/400x400/?africa,street,energy','https://source.unsplash.com/400x400/?nigeria,youth,city','https://source.unsplash.com/400x400/?africa,vibrant,night'],
  GOLDEN: ['https://source.unsplash.com/400x400/?africa,golden,hour','https://source.unsplash.com/400x400/?nigeria,sunset,warm','https://source.unsplash.com/400x400/?lagos,afternoon,light','https://source.unsplash.com/400x400/?africa,warm,glow','https://source.unsplash.com/400x400/?nigeria,dusk,orange','https://source.unsplash.com/400x400/?africa,light,beautiful','https://source.unsplash.com/400x400/?nigeria,landscape,sun','https://source.unsplash.com/400x400/?africa,sky,golden'],
  PEACEFUL: ['https://source.unsplash.com/400x400/?africa,calm,nature','https://source.unsplash.com/400x400/?nigeria,quiet,morning','https://source.unsplash.com/400x400/?lagos,green,peaceful','https://source.unsplash.com/400x400/?africa,still,water','https://source.unsplash.com/400x400/?nigeria,garden,morning','https://source.unsplash.com/400x400/?africa,nature,serene','https://source.unsplash.com/400x400/?nigeria,park,quiet','https://source.unsplash.com/400x400/?africa,peaceful,landscape'],
  CHAOTIC: ['https://source.unsplash.com/400x400/?lagos,traffic,busy','https://source.unsplash.com/400x400/?nigeria,market,crowded','https://source.unsplash.com/400x400/?africa,street,chaos','https://source.unsplash.com/400x400/?lagos,busy,city','https://source.unsplash.com/400x400/?nigeria,rush,hour','https://source.unsplash.com/400x400/?africa,crowd,street','https://source.unsplash.com/400x400/?lagos,commute,people','https://source.unsplash.com/400x400/?nigeria,colourful,chaos'],
  NOSTALGIC: ['https://source.unsplash.com/400x400/?africa,vintage,old','https://source.unsplash.com/400x400/?nigeria,heritage,past','https://source.unsplash.com/400x400/?lagos,old,building','https://source.unsplash.com/400x400/?africa,memory,film','https://source.unsplash.com/400x400/?nigeria,childhood,home','https://source.unsplash.com/400x400/?africa,retro,colour','https://source.unsplash.com/400x400/?nigeria,family,old','https://source.unsplash.com/400x400/?africa,nostalgia,warm'],
  JOYFUL: ['https://source.unsplash.com/400x400/?africa,celebration,joy','https://source.unsplash.com/400x400/?nigeria,happy,people','https://source.unsplash.com/400x400/?lagos,smiling,friends','https://source.unsplash.com/400x400/?africa,laughing,together','https://source.unsplash.com/400x400/?nigeria,wedding,dance','https://source.unsplash.com/400x400/?africa,children,play','https://source.unsplash.com/400x400/?nigeria,joy,colour','https://source.unsplash.com/400x400/?africa,happy,celebration'],
};

/* ── Get photos for a face by cluster ── */
function getPhotosForFace(faceName: string, cluster: string): string[] {
  if (cluster === 'neighbourhood') return LAGOS_PHOTOS[faceName] || [];
  if (cluster === 'mood') return MOOD_PHOTOS[faceName] || [];
  return [];
}

function buildFaceTexture(face: FaceData, faceIndex: number, photos?: string[]): THREE.CanvasTexture {
  const sz = 512;
  const cv = document.createElement('canvas');
  cv.width = sz; cv.height = sz;
  const ctx = cv.getContext('2d')!;

  // ── FACE BACKGROUND ──
  const bg = ctx.createLinearGradient(0, 0, sz, sz * 0.8);
  bg.addColorStop(0, face.colorBg);
  bg.addColorStop(0.6, face.colorBg + 'EE');
  bg.addColorStop(1, face.colorBg + '99');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, sz, sz);

  // Subtle noise texture overlay
  ctx.strokeStyle = 'rgba(255,255,255,0.025)';
  ctx.lineWidth = 0.5;
  for (let gx = 0; gx < sz; gx += sz / 8) {
    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, sz); ctx.stroke();
  }
  for (let gy = 0; gy < sz; gy += sz / 8) {
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(sz, gy); ctx.stroke();
  }

  // ── CELL LAYOUT ──
  const cell = sz / 3, pad = 6;
  const ghostLabels = (face.subLabels || []).slice(0, 3);
  let labelIdx = 0;

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const x = c * cell + pad;
      const y = r * cell + pad;
      const w = cell - pad * 2;
      const h = cell - pad * 2;

      if (r === 1 && c === 1) {
        // ── CENTRE CELL — the identity ──
        ctx.fillStyle = 'rgba(0,0,0,0.72)';
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 10);
        ctx.fill();

        // Glowing border
        ctx.shadowColor = face.accentColour;
        ctx.shadowBlur = 20;
        ctx.strokeStyle = face.accentColour + 'CC';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Emoji — large, centred
        ctx.font = `${sz * 0.1}px serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(face.emoji, x + w / 2, y + h * 0.40);

        // Face name
        ctx.fillStyle = face.accentColour;
        ctx.font = `bold ${sz * 0.07}px "Courier New", monospace`;
        ctx.fillText(face.name, x + w / 2, y + h * 0.64);

        // Count — subtle
        ctx.fillStyle = face.accentColour + '80';
        ctx.font = `${sz * 0.033}px "Courier New", monospace`;
        ctx.fillText((face.count || 0) + ' photos', x + w / 2, y + h * 0.80);

      } else {
        // ── OUTER CELL — try photo first, fall back to art fill ──
        const cellIdx = r * 3 + c - (r * 3 + c > 4 ? 1 : 0); // skip center
        const photoUrl = photos && photos[cellIdx];

        // Always draw procedural art fill first (acts as placeholder/fallback)
        const seed = (faceIndex * 9 + r * 3 + c);
        const variation = (seed % 3);

        if (variation === 0) {
          const horizonY = y + h * (0.4 + (seed % 20) / 100);
          const skyGrad = ctx.createLinearGradient(x, y, x, horizonY);
          skyGrad.addColorStop(0, face.colorBg + 'CC');
          skyGrad.addColorStop(1, face.accentColour + '18');
          ctx.fillStyle = skyGrad;
          ctx.fillRect(x, y, w, horizonY - y);
          const groundGrad = ctx.createLinearGradient(x, horizonY, x, y + h);
          groundGrad.addColorStop(0, face.accentColour + '22');
          groundGrad.addColorStop(1, face.colorBg + 'AA');
          ctx.fillStyle = groundGrad;
          ctx.fillRect(x, horizonY, w, y + h - horizonY);
        } else if (variation === 1) {
          const glowGrad = ctx.createRadialGradient(x + w * 0.5, y + h * 0.4, 0, x + w * 0.5, y + h * 0.4, w * 0.7);
          glowGrad.addColorStop(0, face.accentColour + '28');
          glowGrad.addColorStop(0.5, face.accentColour + '0A');
          glowGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = glowGrad;
          ctx.fillRect(x, y, w, h);
        } else {
          const diagGrad = ctx.createLinearGradient(x, y, x + w, y + h);
          diagGrad.addColorStop(0, face.accentColour + '15');
          diagGrad.addColorStop(0.5, 'transparent');
          diagGrad.addColorStop(1, face.accentColour + '20');
          ctx.fillStyle = diagGrad;
          ctx.fillRect(x, y, w, h);
        }

        // Vignette
        const vig = ctx.createRadialGradient(x + w / 2, y + h / 2, w * 0.1, x + w / 2, y + h / 2, w * 0.75);
        vig.addColorStop(0, 'transparent');
        vig.addColorStop(1, 'rgba(0,0,0,0.5)');
        ctx.fillStyle = vig;
        ctx.fillRect(x, y, w, h);

        // Ghost text
        if (labelIdx < ghostLabels.length) {
          ctx.fillStyle = face.accentColour + '55';
          ctx.font = `${sz * 0.028}px "Courier New", monospace`;
          ctx.textAlign = 'center';
          ctx.fillText(ghostLabels[labelIdx].toUpperCase(), x + w / 2, y + h * 0.88);
          labelIdx++;
        }

        // Subtle cell border
        ctx.strokeStyle = face.accentColour + '15';
        ctx.lineWidth = 0.6;
        ctx.strokeRect(x, y, w, h);

        // Load photo over the procedural art if available
        if (photoUrl) {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          const px = x, py = y, pw = w, ph = h;
          img.onload = () => {
            ctx.save();
            ctx.beginPath();
            ctx.roundRect(px, py, pw, ph, 4);
            ctx.clip();
            ctx.drawImage(img, px, py, pw, ph);
            ctx.restore();
            // Re-draw subtle border on top
            ctx.strokeStyle = face.accentColour + '25';
            ctx.lineWidth = 0.8;
            ctx.strokeRect(px, py, pw, ph);
            texture.needsUpdate = true;
          };
          img.onerror = () => { /* silent fallback to procedural art */ };
          img.src = photoUrl;
        }
      }
    }
  }

  // Outer accent frame
  ctx.strokeStyle = face.accentColour + '44';
  ctx.lineWidth = 2;
  ctx.strokeRect(2, 2, sz - 4, sz - 4);

  const texture = new THREE.CanvasTexture(cv);
  texture.needsUpdate = true;
  return texture;
}

/* ── Shared cube scene builder ── */
function createCubeScene(
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
  faces: FaceData[],
  opts?: { clearAlpha?: number; updateStyle?: boolean; cluster?: string }
) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: !!opts?.clearAlpha });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height, opts?.updateStyle !== false);
  renderer.setClearColor(0x04030c, opts?.clearAlpha ?? 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 200);
  camera.position.set(0, 0, 4.5);

  scene.add(new THREE.AmbientLight(0xffffff, 0.35));
  const dl1 = new THREE.DirectionalLight(0x9b5de5, 1.1);
  dl1.position.set(5, 8, 5);
  scene.add(dl1);
  const dl2 = new THREE.DirectionalLight(0xc084fc, 0.5);
  dl2.position.set(-4, -3, 4);
  scene.add(dl2);
  const pl = new THREE.PointLight(0xc084fc, 1.0, 20);
  scene.add(pl);

  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(2400 * 3);
  for (let i = 0; i < starPos.length; i++) starPos[i] = (Math.random() - 0.5) * 180;
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffb7c5, size: 0.055, transparent: true, opacity: 0.25 })));

  const cubeG = new THREE.Group();
  const SZ = 1.75, HL = SZ / 2;
  const faceConfigs = [
    { pos: [HL, 0, 0], rot: [0, Math.PI / 2, 0] },
    { pos: [-HL, 0, 0], rot: [0, -Math.PI / 2, 0] },
    { pos: [0, HL, 0], rot: [-Math.PI / 2, 0, 0] },
    { pos: [0, -HL, 0], rot: [Math.PI / 2, 0, 0] },
    { pos: [0, 0, HL], rot: [0, 0, 0] },
    { pos: [0, 0, -HL], rot: [0, Math.PI, 0] },
  ];
  const faceMeshes = faceConfigs.map(({ pos, rot }, i) => {
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.1 });
    const facePhotos = opts?.cluster ? getPhotosForFace(faces[i].name, opts.cluster) : [];
    mat.map = buildFaceTexture(faces[i], i, facePhotos.length > 0 ? facePhotos : undefined);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(SZ, SZ), mat);
    m.position.set(pos[0], pos[1], pos[2]);
    m.rotation.set(rot[0], rot[1], rot[2]);
    cubeG.add(m);
    return m;
  });

  const edgeMat = new THREE.LineBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.22 });
  cubeG.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(SZ, SZ, SZ)), edgeMat));

  const dotGeo = new THREE.SphereGeometry(0.034, 6, 6);
  ([[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]] as [number,number,number][]).forEach((p) => {
    const d = new THREE.Mesh(dotGeo, new THREE.MeshBasicMaterial({ color: 0xc084fc }));
    d.position.set(p[0] * HL, p[1] * HL, p[2] * HL);
    cubeG.add(d);
  });

  cubeG.rotation.set(0.3, 0.5, 0);
  scene.add(cubeG);

  return { renderer, scene, camera, cubeG, faceMeshes, edgeMat, pl };
}

/* ── City coordinates for globe (lat/lon → spherical) ── */
const CITY_COORDS: { name: string; lat: number; lon: number; color: string; count: number }[] = [
  { name: 'Lagos',  lat: 6.45, lon: 3.40, color: '#3DFFC0', count: 97 },
  { name: 'Tokyo',  lat: 35.68, lon: 139.69, color: '#C084FC', count: 189 },
  { name: 'NYC',    lat: 40.71, lon: -74.01, color: '#FCD34D', count: 521 },
  { name: 'London', lat: 51.51, lon: -0.13, color: '#FF6B9D', count: 213 },
  { name: 'Accra',  lat: 5.60, lon: -0.19, color: '#FF7A3D', count: 134 },
  { name: 'Paris',  lat: 48.86, lon: 2.35, color: '#5BA8FF', count: 156 },
];

function latLonToSphere(lat: number, lon: number, radius: number): [number, number, number] {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return [
    -(radius * Math.sin(phi) * Math.cos(theta)),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  ];
}

function createGlobeScene(canvas: HTMLCanvasElement, width: number, height: number) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  renderer.setClearColor(0x04030c, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 200);
  camera.position.set(0, 0, 4.5);

  scene.add(new THREE.AmbientLight(0xffffff, 0.25));
  const dl = new THREE.DirectionalLight(0xc084fc, 0.8);
  dl.position.set(5, 8, 5);
  scene.add(dl);
  const pl = new THREE.PointLight(0xc084fc, 0.6, 20);
  scene.add(pl);

  // Stars
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(2400 * 3);
  for (let i = 0; i < starPos.length; i++) starPos[i] = (Math.random() - 0.5) * 180;
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffb7c5, size: 0.055, transparent: true, opacity: 0.25 })));

  const globeG = new THREE.Group();
  const RADIUS = 1.6;

  // Wireframe sphere
  const sphereGeo = new THREE.SphereGeometry(RADIUS, 32, 32);
  const wireframe = new THREE.LineSegments(
    new THREE.EdgesGeometry(sphereGeo),
    new THREE.LineBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.08 })
  );
  globeG.add(wireframe);

  // Latitude/longitude lines
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI;
    const ringGeo = new THREE.RingGeometry(RADIUS - 0.002, RADIUS + 0.002, 64);
    const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.05, side: THREE.DoubleSide }));
    ring.rotation.y = angle;
    globeG.add(ring);
  }

  // Mini cubes at city locations
  const miniCubeGeo = new THREE.BoxGeometry(0.08, 0.08, 0.08);
  CITY_COORDS.forEach((city) => {
    const [x, y, z] = latLonToSphere(city.lat, city.lon, RADIUS);
    const hex = parseInt(city.color.replace('#', ''), 16);
    const mat = new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: 0.5, roughness: 0.3 });
    const cube = new THREE.Mesh(miniCubeGeo, mat);
    cube.position.set(x, y, z);
    cube.lookAt(0, 0, 0);
    globeG.add(cube);

    // Glow dot
    const dotGeo = new THREE.SphereGeometry(0.025, 8, 8);
    const dot = new THREE.Mesh(dotGeo, new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.6 }));
    dot.position.set(x * 1.06, y * 1.06, z * 1.06);
    globeG.add(dot);
  });

  globeG.rotation.set(0.3, 0.5, 0);
  scene.add(globeG);

  return { renderer, scene, camera, globeG, pl };
}

/* ══════════════════════════════════════════════════
   BACKGROUND CANVAS (full-screen, behind everything)
   — supports globe and cube modes
   ══════════════════════════════════════════════════ */
const BackgroundCanvas: React.FC<{ mode: 'sphere' | 'cube' }> = ({ mode }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sessionStorage.getItem('mc_drag_hint_shown')) {
      sessionStorage.setItem('mc_drag_hint_shown', '1');
      const el = hintRef.current;
      if (el) {
        el.style.opacity = '0';
        el.style.display = 'flex';
        requestAnimationFrame(() => { el.style.transition = 'opacity 0.5s ease'; el.style.opacity = '1'; });
        setTimeout(() => {
          el.style.transition = 'opacity 0.8s ease';
          el.style.opacity = '0';
          setTimeout(() => { el.style.display = 'none'; }, 800);
        }, 4000);
      }
    } else {
      if (hintRef.current) hintRef.current.style.display = 'none';
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current!;

    let group: THREE.Group;
    let renderer: THREE.WebGLRenderer;
    let scene: THREE.Scene;
    let camera: THREE.PerspectiveCamera;
    let pl: THREE.PointLight;

    if (mode === 'sphere') {
      const result = createGlobeScene(canvas, window.innerWidth, window.innerHeight);
      renderer = result.renderer; scene = result.scene; camera = result.camera;
      group = result.globeG; pl = result.pl;
    } else {
      const result = createCubeScene(canvas, window.innerWidth, window.innerHeight, GLOBAL_FACES);
      renderer = result.renderer; scene = result.scene; camera = result.camera;
      group = result.cubeG; pl = result.pl;
    }

    let isDragging = false, prevX = 0, prevY = 0, velX = 0, velY = 0;
    const onMouseDown = (e: MouseEvent) => { isDragging = true; prevX = e.clientX; prevY = e.clientY; velX = velY = 0; };
    const onMouseUp = () => { isDragging = false; };
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      velX = (e.clientY - prevY) * 0.007; velY = (e.clientX - prevX) * 0.007;
      group.rotation.x += velX; group.rotation.y += velY;
      prevX = e.clientX; prevY = e.clientY;
    };
    const onTouchStart = (e: TouchEvent) => { isDragging = true; prevX = e.touches[0].clientX; prevY = e.touches[0].clientY; velX = velY = 0; };
    const onTouchEnd = () => { isDragging = false; };
    const onTouchMove = (e: TouchEvent) => {
      if (!isDragging) return;
      velX = (e.touches[0].clientY - prevY) * 0.007; velY = (e.touches[0].clientX - prevX) * 0.007;
      group.rotation.x += velX; group.rotation.y += velY;
      prevX = e.touches[0].clientX; prevY = e.touches[0].clientY;
    };

    canvas.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("mousemove", onMouseMove);
    canvas.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    let animId: number;
    const clock = { t: 0, last: Date.now() };
    function animate() {
      animId = requestAnimationFrame(animate);
      const now = Date.now();
      const dt = Math.min((now - clock.last) / 1000, 0.05);
      clock.last = now; clock.t += dt;
      if (!isDragging) {
        velX *= 0.93; velY *= 0.93;
        group.rotation.x += velX;
        group.rotation.y += velY;
        const t = clock.t;
        group.rotation.y += 0.004 + Math.sin(t * 0.3) * 0.002;
        group.rotation.x += Math.sin(t * 0.2) * 0.001;
      }
      pl.position.set(Math.sin(clock.t * 0.35) * 5, Math.cos(clock.t * 0.28) * 4, 3);
      renderer.render(scene, camera);
    }
    animate();

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("mousemove", onMouseMove);
      canvas.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, [mode]);

  return (
    <>
      <canvas
        ref={canvasRef}
        style={{ position: "fixed", inset: 0, zIndex: 1, display: "block" }}
      />
      <div
        ref={hintRef}
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          zIndex: 15,
          pointerEvents: "none",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          width: 64,
          height: 64,
          borderRadius: "50%",
          background: "rgba(192,132,252,0.15)",
          border: "1px solid rgba(192,132,252,0.3)",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
        }}
      >
        <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, color: "#C084FC", lineHeight: 1 }}>↔</span>
        <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 7, letterSpacing: 2, color: "#C084FC" }}>DRAG</span>
      </div>
    </>
  );
};

/* ══════════════════════════════════════════════════
   DEMO CUBE — three-panel app layout (Lagos)
   ══════════════════════════════════════════════════ */
const DemoCube: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeFace, setActiveFace] = useState(0);
  const [activeCluster, setActiveCluster] = useState('mood');
  const [cubeOpacity, setCubeOpacity] = useState(1);
  const cubeRef = useRef<{
    cubeG: THREE.Group; edgeMat: THREE.LineBasicMaterial;
    pl: THREE.PointLight; faceMeshes: THREE.Mesh[];
    renderer: THREE.WebGLRenderer; camera: THREE.PerspectiveCamera; scene: THREE.Scene;
  } | null>(null);

  const currentFaces = LAGOS_CLUSTERS[activeCluster];

  useEffect(() => {
    const canvas = canvasRef.current!;
    const container = containerRef.current!;
    const W = container.clientWidth;
    const H = container.clientHeight;
    const result = createCubeScene(canvas, W, H, LAGOS_CLUSTERS[activeCluster] || LAGOS_CLUSTERS.mood, { cluster: activeCluster });
    cubeRef.current = { ...result };
    const { renderer, scene, camera, cubeG, pl } = result;

    const ro = new ResizeObserver(() => {
      const nW = container.clientWidth;
      const nH = container.clientHeight;
      renderer.setSize(nW, nH);
      camera.aspect = nW / nH;
      camera.updateProjectionMatrix();
    });
    ro.observe(container);

    let isDragging = false, prevX = 0, prevY = 0, velX = 0, velY = 0;
    const onMouseDown = (e: MouseEvent) => { isDragging = true; prevX = e.clientX; prevY = e.clientY; velX = velY = 0; };
    const onMouseUp = () => { isDragging = false; };
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      velX = (e.clientY - prevY) * 0.007; velY = (e.clientX - prevX) * 0.007;
      cubeG.rotation.x += velX; cubeG.rotation.y += velY;
      prevX = e.clientX; prevY = e.clientY;
    };
    canvas.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("mousemove", onMouseMove);

    let animId: number;
    const clock = { t: 0, last: Date.now() };
    function animate() {
      animId = requestAnimationFrame(animate);
      const now = Date.now();
      const dt = Math.min((now - clock.last) / 1000, 0.05);
      clock.last = now; clock.t += dt;
      if (!isDragging) {
        velX *= 0.93; velY *= 0.93;
        cubeG.rotation.x += velX;
        cubeG.rotation.y += velY + 0.003;
      }
      pl.position.set(Math.sin(clock.t * 0.35) * 5, Math.cos(clock.t * 0.28) * 4, 3);
      renderer.render(scene, camera);
    }
    animate();

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      canvas.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("mousemove", onMouseMove);
      renderer.dispose();
    };
  // Re-create cube when cluster changes
  }, [activeCluster]);

  const selectFace = useCallback((idx: number) => {
    setActiveFace(idx);
    if (!cubeRef.current) return;
    const faces = LAGOS_CLUSTERS[activeCluster];
    const { edgeMat, pl, faceMeshes } = cubeRef.current;
    const hex = parseInt(faces[idx].accentColour.replace("#", ""), 16);
    edgeMat.color.setHex(hex);
    pl.color.setHex(hex);
    faceMeshes.forEach((m) => {
      if (m.material instanceof THREE.MeshStandardMaterial && m.material.map) {
        m.material.map.needsUpdate = true;
        m.material.needsUpdate = true;
      }
    });
  }, [activeCluster]);

  const switchCluster = useCallback((key: string) => {
    if (key === activeCluster) return;
    setCubeOpacity(0);
    setTimeout(() => {
      setActiveCluster(key);
      setActiveFace(0);
      setCubeOpacity(1);
    }, 150);
  }, [activeCluster]);

  const face = currentFaces[activeFace];
  const maxCount = Math.max(...currentFaces.map(f => f.count), 1);

  return (
    <>
      {/* ── Cluster switcher pills ── */}
      <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, letterSpacing: 3, color: "#C084FC", marginBottom: 12, display: "block", textAlign: "center" }}>CHOOSE A LENS →</p>
      <div className="cluster-switcher" style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 32, flexWrap: "wrap" }}>
        {CLUSTER_PILLS.map((p) => {
          const isActive = activeCluster === p.key;
          return (
            <button
              key={p.key}
              onClick={() => switchCluster(p.key)}
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 9,
                letterSpacing: 1,
                padding: "6px 16px",
                borderRadius: 20,
                cursor: "pointer",
                transition: "all 150ms ease",
                background: isActive ? p.accent + "26" : "transparent",
                border: isActive ? `1px solid ${p.accent}73` : "1px solid var(--mc-border)",
                color: isActive ? p.accent : "var(--mc-muted)",
              }}
            >
              {p.emoji} {p.label}
            </button>
          );
        })}
      </div>

      {/* ── Three-panel layout ── */}
      <div className="demo-layout demo-app" style={{
        display: "flex",
        maxWidth: 1100,
        margin: "0 auto",
        height: 520,
        borderRadius: 12,
        overflow: "hidden",
        border: "1px solid var(--mc-border)",
        transition: "opacity 150ms ease",
        opacity: cubeOpacity,
      }}>
        {/* ── LEFT PANEL — face list ── */}
        <div className="demo-left-panel" style={{
          width: 220,
          background: "var(--mc-panel)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderRight: "1px solid var(--mc-border)",
          padding: "16px 0",
          display: "flex",
          flexDirection: "column",
          flexShrink: 0,
          overflow: "hidden",
        }}>
          <p style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: 9,
            letterSpacing: 3,
            color: "rgba(226,216,245,0.45)",
            padding: "0 12px 12px",
            textTransform: "uppercase",
          }}>
            LAGOS · {currentFaces.length} FACES
          </p>
          <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "auto" }}>
            {currentFaces.map((f, i) => {
              const isActive = activeFace === i;
              return (
                <button
                  key={f.name}
                  onClick={() => selectFace(i)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "10px 12px",
                    border: "none",
                    background: isActive ? "rgba(192,132,252,0.08)" : "transparent",
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "background 150ms ease",
                    borderLeft: isActive ? `2px solid ${f.accentColour}` : "2px solid transparent",
                  }}
                >
                  <span style={{
                    width: 36,
                    height: 36,
                    borderRadius: 8,
                    background: f.colorBg,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 16,
                    flexShrink: 0,
                    border: `1px solid ${f.accentColour}22`,
                  }}>
                    {f.emoji}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <p style={{
                      fontFamily: "'Space Mono', monospace",
                      fontSize: 10,
                      fontWeight: 700,
                      color: isActive ? f.accentColour : "var(--mc-text)",
                      letterSpacing: 1,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}>
                      {f.name}
                    </p>
                    <p style={{
                      fontFamily: "'Space Mono', monospace",
                      fontSize: 9,
                      color: "rgba(226,216,245,0.4)",
                      marginTop: 2,
                    }}>
                      {f.count} photos
                    </p>
                    <div style={{
                      height: 2,
                      borderRadius: 1,
                      background: "var(--mc-border)",
                      marginTop: 4,
                      overflow: "hidden",
                    }}>
                      <div style={{
                        height: "100%",
                        width: `${Math.round((f.count / maxCount) * 100)}%`,
                        background: f.accentColour,
                        borderRadius: 1,
                        transition: "width 300ms ease",
                      }} />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── CENTRE — cube canvas ── */}
        <div
          ref={containerRef}
          className="demo-cube-container"
          style={{
            flex: 1,
            height: 520,
            position: "relative",
            background: "#04030C",
            minWidth: 0,
          }}
        >
          <canvas ref={canvasRef} style={{ display: "block" }} />
          <div style={{
            position: "absolute",
            bottom: 16,
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            gap: 8,
            zIndex: 2,
          }} className="hud-pills">
            {["DRAG rotate", "CLICK select", "DBL drill in"].map((t) => (
              <span key={t} className="hud-pill" style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 11,
                letterSpacing: 1,
                color: "rgba(226,216,245,0.7)",
                background: "rgba(4,3,12,0.7)",
                backdropFilter: "blur(8px)",
                padding: "6px 14px",
                borderRadius: 20,
                border: "1px solid var(--mc-border)",
              }}>
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* ── RIGHT PANEL — active face detail ── */}
        <div className="demo-right-panel demo-right" style={{
          width: 220,
          background: "var(--mc-panel)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderLeft: "1px solid var(--mc-border)",
          padding: 16,
          display: "flex",
          flexDirection: "column",
          flexShrink: 0,
          minWidth: 0,
          overflowY: "auto",
          overflowX: "hidden",
        }}>
          <p style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: 9,
            letterSpacing: 3,
            color: "rgba(226,216,245,0.45)",
            textTransform: "uppercase",
            marginBottom: 12,
          }}>
            ACTIVE FACE
          </p>
          <p style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 28,
            letterSpacing: 2,
            color: face.accentColour,
            marginBottom: 4,
          }}>
            {face.emoji} {face.name}
          </p>
          <p style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: 9,
            color: "rgba(226,216,245,0.45)",
            lineHeight: 1.6,
            marginBottom: 20,
          }}>
            {face.sub}
          </p>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 4,
            marginBottom: 16,
          }}>
            {Array.from({ length: 9 }, (_, i) => {
              const facePhotos = getPhotosForFace(face.name, activeCluster);
              const photoUrl = facePhotos[i];
              const variations = [
                `linear-gradient(135deg, ${face.colorBg}, ${face.accentColour}28)`,
                `linear-gradient(45deg, ${face.colorBg}, ${face.accentColour}18)`,
                `radial-gradient(circle at 30% 40%, ${face.accentColour}30, ${face.colorBg})`,
                `linear-gradient(180deg, ${face.colorBg}, ${face.accentColour}22)`,
                `radial-gradient(circle at 70% 60%, ${face.accentColour}25, ${face.colorBg}CC)`,
                `linear-gradient(225deg, ${face.colorBg}EE, ${face.accentColour}20)`,
                `radial-gradient(circle at 50% 20%, ${face.accentColour}20, ${face.colorBg})`,
                `linear-gradient(315deg, ${face.colorBg}, ${face.accentColour}15)`,
                `radial-gradient(circle at 20% 80%, ${face.accentColour}28, ${face.colorBg}DD)`,
              ];
              return (
                <div key={`${activeCluster}-${activeFace}-${i}`} style={{
                  aspectRatio: "1",
                  borderRadius: 6,
                  background: photoUrl ? `url(${photoUrl}) center/cover` : variations[i % variations.length],
                  border: `1px solid ${face.accentColour}18`,
                  overflow: "hidden",
                }} />
              );
            })}
          </div>

          {/* AI Story callout */}
          <div style={{ height: 1, background: "var(--mc-border)", margin: "12px 0" }} />
          <div style={{ fontSize: 9, letterSpacing: 3, color: "var(--mc-accent)", textTransform: "uppercase", marginBottom: 8 }}>
            ✦ AI MEMORY STORIES
          </div>
          <p style={{ fontFamily: "'Playfair Display', serif", fontStyle: "italic", fontSize: 11, color: "rgba(226,216,245,0.65)", lineHeight: 1.85, marginBottom: 10 }}>
            Every cluster has a story. MemoryCube writes the narrative of your <span style={{ color: face.accentColour }}>{face.name}</span> moments — the version only your photos know.
          </p>
          <button style={{
            width: "100%",
            padding: 9,
            background: "rgba(192,132,252,0.07)",
            border: "1px solid rgba(192,132,252,0.2)",
            color: "var(--mc-accent)",
            borderRadius: 8,
            fontFamily: "'Space Mono', monospace",
            fontSize: 9,
            letterSpacing: 1.5,
            cursor: "pointer",
            textTransform: "uppercase",
          }}>
            BUILD YOUR CUBE TO UNLOCK →
          </button>

          <div style={{ marginTop: "auto" }}>
            <Link
              to="/build"
              style={{
                display: "block",
                width: "100%",
                textAlign: "center",
                fontFamily: "'Space Mono', monospace",
                fontSize: 9,
                fontWeight: 700,
                letterSpacing: 2,
                textTransform: "uppercase",
                background: "var(--mc-accent)",
                color: "#07060F",
                padding: "12px 0",
                borderRadius: 20,
                border: "none",
                textDecoration: "none",
                cursor: "pointer",
              }}
            >
              BUILD YOUR CUBE →
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

/* ── Art cell for the right-panel 3×3 grid ── */
const DemoArtCell: React.FC<{ face: FaceData; faceIndex: number; cellIndex: number }> = ({ face, faceIndex, cellIndex }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    const sz = cv.width;
    const ctx = cv.getContext("2d")!;

    const bg = ctx.createLinearGradient(0, 0, sz, sz);
    bg.addColorStop(0, face.colorBg);
    bg.addColorStop(1, face.accentColour + "22");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, sz, sz);

    const seed = (faceIndex * 8 + cellIndex) * 1664525;
    const horizonY = sz * (0.45 + ((seed % 100) / 100) * 0.2);
    const layerGrad = ctx.createLinearGradient(0, horizonY, 0, sz);
    layerGrad.addColorStop(0, face.accentColour + "33");
    layerGrad.addColorStop(1, face.colorBg + "CC");
    ctx.fillStyle = layerGrad;
    ctx.fillRect(0, horizonY, sz, sz - horizonY);

    const diagGrad = ctx.createLinearGradient(0, 0, sz * 0.6, sz * 0.6);
    diagGrad.addColorStop(0, "rgba(255,255,255,0.04)");
    diagGrad.addColorStop(1, "transparent");
    ctx.fillStyle = diagGrad;
    ctx.fillRect(0, 0, sz, sz);

    const vig = ctx.createRadialGradient(sz / 2, sz / 2, sz * 0.1, sz / 2, sz / 2, sz * 0.7);
    vig.addColorStop(0, "transparent");
    vig.addColorStop(1, "rgba(0,0,0,0.45)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, sz, sz);

    ctx.strokeStyle = face.accentColour + "18";
    ctx.lineWidth = 0.8;
    ctx.strokeRect(0, 0, sz, sz);
  }, [face, faceIndex, cellIndex]);

  return (
    <canvas
      ref={ref}
      width={128}
      height={128}
      style={{
        width: "100%",
        aspectRatio: "1",
        borderRadius: 6,
        display: "block",
      }}
    />
  );
};

/* ══════════════════════════════════════════════════
   HOW IT WORKS STEPS
   ══════════════════════════════════════════════════ */
const STEPS = [
  { num: "01", title: "UPLOAD", desc: "Drop your photos — JPEG, PNG, or HEIC. We extract GPS, dates, and metadata automatically.", emoji: "📸" },
  { num: "02", title: "CLUSTER", desc: "Our engine groups your photos by location, time, or mood into 6 cube faces.", emoji: "🧊" },
  { num: "03", title: "EXPLORE", desc: "Spin, drill in, and navigate your 3D memory cube. Double-click any face to go deeper.", emoji: "🌀" },
  { num: "04", title: "SHARE", desc: "Invite friends to contribute their photos. Everyone's memories, one cube.", emoji: "🤝" },
];

/* ══════════════════════════════════════════════════
   INDEX PAGE
   ══════════════════════════════════════════════════ */
const Index: React.FC = () => {
  const [heroMode, setHeroMode] = useState<'sphere' | 'cube'>('sphere');
  const [shareUrl, setShareUrl] = useState('');
  const [showShareInput, setShowShareInput] = useState(false);

  return (
    <div style={{ background: "var(--mc-bg)", minHeight: "100vh" }}>
      <BackgroundCanvas mode={heroMode} />

      {/* ── TOPNAV ── */}
      <header
        className="mc-panel"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: 56,
          zIndex: 100,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 28px",
          borderBottom: "1px solid var(--mc-border)",
        }}
      >
        <span className="font-logo" style={{ fontSize: 17 }}>MemoryCube</span>

        {/* Centre toggle */}
        <div className="topnav-links" style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "center", border: "1px solid var(--mc-border)", borderRadius: 20, padding: 4 }}>
          {(['sphere', 'cube'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setHeroMode(m)}
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 9,
                letterSpacing: 1,
                padding: "5px 16px",
                borderRadius: 16,
                border: "none",
                cursor: "pointer",
                transition: "all 150ms ease",
                background: heroMode === m ? "rgba(255,255,255,0.1)" : "transparent",
                color: heroMode === m ? "#ffffff" : "rgba(226,216,245,0.3)",
              }}
            >
              {m === 'sphere' ? '🌐 SPHERE' : '⬛ CUBE'}
            </button>
          ))}
        </div>

        <div className="topnav-links" style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: 9,
            letterSpacing: 1,
            padding: "8px 18px",
            borderRadius: 20,
            border: "1px solid var(--mc-border)",
            background: "transparent",
            color: "var(--mc-text)",
            cursor: "pointer",
          }}>
            SIGN IN
          </button>
          <Link to="/build" style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: 9,
            letterSpacing: 2,
            fontWeight: 700,
            textTransform: "uppercase",
            background: "#C084FC",
            color: "#07060F",
            padding: "8px 20px",
            borderRadius: 20,
            border: "none",
            textDecoration: "none",
            cursor: "pointer",
          }}>
            GET STARTED
          </Link>
        </div>
      </header>

      {/* ── HERO SECTION ── */}
      <section style={{ position: "relative", zIndex: 10, minHeight: "100vh", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", pointerEvents: "none" }}>

        {/* Bottom-left floating panel — LIVE GLOBE */}
        <div className="hero-floating-panel" style={{
          position: "absolute",
          bottom: 140,
          left: 28,
          pointerEvents: "auto",
          background: "rgba(9,8,26,0.85)",
          border: "1px solid var(--mc-border)",
          borderRadius: 10,
          padding: "14px 18px",
          minWidth: 180,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#3DFFC0", display: "inline-block", animation: "livePulse 2s ease-in-out infinite" }} />
            <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 8, letterSpacing: 3, color: "rgba(226,216,245,0.45)", textTransform: "uppercase" }}>LIVE GLOBE</span>
          </div>
          {[
            { label: 'Locations mapped', value: '6' },
            { label: 'Photos loaded', value: '47' },
            { label: 'Years covered', value: '2017–2024' },
          ].map((row) => (
            <div key={row.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
              <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "rgba(226,216,245,0.4)" }}>{row.label}</span>
              <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "#ffffff", fontWeight: 700 }}>{row.value}</span>
            </div>
          ))}
        </div>

        {/* Bottom-right floating panel — DEMO MEMORIES */}
        <div className="hero-floating-panel" style={{
          position: "absolute",
          bottom: 140,
          right: 28,
          pointerEvents: "auto",
          background: "rgba(9,8,26,0.85)",
          border: "1px solid var(--mc-border)",
          borderRadius: 10,
          padding: "14px 18px",
          minWidth: 220,
        }}>
          <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 8, letterSpacing: 3, color: "rgba(226,216,245,0.45)", textTransform: "uppercase", display: "block", marginBottom: 12 }}>DEMO MEMORIES</span>
          {[
            { city: 'Lagos, 2024', detail: '97 photos', color: '#3DFFC0' },
            { city: 'Tokyo, 2022', detail: '189 photos', color: '#C084FC' },
            { city: 'NYC, 2023', detail: '521 photos', color: '#FCD34D' },
            { city: 'London, 2021', detail: '213 photos', color: '#FF6B9D' },
          ].map((row) => (
            <div key={row.city} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: row.color, display: "inline-block", flexShrink: 0 }} />
              <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "#ffffff" }}>{row.city}</span>
              <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, color: "rgba(226,216,245,0.4)", marginLeft: "auto" }}>{row.detail}</span>
            </div>
          ))}
        </div>

        {/* Centre hero text */}
        <div style={{ textAlign: "center", pointerEvents: "auto", maxWidth: 600 }}>
          <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, letterSpacing: 5, color: "#C084FC", marginBottom: 20 }}>
            MEMORIES WORTH EXPLORING
          </p>
          <h1 className="hero-headline" style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "clamp(52px, 7vw, 88px)",
            letterSpacing: 3,
            lineHeight: 1,
            color: "#ffffff",
            marginBottom: 0,
          }}>
            EXPLORE YOUR LIFE
          </h1>
          <h1 className="hero-headline" style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "clamp(52px, 7vw, 88px)",
            letterSpacing: 3,
            lineHeight: 1,
            marginBottom: 24,
            background: "linear-gradient(90deg, #C084FC, #5BA8FF)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}>
            IN 3D
          </h1>
          <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, lineHeight: 2, color: "rgba(226,216,245,0.5)", maxWidth: 480, margin: "0 auto" }}>
            Not just travel. Every place you've lived, eaten, loved, or been.
          </p>
        </div>

        {/* Bottom option cards */}
        <div className="hero-option-cards" style={{
          position: "absolute",
          bottom: 40,
          left: 28,
          right: 28,
          pointerEvents: "auto",
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 12,
          maxWidth: 960,
          margin: "0 auto",
        }}>
          {[
            { label: 'OPTION A', icon: '👁️', title: 'Explore Demo', sub: 'Spin the globe. Click any city.', color: '#3DFFC0', action: 'demo' as const },
            { label: 'OPTION B', icon: '🔗', title: 'Connect Google Photos', sub: 'One-click. Your photos load automatically.', color: '#5BA8FF', action: 'disabled' as const },
            { label: 'OPTION C', icon: '📤', title: 'Upload Photos', sub: 'Drag & drop a folder. GPS extracted automatically.', color: '#C084FC', action: 'build' as const },
            { label: 'OPTION D', icon: '🔗', title: 'Open Shared Story', sub: 'Got a MemoryCube link? Open it here.', color: '#FCD34D', action: 'share' as const },
          ].map((card) => (
            <div
              key={card.label}
              onClick={() => {
                if (card.action === 'demo') document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' });
                if (card.action === 'build') window.location.href = '/build';
                if (card.action === 'share') setShowShareInput(!showShareInput);
              }}
              style={{
                background: "rgba(9,8,26,0.85)",
                border: "1px solid var(--mc-border)",
                borderRadius: 12,
                padding: 20,
                cursor: card.action === 'disabled' ? 'default' : 'pointer',
                opacity: card.action === 'disabled' ? 0.6 : 1,
                position: "relative",
              }}
            >
              <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 7, letterSpacing: 2, color: "rgba(226,216,245,0.45)", textTransform: "uppercase", display: "block", marginBottom: 8 }}>{card.label}</span>
              <span style={{ fontSize: 24, display: "block", marginBottom: 8 }}>{card.icon}</span>
              <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, fontWeight: 700, color: card.color, display: "block", marginBottom: 4 }}>{card.title}</span>
              <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: "rgba(226,216,245,0.45)", lineHeight: 1.6 }}>{card.sub}</span>
              {card.action === 'disabled' && (
                <span style={{
                  position: "absolute",
                  top: 12,
                  right: 12,
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 7,
                  letterSpacing: 1,
                  color: "rgba(226,216,245,0.3)",
                  background: "rgba(255,255,255,0.05)",
                  padding: "3px 8px",
                  borderRadius: 8,
                  border: "1px solid var(--mc-border)",
                }}>
                  COMING SOON
                </span>
              )}
              {card.action === 'share' && showShareInput && (
                <div onClick={(e) => e.stopPropagation()} style={{ marginTop: 10 }}>
                  <input
                    type="text"
                    placeholder="Paste link..."
                    value={shareUrl}
                    onChange={(e) => setShareUrl(e.target.value)}
                    style={{
                      width: "100%",
                      fontFamily: "'Space Mono', monospace",
                      fontSize: 9,
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid var(--mc-border)",
                      borderRadius: 8,
                      padding: "8px 10px",
                      color: "var(--mc-text)",
                      outline: "none",
                    }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" style={{ position: "relative", zIndex: 10, padding: "120px 7vw", background: "#04030C" }}>
        <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 8, letterSpacing: 4, color: "var(--mc-accent)", marginBottom: 12 }}>
          HOW IT WORKS
        </p>
        <h2 className="how-it-works-headline" style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "clamp(36px, 4vw, 58px)", letterSpacing: 2, color: "var(--mc-text)", marginBottom: 60 }}>
          FROM PHOTO LIBRARY TO 3D WORLD
        </h2>
        <div className="how-it-works-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 24 }}>
          {STEPS.map((step) => (
            <div key={step.num} className="mc-card" style={{ padding: 28 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, fontWeight: 700, color: "var(--mc-accent)", letterSpacing: 2 }}>
                  {step.num}
                </span>
                <span style={{ fontSize: 20 }}>{step.emoji}</span>
              </div>
              <h3 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 24, letterSpacing: 2, color: "var(--mc-text)", marginBottom: 10 }}>
                {step.title}
              </h3>
              <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, lineHeight: 1.8, color: "rgba(226,216,245,0.55)" }}>
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── LIVE DEMO — Lagos ── */}
      <section id="demo" style={{ position: "relative", zIndex: 10, padding: "80px 0", background: "#07050F", borderTop: "1px solid var(--mc-border)", borderBottom: "1px solid var(--mc-border)" }}>
        <div style={{ textAlign: "center", marginBottom: 48, padding: "0 7vw" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14, marginBottom: 16 }}>
            <span style={{ flex: "0 0 40px", height: 1, background: "var(--mc-accent)", opacity: 0.3 }} />
            <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 8, letterSpacing: 5, color: "var(--mc-accent)", textTransform: "uppercase" }}>
              LIVE DEMO · LAGOS, NIGERIA
            </p>
            <span style={{ flex: "0 0 40px", height: 1, background: "var(--mc-accent)", opacity: 0.3 }} />
          </div>
          <h2 style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "clamp(40px, 5vw, 64px)",
            letterSpacing: 2,
            background: "linear-gradient(180deg, #FFFFFF 0%, rgba(255,255,255,0.6) 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            marginBottom: 12,
          }}>
            ONE CITY. SIX LENSES.
          </h2>
          <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: "rgba(226,216,245,0.55)", lineHeight: 2, maxWidth: 560, margin: "0 auto", textAlign: "center" }}>
            Lagos seen through six different frames — neighbourhood, mood, food, time of day, and people. Switch the lens and the cube completely reorganises.
          </p>
        </div>

        <div style={{ padding: "0 7vw" }}>
          <DemoCube />
        </div>
      </section>

      {/* ── PULL QUOTE ── */}
      <section style={{ position: "relative", zIndex: 10, padding: "100px 7vw", textAlign: "center", background: "#04030C" }}>
        <blockquote style={{ fontFamily: "'Playfair Display', serif", fontStyle: "italic", fontSize: 28, lineHeight: 1.6, color: "var(--mc-accent)", maxWidth: 640, margin: "0 auto" }}>
          "The world is not flat — and neither should your memories be."
        </blockquote>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ position: "relative", zIndex: 10, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "24px 7vw", borderTop: "1px solid var(--mc-border)", background: "#04030C" }}>
        <span className="font-logo" style={{ fontSize: 14 }}>MemoryCube</span>
        <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 7, letterSpacing: 2, color: "rgba(226,216,245,0.35)" }}>
          BUILT FOR VIBE CODING GAMES 2026
        </span>
      </footer>
    </div>
  );
};

export default Index;
