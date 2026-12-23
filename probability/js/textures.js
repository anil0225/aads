// Procedural Roblox-style Canvas Textures (Studs, Faces, Dice Pips, Signs)
import * as THREE from 'three';

const textureCache = new Map();

export function createStudTexture(hexColor, repeatX = 4, repeatY = 4) {
  const key = `stud_${hexColor}_${repeatX}_${repeatY}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const color = new THREE.Color(hexColor);
  const baseHex = '#' + color.getHexString();
  const lighter = '#' + color.clone().lerp(new THREE.Color(0xffffff), 0.25).getHexString();
  const darker = '#' + color.clone().lerp(new THREE.Color(0x000000), 0.22).getHexString();

  // Base brick face
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Subtle tile bevel border
  ctx.strokeStyle = darker;
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, size - 3, size - 3);

  // Classic 2x2 Roblox circular studs
  const centers = [
    [size * 0.25, size * 0.25],
    [size * 0.75, size * 0.25],
    [size * 0.25, size * 0.75],
    [size * 0.75, size * 0.75]
  ];

  for (const [cx, cy] of centers) {
    // Drop shadow
    ctx.beginPath();
    ctx.arc(cx + 2, cy + 3, 18, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fill();

    // Stud body
    ctx.beginPath();
    ctx.arc(cx, cy, 17, 0, Math.PI * 2);
    ctx.fillStyle = baseHex;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = darker;
    ctx.stroke();

    // Top highlight arc
    ctx.beginPath();
    ctx.arc(cx - 2, cy - 2, 13, Math.PI * 1.05, Math.PI * 1.9);
    ctx.strokeStyle = lighter;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

export function createFaceTexture(style = 'player') {
  const key = `face_${style}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Skin / Head background
  ctx.fillStyle = style === 'npc' ? '#fde68a' : '#ffdbac';
  ctx.fillRect(0, 0, 256, 256);

  // Cute sparkling eyes
  const drawEye = (x, y) => {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(x, y, 16, 21, 0, 0, Math.PI * 2);
    ctx.fill();
    // Sparkle
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x - 5, y - 7, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 5, y + 6, 3, 0, Math.PI * 2);
    ctx.fill();
  };
  drawEye(84, 110);
  drawEye(172, 110);

  // Rosy blush cheeks
  ctx.fillStyle = 'rgba(255, 105, 150, 0.35)';
  ctx.beginPath();
  ctx.ellipse(58, 146, 18, 10, 0, 0, Math.PI * 2);
  ctx.ellipse(198, 146, 18, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Happy Roblox smile
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(128, 138, 34, Math.PI * 0.18, Math.PI * 0.82);
  ctx.stroke();

  // Optional NPC glasses
  if (style === 'npc') {
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 7;
    ctx.strokeRect(56, 84, 56, 48);
    ctx.strokeRect(144, 84, 56, 48);
    ctx.beginPath();
    ctx.moveTo(112, 106);
    ctx.lineTo(144, 106);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

export function createDieFaceTexture(num, bgColor = '#ffffff', pipColor = '#0f172a') {
  const key = `die_${num}_${bgColor}_${pipColor}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 122, 122);

  const coords = {
    1: [[64, 64]],
    2: [[34, 34], [94, 94]],
    3: [[34, 34], [64, 64], [94, 94]],
    4: [[34, 34], [94, 34], [34, 94], [94, 94]],
    5: [[34, 34], [94, 34], [64, 64], [34, 94], [94, 94]],
    6: [[34, 30], [94, 30], [34, 64], [94, 64], [34, 98], [94, 98]]
  };

  ctx.fillStyle = num === 6 ? '#ef4444' : pipColor;
  for (const [x, y] of coords[num]) {
    ctx.beginPath();
    ctx.arc(x, y, 13, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

export function createCoinFaceTexture(letter, bgColor = '#fbbf24') {
  const key = `coin_${letter}_${bgColor}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(64, 64, 54, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#78350f';
  ctx.font = '900 68px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, 64, 68);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

export function createSignSprite(title, subtitle = '', accent = '#00a2ff') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');

  // Rounded pill background
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.beginPath();
  ctx.roundRect(10, 10, 492, 140, 28);
  ctx.fill();

  ctx.strokeStyle = accent;
  ctx.lineWidth = 7;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 40px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, subtitle ? 64 : 84);

  if (subtitle) {
    ctx.fillStyle = '#fde047';
    ctx.font = '700 25px Nunito, sans-serif';
    ctx.fillText(subtitle, 256, 114);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(6.4, 2.0, 1);
  return sprite;
}
