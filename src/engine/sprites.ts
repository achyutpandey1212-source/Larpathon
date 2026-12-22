import { COLORS, PADS, STATIONS, WORLD_H, WORLD_W } from './constants.ts';
import type { CashBundle, ChotuState, Customer, FloatingText, ItemType, Particle, StationState, WardenRaidState } from './types.ts';

// Preloaded studio image pack — matches the exact cover art quality!
export interface SpriteAssets {
  roomBg: HTMLImageElement | null;
  rohan: HTMLImageElement | null;
  chotu: HTMLImageElement | null;
  priya: HTMLImageElement | null;
  shukla: HTMLImageElement | null;
  chaturvedi: HTMLImageElement | null;
  investor: HTMLImageElement | null;
  dad: HTMLImageElement | null;
}

const IMAGE_URLS: Record<keyof SpriteAssets, string> = {
  roomBg: '/assets/map/room304-bg.jpg',
  rohan: '/assets/portraits/rohan.jpg',
  chotu: '/assets/portraits/chotu.jpg',
  priya: '/assets/portraits/priya.jpg',
  shukla: '/assets/portraits/shukla.jpg',
  chaturvedi: '/assets/portraits/chaturvedi.jpg',
  investor: '/assets/portraits/investor.jpg',
  dad: '/assets/portraits/dad.jpg',
};

export function loadSpriteAssets(onUpdate: () => void): SpriteAssets {
  const assets: SpriteAssets = {
    roomBg: null,
    rohan: null,
    chotu: null,
    priya: null,
    shukla: null,
    chaturvedi: null,
    investor: null,
    dad: null,
  };

  (Object.keys(IMAGE_URLS) as (keyof SpriteAssets)[]).forEach((key) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      assets[key] = img;
      onUpdate();
    };
    img.src = IMAGE_URLS[key];
  });

  return assets;
}

