import * as THREE from 'three';

function finalizeTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = Math.max(1, Math.min(maxAnisotropy, 8));
  tex.needsUpdate = true;
  return tex;
}

export function createCollegeSignTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Warm cream & royal blue backdrop
  const grad = ctx.createLinearGradient(0, 0, 1024, 256);
  grad.addColorStop(0, '#0f3d75');
  grad.addColorStop(0.5, '#15549c');
  grad.addColorStop(1, '#0f3d75');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 256);

  // Gold border frame
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 996, 228);

  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 3;
  ctx.strokeRect(26, 26, 972, 204);

  // Crest circle on the left
  ctx.save();
  ctx.translate(120, 128);
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#15803d';
  ctx.beginPath();
  ctx.arc(0, 0, 44, 0, Math.PI * 2);
  ctx.fill();
  // Cute wheat/leaf emblem inside
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.ellipse(-10, 4, 10, 24, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(10, 4, 10, 24, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, -18, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Main Thai school name
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 54px "Prompt", "Sarabun", "Leelawadee UI", "Tahoma", sans-serif';
  ctx.fillText('วิทยาลัยเกษตรและเทคโนโลยีพะเยา', 560, 108);

  ctx.fillStyle = '#fde047';
  ctx.font = '600 26px "Prompt", "Sarabun", "Leelawadee UI", "Tahoma", sans-serif';
  ctx.fillText('PHAYAO COLLEGE OF AGRICULTURE AND TECHNOLOGY', 560, 168);

  return finalizeTexture(canvas, maxAnisotropy);
}

export function createBannerSignTexture(
  title: string,
  subtitle: string,
  bgColor: string,
  textColor: string,
  accentColor: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 42px "Prompt", "Sarabun", "Leelawadee UI", "Tahoma", sans-serif';
  ctx.fillText(title, 256, subtitle ? 62 : 80);

  if (subtitle) {
    ctx.fillStyle = accentColor;
    ctx.font = '600 22px "Prompt", "Sarabun", "Leelawadee UI", "Tahoma", sans-serif';
    ctx.fillText(subtitle, 256, 114);
  }

  return finalizeTexture(canvas, maxAnisotropy);
}

export function createBasketballCourtTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Outer teal apron
  ctx.fillStyle = '#0d9488';
  ctx.fillRect(0, 0, 1024, 512);

  // Inner terracotta court
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(54, 42, 916, 428);

  // Keys
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(54, 176, 170, 160);
  ctx.fillRect(800, 176, 170, 160);

  // White court lines
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.strokeRect(54, 42, 916, 428);

  // Half-court line & circle
  ctx.beginPath();
  ctx.moveTo(512, 42);
  ctx.lineTo(512, 470);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(512, 256, 62, 0, Math.PI * 2);
  ctx.stroke();

  // Key outlines & free-throw circles
  ctx.strokeRect(54, 176, 170, 160);
  ctx.strokeRect(800, 176, 170, 160);

  ctx.beginPath();
  ctx.arc(224, 256, 60, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(800, 256, 60, Math.PI / 2, (Math.PI * 3) / 2);
  ctx.stroke();

  // 3-point arcs
  ctx.beginPath();
  ctx.arc(104, 256, 165, -Math.PI * 0.44, Math.PI * 0.44);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(920, 256, 165, Math.PI * 0.56, Math.PI * 1.44);
  ctx.stroke();

  return finalizeTexture(canvas, maxAnisotropy);
}

export function createSoccerFieldTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;

  // Striped mowed grass bands
  const stripes = 10;
  const stripeW = 1024 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#4ade80' : '#22c55e';
    ctx.fillRect(i * stripeW, 0, stripeW + 1, 640);
  }

  // White pitch markings
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.lineWidth = 7;
  ctx.strokeRect(36, 36, 952, 568);

  // Center line & circle
  ctx.beginPath();
  ctx.moveTo(512, 36);
  ctx.lineTo(512, 604);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(512, 320, 82, 0, Math.PI * 2);
  ctx.stroke();

  // Penalty boxes
  ctx.strokeRect(36, 170, 130, 300);
  ctx.strokeRect(858, 170, 130, 300);

  return finalizeTexture(canvas, maxAnisotropy);
}

export function createHighwayRoadTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#3f4756';
  ctx.fillRect(0, 0, 1024, 256);

  // Side white edge lines
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 14, 1024, 8);
  ctx.fillRect(0, 234, 1024, 8);

  // Center dashed yellow line
  ctx.fillStyle = '#facc15';
  for (let x = 16; x < 1024; x += 96) {
    ctx.fillRect(x, 123, 54, 10);
  }

  const tex = finalizeTexture(canvas, maxAnisotropy);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(8, 1);
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 10, 64, 64, 62);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.36)');
  grad.addColorStop(0.6, 'rgba(15, 23, 42, 0.14)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGlowSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255, 230, 150, 1)');
  grad.addColorStop(0.3, 'rgba(255, 200, 90, 0.55)');
  grad.addColorStop(0.7, 'rgba(255, 180, 60, 0.15)');
  grad.addColorStop(1, 'rgba(255, 180, 60, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