function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawRoundedBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke = COLORS.espresso,
  lineWidth = 3
) {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (lineWidth > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

/**
 * Renders a crisp circular-masked studio portrait head (matching the exact cover illustration!)
 * framed in espresso brown with subtle rim highlight.
 */
function drawPortraitHead(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  radius: number,
  yOffset: number,
  ringColor: string,
  fallbackColor: string,
  fallbackEmoji: string
) {
  // Subtle outer contact drop under head
  ctx.fillStyle = 'rgba(61,43,31,0.22)';
  ctx.beginPath();
  ctx.arc(0, yOffset + 2, radius + 2, 0, Math.PI * 2);
  ctx.fill();

  // Clip portrait tightly inside circle (crops cleanly off cream background)
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, yOffset, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.fillStyle = '#FFF8EB';
  ctx.fill();
  ctx.clip();

  if (img && img.complete && img.naturalWidth > 0) {
    // Slight zoom to frame face big, crisp & expressive inside the circular badge
    const drawSize = radius * 2.55;
    ctx.drawImage(img, -drawSize / 2, yOffset - drawSize * 0.44, drawSize, drawSize);
  } else {
    ctx.fillStyle = fallbackColor;
    ctx.fillRect(-radius, yOffset - radius, radius * 2, radius * 2);
    ctx.font = `${Math.round(radius * 1.1)}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(fallbackEmoji, 0, yOffset + 1);
  }
  ctx.restore();

  // Bold tactile espresso outline + subtle inner rim highlight
  ctx.strokeStyle = ringColor;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, yOffset, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, yOffset, radius - 2.2, -Math.PI * 0.85, -Math.PI * 0.15);
  ctx.stroke();
}

/**
 * Pre-bakes the lush Room 304 backdrop onto an offscreen canvas ONCE (re-baked when roomBg loads).
 * Falls back gracefully to a rich warm wood/cream hostel room with fairy lights and depth bevels.
 */
export function buildRoomCache(dpr: number, roomBg: HTMLImageElement | null): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.round(WORLD_W * dpr);
  c.height = Math.round(WORLD_H * dpr);
  const ctx = c.getContext('2d')!;
  ctx.scale(dpr, dpr);

  // Outer warm espresso frame
  ctx.fillStyle = '#261A12';
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);

  if (roomBg && roomBg.complete && roomBg.naturalWidth > 0) {
    // Draw illustrated top-down Room 304 map full-bleed inside rounded bezel
    ctx.save();
    roundRectPath(ctx, 18, 14, WORLD_W - 36, WORLD_H - 28, 22);
    ctx.clip();

    // Aspect-cover fit
    const iw = roomBg.naturalWidth;
    const ih = roomBg.naturalHeight;
    const targetW = WORLD_W - 36;
    const targetH = WORLD_H - 28;
    const scale = Math.max(targetW / iw, targetH / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.drawImage(roomBg, 18 + (targetW - dw) / 2, 14 + (targetH - dh) / 2, dw, dh);

    // Subtle warm cozy vignette so foreground props & characters pop crisply
    const vig = ctx.createRadialGradient(WORLD_W / 2, WORLD_H * 0.45, 220, WORLD_W / 2, WORLD_H * 0.5, 560);
    vig.addColorStop(0, 'rgba(255, 244, 214, 0)');
    vig.addColorStop(1, 'rgba(38, 24, 14, 0.28)');
    ctx.fillStyle = vig;
    ctx.fillRect(18, 14, targetW, targetH);

    // Subtle translucent corridor band along bottom for unmistakable raid/queue lane
    ctx.fillStyle = 'rgba(20, 34, 48, 0.12)';
    ctx.fillRect(18, 476, targetW, 120);
    ctx.restore();

    roundRectPath(ctx, 18, 14, WORLD_W - 36, WORLD_H - 28, 22);
    ctx.strokeStyle = COLORS.espresso;
    ctx.lineWidth = 6;
    ctx.stroke();

    // Clean small Room 304 plaque tucked on bottom-left corner
    drawRoundedBox(ctx, 42, 464, 86, 24, 8, '#F59E0B', COLORS.espresso, 2.5);
    ctx.fillStyle = COLORS.espresso;
    ctx.font = '800 10.5px "Fredoka", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ROOM 304', 85, 480);

    return c;
  }

  // Fallback rich cozy wood + warm gradient hostel interior (until generated map finishes)
  ctx.fillStyle = '#332218';
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);

  // Corridor floor
  const corGrad = ctx.createLinearGradient(0, 470, 0, 590);
  corGrad.addColorStop(0, '#CBD5E1');
  corGrad.addColorStop(1, '#B6C4D2');
  ctx.fillStyle = corGrad;
  ctx.fillRect(36, 470, WORLD_W - 72, 120);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.5;
  for (let gx = 36; gx < WORLD_W - 36; gx += 60) {
    ctx.beginPath();
    ctx.moveTo(gx, 470);
    ctx.lineTo(gx, 590);
    ctx.stroke();
  }

  // Room 304 rich honey-cream floor
  const floorGrad = ctx.createLinearGradient(0, 52, 0, 474);
  floorGrad.addColorStop(0, '#F3DFBE');
  floorGrad.addColorStop(1, '#EAD0A6');
  drawRoundedBox(ctx, 48, 52, WORLD_W - 96, 422, 20, '#F3DFBE', COLORS.espresso, 6);

  ctx.save();
  roundRectPath(ctx, 52, 56, WORLD_W - 104, 414, 16);
  ctx.clip();
  ctx.fillStyle = floorGrad;
  ctx.fillRect(52, 56, WORLD_W - 104, 414);

  // Warm wooden plank lines
  ctx.strokeStyle = 'rgba(139, 94, 52, 0.14)';
  ctx.lineWidth = 1.5;
  for (let y = 96; y < 470; y += 34) {
    ctx.beginPath();
    ctx.moveTo(52, y);
    ctx.lineTo(WORLD_W - 52, y);
    ctx.stroke();
  }

  // Back wall strip with ambient lighting
  const wallGrad = ctx.createLinearGradient(0, 52, 0, 108);
  wallGrad.addColorStop(0, '#C79B6E');
  wallGrad.addColorStop(1, '#DFBC94');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(52, 52, WORLD_W - 104, 52);

  // Wall shadow cast onto floor
  const wallShad = ctx.createLinearGradient(0, 104, 0, 140);
  wallShad.addColorStop(0, 'rgba(61,43,31,0.22)');
  wallShad.addColorStop(1, 'rgba(61,43,31,0)');
  ctx.fillStyle = wallShad;
  ctx.fillRect(52, 104, WORLD_W - 104, 36);

  // Glowing fairy lights string!
  ctx.strokeStyle = '#5B4030';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 66);
  ctx.quadraticCurveTo(260, 88, 480, 68);
  ctx.quadraticCurveTo(700, 88, 896, 66);
  ctx.stroke();
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    const lx = 74 + t * (WORLD_W - 148);
    const ly = 68 + Math.abs(Math.sin(t * Math.PI)) * 11;
    const glow = ctx.createRadialGradient(lx, ly + 4, 1, lx, ly + 4, 14);
    glow.addColorStop(0, 'rgba(254, 240, 138, 0.7)');
    glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly + 4, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#FDBA74';
    ctx.beginPath();
    ctx.arc(lx, ly + 4, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cozy central woven rug (warm subtle anchor, zero text clutter)
  drawRoundedBox(ctx, 355, 258, 250, 118, 18, COLORS.rug, COLORS.rugBorder, 4);
  drawRoundedBox(ctx, 372, 272, 216, 90, 12, '#D77F63', '#F5DFCB', 2);

  // Soft ceiling warm light pool
  const pool = ctx.createRadialGradient(WORLD_W / 2, 280, 40, WORLD_W / 2, 280, 390);
  pool.addColorStop(0, 'rgba(255, 250, 230, 0.22)');
  pool.addColorStop(1, 'rgba(38, 26, 18, 0.14)');
  ctx.fillStyle = pool;
  ctx.fillRect(52, 56, WORLD_W - 104, 414);
  ctx.restore();

  // Doorway cutout
  ctx.fillStyle = '#C4CFDA';
  ctx.fillRect(392, 462, 176, 22);

  // Room 304 brass plaque
  drawRoundedBox(ctx, 74, 462, 86, 24, 7, '#F59E0B', COLORS.espresso, 2.5);
  ctx.fillStyle = COLORS.espresso;
  ctx.font = '800 10.5px "Fredoka", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ROOM 304', 117, 478);

  return c;
}

/** Sleek, low-clutter tactile floor zone mat (replaces garish giant dotted rings) */
export function drawFloorZone(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  progress: number,
  label: string,
  subLabel?: string,
  pulse = 0,
  dashed = false
) {
  ctx.save();
  const s = 1 + Math.sin(pulse) * 0.02;
  ctx.translate(x, y);
  ctx.scale(s, s);

  // Translucent tinted mat
  roundRectPath(ctx, -w / 2, -h / 2, w, h, 16);
  ctx.fillStyle = `${color}26`;
  ctx.fill();

  ctx.strokeStyle = color;
  ctx.lineWidth = dashed ? 2.8 : 2.5;
  if (dashed) ctx.setLineDash([7, 6]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Bottom progress fill bar directly inside the mat
  if (progress > 0.005) {
    ctx.save();
    roundRectPath(ctx, -w / 2 + 2, -h / 2 + 2, w - 4, h - 4, 14);
    ctx.clip();
    ctx.fillStyle = `${color}55`;
    ctx.fillRect(-w / 2, h / 2 - h * Math.min(1, progress), w, h * Math.min(1, progress));
    ctx.restore();
  }

  // Crisp compact label pill
  const pillW = Math.max(76, Math.max(label.length, (subLabel ?? '').length) * 6.8 + 18);
  const pillH = subLabel ? 28 : 20;
  drawRoundedBox(ctx, -pillW / 2, -pillH / 2, pillW, pillH, 10, '#FFFBF2F2', COLORS.espresso, 2);

  ctx.fillStyle = COLORS.espresso;
  ctx.font = '800 9.5px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, 0, subLabel ? -2 : 3.5);

  if (subLabel) {
    ctx.fillStyle = color;
    ctx.font = '800 10px "JetBrains Mono", monospace';
    ctx.fillText(subLabel, 0, 10);
  }
  ctx.restore();
}

export function drawStation(ctx: CanvasRenderingContext2D, st: StationState, time: number, playerNear: boolean) {
  if (!st.visible) return;
  const cfg = STATIONS[st.id];
  const x = cfg.x;
  const y = cfg.y;

  ctx.save();
  if (st.appearScale < 1) {
    ctx.translate(x, y);
    ctx.scale(st.appearScale, st.appearScale);
    ctx.translate(-x, -y);
  }

  // Sleek floor interaction mat
  if (!st.unlocked) {
    const remaining = Math.max(0, Math.ceil(cfg.cost - st.paidToward));
    drawFloorZone(
      ctx,
      cfg.padX,
      cfg.padY,
      106,
      54,
      COLORS.teal,
      st.paidToward / cfg.cost,
      `UNLOCK ${cfg.shortLabel.toUpperCase()}`,
      `₹${remaining}`,
      time * 4.5,
      true
    );
  } else {
    drawFloorZone(
      ctx,
      cfg.padX,
      cfg.padY,
      98,
      46,
      cfg.color,
      st.craftProgress,
      cfg.shortLabel.toUpperCase(),
      playerNear ? 'MAKING...' : `₹${cfg.price}`,
      time * 2.5
    );
  }

  // 2.5D bevelled station table with grounded shadow
  ctx.save();
  ctx.translate(x, y);
  const bounce = st.unlockBounce > 0 ? 1 + Math.sin(st.unlockBounce * Math.PI) * 0.18 : 1;
  ctx.scale(bounce, bounce);

  ctx.fillStyle = 'rgba(38, 24, 14, 0.28)';
  roundRectPath(ctx, -68, -22, 136, 74, 16);
  ctx.fill();

  ctx.globalAlpha = st.unlocked ? 1 : 0.45;
  // Front 3D wooden skirt
  drawRoundedBox(ctx, -66, -12, 132, 54, 14, st.unlocked ? '#5E3D28' : '#64748B', COLORS.espresso, 3.2);
  // Tabletop
  drawRoundedBox(ctx, -66, -32, 132, 56, 14, st.unlocked ? COLORS.woodLight : '#CBD5E1', COLORS.espresso, 3.2);
  // Subtle cream counter highlight
  roundRectPath(ctx, -58, -25, 116, 40, 10);
  ctx.fillStyle = st.unlocked ? '#C69A72' : '#E2E8F0';
  ctx.fill();

  if (st.id === 'kettle') {
    // Sleek steel electric kettle
    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = COLORS.espresso;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(-22, -5, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.arc(-22, -7, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.arc(-22, -5, 6.5, 0, Math.PI * 2);
    ctx.fill();
    drawRoundedBox(ctx, -5, -10, 12, 10, 4, '#334155', COLORS.espresso, 2);

    // Hot Maggi bowl ready rack
    ctx.fillStyle = '#F59E0B';
    ctx.strokeStyle = COLORS.espresso;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(28, -4, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(28, -4, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(28, -4, 6.5, 0.2, Math.PI * 1.5);
    ctx.stroke();
  } else if (st.id === 'xerox') {
    drawRoundedBox(ctx, -40, -22, 80, 40, 9, '#F8FAFC', COLORS.espresso, 3);
    drawRoundedBox(ctx, -30, -16, 46, 22, 4, '#1E293B', COLORS.espresso, 2);
    ctx.fillStyle = Math.sin(time * 8) > 0 ? '#10B981' : '#065F46';
    ctx.beginPath();
    ctx.arc(28, -10, 4.5, 0, Math.PI * 2);
    ctx.fill();
    drawRoundedBox(ctx, -22, 6 + st.craftProgress * 6, 38, 16, 3, '#FFFFFF', COLORS.espresso, 1.8);
  } else {
    // Sleek MERN / AI Coding station
    drawRoundedBox(ctx, -40, -22, 62, 36, 7, '#0F172A', COLORS.espresso, 3);
    drawRoundedBox(ctx, -34, -17, 50, 24, 4, '#020617', '#38BDF8', 1.8);
    ctx.fillStyle = '#38BDF8';
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('</>', -9, -1);
    ctx.fillStyle = '#F43F5E';
    ctx.strokeStyle = COLORS.espresso;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(36, -6, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#451A03';
    ctx.beginPath();
    ctx.arc(36, -6, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Station title badge sitting cleanly above tabletop
  ctx.globalAlpha = 1;
  drawRoundedBox(ctx, -56, -46, 112, 18, 9, st.unlocked ? '#3D2B1F' : '#64748B', '#FFFBF2', 1.8);
  ctx.fillStyle = '#FFFBF2';
  ctx.font = '700 9.5px "Fredoka", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(cfg.label.toUpperCase(), 0, -34);

  ctx.restore();
  ctx.restore();
}

export function drawSpecialPadsAndCounter(
  ctx: CanvasRenderingContext2D,
  studyVisible: boolean,
  studyProgress: number,
  chotuVisible: boolean,
  chotuHired: boolean,
  chotuPaid: number,
  hideVisible: boolean,
  raidActive: boolean,
  time: number,
  attendance: number,
  chaiShieldCharges: number
) {
  // 1. Biometric Study Desk (only revealed from Chapter 3 onward!)
  if (studyVisible) {
    const attUrgent = attendance < 76;
    drawFloorZone(
      ctx,
      PADS.study.x,
      PADS.study.y,
      100,
      58,
      attUrgent ? COLORS.red : COLORS.blue,
      studyProgress,
      'STUDY DESK',
      attUrgent ? 'LOW ATT!' : '+14% ATT',
      attUrgent ? time * 9 : time * 2.4
    );
    drawRoundedBox(ctx, 52, 322, 38, 56, 8, COLORS.woodLight, COLORS.espresso, 2.8);
    drawRoundedBox(ctx, 59, 332, 24, 32, 3, '#EFF6FF', COLORS.blue, 2);
    ctx.fillStyle = COLORS.blue;
    ctx.fillRect(63, 340, 16, 3);
    ctx.fillRect(63, 347, 12, 3);
  }

  // 2. Hire Chotu Pad (only revealed in Chapter 2 until hired!)
  if (chotuVisible && !chotuHired) {
    const rem = Math.max(0, Math.ceil(PADS.hireChotu.cost - chotuPaid));
    drawFloorZone(
      ctx,
      PADS.hireChotu.x,
      PADS.hireChotu.y,
      108,
      56,
      COLORS.gold,
      chotuPaid / PADS.hireChotu.cost,
      'HIRE CHOTU',
      `₹${rem}`,
      time * 4.2,
      true
    );
  }

  // 3. Hide / Adrak Chai Nook (revealed right when Warden threats start!)
  if (hideVisible) {
    drawFloorZone(
      ctx,
      PADS.hideChai.x,
      PADS.hideChai.y,
      106,
      58,
      raidActive ? COLORS.red : '#D97706',
      raidActive ? (Math.sin(time * 12) + 1) / 2 : 0,
      raidActive ? 'HIDE / CHAI!' : chaiShieldCharges > 0 ? 'CHAI READY' : 'CHAI NOOK',
      raidActive ? 'RUN HERE!' : chaiShieldCharges > 0 ? `${chaiShieldCharges} SHIELD` : 'RAID SAFE',
      raidActive ? time * 12 : time * 2.2
    );
    drawRoundedBox(ctx, 868, 322, 38, 56, 8, '#D97706', COLORS.espresso, 2.8);
    ctx.fillStyle = '#FEF3C7';
    ctx.strokeStyle = COLORS.espresso;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(887, 350, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 4. Serving Counter (always visible, crisp & uncluttered — NO doormat behind customers!)
  drawFloorZone(ctx, PADS.counter.padX, PADS.counter.padY, 134, 48, COLORS.emerald, 0, 'SERVE HERE', undefined, time * 2.4);

  ctx.save();
  ctx.fillStyle = 'rgba(38,24,14,0.28)';
  roundRectPath(ctx, 386, 444, 188, 42, 14);
  ctx.fill();
  drawRoundedBox(ctx, 384, 434, 192, 42, 14, '#5E3D28', COLORS.espresso, 3.2);
  drawRoundedBox(ctx, 388, 432, 184, 30, 10, COLORS.woodLight, '#4F3423', 2);

  // Mini UPI QR Standee
  drawRoundedBox(ctx, 530, 422, 24, 28, 4, '#FFFFFF', COLORS.espresso, 2);
  ctx.fillStyle = COLORS.emerald;
  ctx.fillRect(535, 427, 14, 4);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(535, 434, 6, 6);
  ctx.fillRect(543, 434, 6, 6);
  ctx.fillRect(535, 442, 14, 3);

  ctx.fillStyle = '#FEF08A';
  ctx.font = '800 9.5px "Fredoka", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('UPI SERVING COUNTER', 456, 451);
  ctx.restore();
}

export function drawItemIcon(ctx: CanvasRenderingContext2D, item: ItemType, x: number, y: number, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (item === 'maggi') {
    ctx.fillStyle = '#F59E0B';
    ctx.strokeStyle = COLORS.espresso;
    ctx.lineWidth = 2.4;
    roundRectPath(ctx, -14, -6, 28, 13, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FDE047';
    roundRectPath(ctx, -12, -9, 24, 7, 3);
    ctx.fill();
    ctx.stroke();
  } else if (item === 'labfile') {
    drawRoundedBox(ctx, -14, -8, 28, 16, 3, '#FFFFFF', COLORS.espresso, 2.2);
    ctx.fillStyle = COLORS.teal;
    ctx.fillRect(-14, -8, 6, 16);
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(6, 0, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    drawRoundedBox(ctx, -15, -8, 30, 16, 4, '#0F172A', COLORS.espresso, 2.2);
    drawRoundedBox(ctx, -12, -6, 24, 10, 2, '#38BDF8', '#0284C7', 1.2);
    ctx.fillStyle = '#E0F2FE';
    ctx.font = '800 7px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('</>', 0, 1);
  }
  ctx.restore();
}

export function drawCarryStack(
  ctx: CanvasRenderingContext2D,
  items: ItemType[],
  x: number,
  y: number,
  offsets: number[],
  walkPhase: number
) {
  if (!items.length) return;
  for (let i = 0; i < items.length; i++) {
    const ox = offsets[i] ?? 0;
    const drawY = y - 42 - i * 13 + Math.sin(walkPhase + i * 0.45) * 2;
    drawItemIcon(ctx, items[i], x + ox, drawY, 0.92);
  }
}

export function drawPlayer(
  ctx: CanvasRenderingContext2D,
  assets: SpriteAssets,
  x: number,
  y: number,
  walkPhase: number,
  speedNorm: number,
  facingX: number,
  hiding: boolean,
  hasPriyaBoost: boolean
) {
  ctx.save();
  ctx.translate(x, y);

  // Ground shadow
  ctx.fillStyle = 'rgba(38,24,14,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 19, 20, 9.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const bob = Math.abs(Math.sin(walkPhase)) * 3.5 * speedNorm;
  const tilt = Math.sin(walkPhase) * 0.06 * speedNorm;
  ctx.translate(0, -bob);
  ctx.rotate(tilt);

  if (hiding) ctx.globalAlpha = 0.65;

  if (hasPriyaBoost) {
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.6)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, -2, 32 + Math.sin(walkPhase * 2) * 2, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Animated sneakers
  const footSwing = Math.sin(walkPhase) * 5 * speedNorm;
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = COLORS.espresso;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(-7, 15 + footSwing, 6.5, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(7, 15 - footSwing, 6.5, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Coral + indigo hoodie torso
  drawRoundedBox(ctx, -15, -2, 30, 19, 9, '#F97316', COLORS.espresso, 2.8);
  ctx.fillStyle = '#4F46E5';
  ctx.fillRect(-13, 8, 26, 7);

  // Studio illustrated portrait head!
  ctx.scale(facingX < 0 ? -1 : 1, 1);
  drawPortraitHead(ctx, assets.rohan, 22, -16, '#3D2B1F', '#F97316', '😄');

  ctx.restore();
}

export function drawChotu(ctx: CanvasRenderingContext2D, assets: SpriteAssets, chotu: ChotuState, turbo: boolean, time: number) {
  if (!chotu.hired) return;
  ctx.save();
  ctx.translate(chotu.x, chotu.y);

  ctx.fillStyle = 'rgba(38,24,14,0.26)';
  ctx.beginPath();
  ctx.ellipse(0, 16, 17, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  const bob = Math.abs(Math.sin(chotu.walkPhase)) * 3;
  ctx.translate(0, -bob);

  if (turbo) {
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -4, 26 + Math.sin(time * 14) * 2, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Mustard hoodie body
  drawRoundedBox(ctx, -13, -1, 26, 16, 8, '#FACC15', COLORS.espresso, 2.6);

  // Portrait head (uses chotu.jpg once ready, falls back to student2/rohan seamlessly)
  drawPortraitHead(ctx, assets.chotu ?? assets.rohan, 18.5, -13, turbo ? '#D97706' : COLORS.espresso, '#FACC15', '🤓');

  // Crisp small nameplate
  drawRoundedBox(ctx, -34, 15, 68, 15, 7, turbo ? '#FEF3C7' : '#FFFBF2', COLORS.espresso, 1.8);
  ctx.fillStyle = COLORS.espresso;
  ctx.font = '800 8px "Fredoka", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(turbo ? 'TURBO CHOTU' : 'CHOTU', 0, 25);

  ctx.restore();
  drawCarryStack(ctx, chotu.carry, chotu.x, chotu.y + 4, chotu.stackOffsets, chotu.walkPhase);
}

export function drawPriyaCameo(
  ctx: CanvasRenderingContext2D,
  assets: SpriteAssets,
  x: number,
  y: number,
  bond: number,
  coFounder: boolean,
  time: number
) {
  if (!coFounder && bond < 60) return;
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = 'rgba(244, 63, 94, 0.16)';
  ctx.beginPath();
  ctx.arc(0, -4, 30 + Math.sin(time * 4) * 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, Math.sin(time * 3.2) * 2.2);

  ctx.fillStyle = 'rgba(38,24,14,0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 17, 17, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  drawRoundedBox(ctx, -13, -1, 26, 17, 8, '#FB7185', COLORS.espresso, 2.6);
  drawPortraitHead(ctx, assets.priya, 20, -14, '#BE123C', '#FB7185', '😊');

  drawRoundedBox(ctx, -40, 16, 80, 16, 8, '#FFE4E6', '#BE123C', 2);
  ctx.fillStyle = '#BE123C';
  ctx.font = '800 8px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(coFounder ? 'PRIYA · 2× TIPS' : 'PRIYA ❤', 0, 27);

  ctx.restore();
}

export function drawCustomer(ctx: CanvasRenderingContext2D, assets: SpriteAssets, c: Customer, time: number) {
  const outfits = ['#14B8A6', '#65A30D', '#6366F1'];
  const skinTones = ['#D99B6B', '#C98A5B', '#E3AC7E'];

  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.scale(c.popScale, c.popScale);

  if (c.isVip) {
    ctx.strokeStyle = `rgba(245, 158, 11, ${0.65 + Math.sin(time * 8) * 0.25})`;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, -6, 26, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(38,24,14,0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 15, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  drawRoundedBox(ctx, -13, 0, 26, 15, 7, c.isVip ? '#1E293B' : outfits[c.variant], c.isVip ? '#F59E0B' : COLORS.espresso, 2.6);

  if (c.isVip) {
    drawPortraitHead(ctx, assets.investor, 19, -12, '#F59E0B', '#1E293B', '🤵');
  } else {
    // Distinct expressive hostel buddy head (never confuses with named heroes!)
    ctx.fillStyle = 'rgba(38,24,14,0.2)';
    ctx.beginPath();
    ctx.arc(0, -9, 17, 0, Math.PI * 2);
    ctx.fill();

    // Base face circle
    ctx.fillStyle = skinTones[c.variant];
    ctx.strokeStyle = COLORS.espresso;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, -11, 15.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cozy blush cheeks
    ctx.fillStyle = 'rgba(244, 63, 94, 0.22)';
    ctx.beginPath();
    ctx.arc(-8, -7, 3.2, 0, Math.PI * 2);
    ctx.arc(8, -7, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Hair style per variant
    ctx.fillStyle = c.variant === 1 ? '#3B2314' : '#1E1B18';
    if (c.variant === 0) {
      // Messy curls / cap
      ctx.fillStyle = '#0F766E';
      ctx.beginPath();
      ctx.arc(0, -15, 15, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(-15, -17, 30, 4);
    } else if (c.variant === 1) {
      // Spiky hostel hair + round glasses
      ctx.beginPath();
      ctx.arc(0, -14, 15, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = COLORS.espresso;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.arc(-5.5, -11, 4.2, 0, Math.PI * 2);
      ctx.arc(5.5, -11, 4.2, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Sleek hair + white headphones
      ctx.beginPath();
      ctx.arc(0, -14, 15, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#F8FAFC';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, -13, 16, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.fillStyle = '#F43F5E';
      ctx.beginPath();
      ctx.arc(-15, -10, 4.5, 0, Math.PI * 2);
      ctx.arc(15, -10, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bright eyes & grin
    ctx.fillStyle = '#1F2937';
    ctx.beginPath();
    ctx.arc(-5.5, -11, 2.2, 0, Math.PI * 2);
    ctx.arc(5.5, -11, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.espresso;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(0, -6.5, 4.2, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }

  // Crisp elevated order speech bubble
  if (!c.served && !c.leaving) {
    const by = -46 + Math.sin(time * 4.5 + c.id) * 2;
    drawRoundedBox(ctx, -23, by - 14, 46, 26, 10, c.isVip ? '#FEF3C7' : '#FFFFFF', c.isVip ? '#D97706' : COLORS.espresso, 2.2);
    drawItemIcon(ctx, c.want, 0, by - 1, 0.85);

    const pColor = c.patience > 0.45 ? COLORS.emerald : c.patience > 0.22 ? COLORS.gold : COLORS.red;
    ctx.fillStyle = 'rgba(30,41,59,0.2)';
    ctx.fillRect(-16, by + 13, 32, 4);
    ctx.fillStyle = pColor;
    ctx.fillRect(-16, by + 13, 32 * Math.max(0, c.patience), 4);
  } else if (c.served) {
    ctx.font = '800 18px serif';
    ctx.textAlign = 'center';
    ctx.fillText('😍', 0, -34);
  }

  ctx.restore();
}

export function drawWarden(ctx: CanvasRenderingContext2D, assets: SpriteAssets, raid: WardenRaidState, time: number) {
  if (raid.phase !== 'PATROL' && raid.phase !== 'RESOLVED') return;

  ctx.save();
  ctx.translate(raid.x, raid.y);

  // Sweeping crimson volumetric flashlight beam!
  if (!raid.smiling) {
    const grad = ctx.createRadialGradient(14, -4, 10, 125, -45, 195);
    grad.addColorStop(0, 'rgba(239, 68, 68, 0.62)');
    grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(8, -6);
    ctx.lineTo(195, -165);
    ctx.lineTo(195, 36);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(38,24,14,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 18, 22, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, Math.abs(Math.sin(time * 12)) * -3);

  drawRoundedBox(ctx, -17, -2, 34, 19, 9, '#B5A175', COLORS.espresso, 2.8);
  drawPortraitHead(ctx, assets.shukla, 24, -17, raid.smiling ? '#10B981' : '#DC2626', '#B5A175', '👮');

  drawRoundedBox(ctx, -48, -56, 96, 18, 9, raid.smiling ? '#D1FAE5' : '#FEE2E2', raid.smiling ? '#047857' : '#B91C1C', 2);
  ctx.fillStyle = raid.smiling ? '#047857' : '#B91C1C';
  ctx.font = '800 8.5px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(raid.smiling ? 'WAH BETA! CHAI!' : 'SHUKLA JI RAID!', 0, -44);

  ctx.restore();
}

export function drawCashBundle(ctx: CanvasRenderingContext2D, b: CashBundle, time: number) {
  if (!b.active) return;

  ctx.fillStyle = 'rgba(38,24,14,0.22)';
  ctx.beginPath();
  ctx.ellipse(b.x, b.y + 4, Math.max(6, 12 - b.z * 0.08), 5, 0, 0, Math.PI * 2);
  ctx.fill();

  const sy = b.y - b.z;
  ctx.save();
  ctx.translate(b.x, sy);
  const pulse = b.isGold ? 1 + Math.sin(time * 9 + b.age) * 0.09 : 1;
  ctx.scale(pulse, pulse);

  drawRoundedBox(ctx, -13, -7, 26, 14, 3, b.isGold ? '#FBBF24' : '#10B981', COLORS.espresso, 2.2);
  ctx.fillStyle = b.isGold ? '#FEF9C3' : '#ECFDF5';
  ctx.fillRect(-3.5, -7, 7, 14);
  ctx.fillStyle = COLORS.espresso;
  ctx.font = '800 8px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('₹', 0, 3);

  ctx.restore();
}

export function drawParticles(ctx: CanvasRenderingContext2D, items: Particle[]) {
  for (let i = 0; i < items.length; i++) {
    const p = items[i];
    if (!p.active) continue;
    const t = p.life / p.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.alpha * (1 - t));
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);

    if (p.kind === 'confetti') {
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
    } else if (p.kind === 'heart') {
      ctx.fillStyle = p.color;
      ctx.font = `${Math.round(p.size * 2.2)}px serif`;
      ctx.textAlign = 'center';
      ctx.fillText('❤', 0, p.size * 0.6);
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size * (p.kind === 'steam' ? 1 + t * 0.9 : 1 - t * 0.3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawFloatingTexts(ctx: CanvasRenderingContext2D, items: FloatingText[]) {
  ctx.save();
  ctx.textAlign = 'center';
  for (let i = 0; i < items.length; i++) {
    const f = items[i];
    if (!f.active) continue;
    const t = f.life / f.maxLife;
    ctx.globalAlpha = Math.max(0, 1 - Math.pow(t, 1.6));
    const size = Math.round(14 * f.scale);
    ctx.font = `800 ${size}px "Fredoka", sans-serif`;
    ctx.lineWidth = 4;
    ctx.strokeStyle = COLORS.espresso;
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.restore();
}

export function drawTutorialPointer(ctx: CanvasRenderingContext2D, x: number, y: number, label: string, time: number) {
  const bob = Math.sin(time * 6.5) * 6;
  ctx.save();
  ctx.translate(x, y - 54 + bob);

  const w = Math.max(106, label.length * 7.2 + 22);
  drawRoundedBox(ctx, -w / 2, -24, w, 24, 12, '#F59E0B', COLORS.espresso, 2.5);
  ctx.fillStyle = COLORS.espresso;
  ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, 0, -9);

  ctx.fillStyle = '#F59E0B';
  ctx.strokeStyle = COLORS.espresso;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-8, -1);
  ctx.lineTo(8, -1);
  ctx.lineTo(0, 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}
