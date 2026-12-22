import { COLORS, PADS, ROOM_BOUNDS, STATIONS, WORLD_H, WORLD_W } from './constants.ts';
import type { CashBundle, ChotuState, Customer, FloatingText, ItemType, Particle, StationState, WardenRaidState } from './types.ts';

// Procedural Retina Vector Art Renderer — Warm Tactile Indie Toybox style
// (clean espresso outlines, soft contact shadows, high figure-ground contrast)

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

/** Pre-bakes static Room 304 floor, rug, walls, posters, and corridor ONCE onto an offscreen canvas */
export function buildRoomCache(dpr: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.round(WORLD_W * dpr);
  c.height = Math.round(WORLD_H * dpr);
  const ctx = c.getContext('2d')!;
  ctx.scale(dpr, dpr);

  // Outer warm wood background
  ctx.fillStyle = '#332218';
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);

  // Corridor floor (bottom band)
  ctx.fillStyle = COLORS.corridor;
  ctx.fillRect(36, 470, WORLD_W - 72, 120);
  ctx.strokeStyle = '#C9D6E2';
  ctx.lineWidth = 1.5;
  for (let gx = 36; gx < WORLD_W - 36; gx += 48) {
    ctx.beginPath();
    ctx.moveTo(gx, 470);
    ctx.lineTo(gx, 590);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(36, 530);
  ctx.lineTo(WORLD_W - 36, 530);
  ctx.stroke();

  // Room 304 warm cream tiled floor
  drawRoundedBox(ctx, 48, 52, WORLD_W - 96, 422, 18, COLORS.cream, COLORS.espresso, 5);

  // Subtle floor tile grid
  ctx.save();
  roundRectPath(ctx, 52, 56, WORLD_W - 104, 414, 14);
  ctx.clip();
  ctx.strokeStyle = COLORS.creamGrout;
  ctx.lineWidth = 1.5;
  for (let x = 52; x < WORLD_W - 52; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 56);
    ctx.lineTo(x, 470);
    ctx.stroke();
  }
  for (let y = 56; y < 470; y += 48) {
    ctx.beginPath();
    ctx.moveTo(52, y);
    ctx.lineTo(WORLD_W - 52, y);
    ctx.stroke();
  }

  // Alternating soft warm tile tint
  ctx.fillStyle = 'rgba(233, 219, 192, 0.28)';
  for (let ix = 0; ix < 20; ix++) {
    for (let iy = 0; iy < 10; iy++) {
      if ((ix + iy) % 2 === 0) {
        ctx.fillRect(52 + ix * 48, 56 + iy * 48, 48, 48);
      }
    }
  }

  // Top hostel wall accent band
  ctx.fillStyle = '#E8D5B7';
  ctx.fillRect(52, 52, WORLD_W - 104, 44);
  ctx.strokeStyle = '#C9AF89';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(52, 96);
  ctx.lineTo(WORLD_W - 52, 96);
  ctx.stroke();

  // Fairy lights string along the back wall!
  ctx.strokeStyle = '#5B4030';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(64, 62);
  ctx.quadraticCurveTo(260, 82, 480, 64);
  ctx.quadraticCurveTo(700, 82, 896, 62);
  ctx.stroke();
  for (let i = 0; i < 15; i++) {
    const t = i / 14;
    const lx = 74 + t * (WORLD_W - 148);
    const ly = 64 + Math.sin(t * Math.PI * 2) * 0 + Math.abs(Math.sin(t * Math.PI)) * 10;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(253, 224, 71, 0.35)' : 'rgba(251, 146, 60, 0.28)';
    ctx.beginPath();
    ctx.arc(lx, ly + 4, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#FDBA74';
    ctx.beginPath();
    ctx.arc(lx, ly + 4, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Funny wall posters
  drawWallPoster(ctx, 308, 60, 74, 28, '#DBEAFE', '#1D4ED8', '75% YA OUT');
  drawWallPoster(ctx, 594, 60, 82, 28, '#FEF3C7', '#B45309', 'MAGGI > MESS');

  // Cozy central woven terracotta rug
  drawRoundedBox(ctx, 360, 268, 240, 118, 16, COLORS.rug, COLORS.rugBorder, 4);
  drawRoundedBox(ctx, 376, 282, 208, 90, 10, '#D47B5F', '#F3D8C2', 2);
  ctx.fillStyle = 'rgba(255, 248, 235, 0.26)';
  ctx.font = '700 13px "Fredoka", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ROOM 304 · JUGAAD HQ', 480, 332);

  // Subtle dashed aisle lane guide to Serving Counter
  ctx.fillStyle = 'rgba(16, 185, 129, 0.08)';
  ctx.fillRect(430, 386, 100, 82);

  // Subtle room border trim
  ctx.restore();

  // Serving doorway cutout opening in bottom wall
  ctx.fillStyle = COLORS.corridor;
  ctx.fillRect(390, 462, 180, 22);

  // Door mat in corridor
  drawRoundedBox(ctx, 418, 488, 124, 26, 8, '#9A7254', COLORS.espresso, 2.5);
  ctx.fillStyle = '#F5ECD7';
  ctx.font = '700 9px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('NO CREDIT · ONLY UPI', 480, 504);

  // Tiny Room 304 brass plaque on corridor wall
  drawRoundedBox(ctx, 78, 462, 86, 24, 6, '#F59E0B', COLORS.espresso, 2.5);
  ctx.fillStyle = COLORS.espresso;
  ctx.font = '800 11px "Fredoka", sans-serif';
  ctx.fillText('ROOM 304', 121, 478);

  // Subtle potted hostel plant corner decor
  drawCornerPlant(ctx, 76, 118);
  drawCornerPlant(ctx, 884, 118);

  // Subtle label in corridor
  ctx.fillStyle = 'rgba(51, 65, 85, 0.35)';
  ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('HOSTEL CORRIDOR · WARDEN PATROL ZONE', ROOM_BOUNDS.maxX, 580);

  return c;
}

function drawWallPoster(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  bg: string,
  ink: string,
  label: string
) {
  drawRoundedBox(ctx, x, y, w, h, 4, bg, COLORS.espresso, 2);
  ctx.fillStyle = ink;
  ctx.font = '800 8px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 3);
}

function drawCornerPlant(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = 'rgba(61,43,31,0.18)';
  ctx.beginPath();
  ctx.ellipse(x, y + 6, 18, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#C2410C';
  ctx.strokeStyle = COLORS.espresso;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x, y, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const a = (Math.PI * 2 * i) / 5 + 0.3;
    ctx.fillStyle = i % 2 === 0 ? '#16A34A' : '#22C55E';
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * 9, y + Math.sin(a) * 9 - 2, 7, 4.5, a, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

export function drawPadRing(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  progress: number,
  label: string,
  subLabel?: string,
  pulse = 0,
  dashed = false
) {
  const rad = r + Math.sin(pulse) * 2.5;

  ctx.save();
  // Soft floor glow
  ctx.fillStyle = `${color}22`;
  ctx.beginPath();
  ctx.arc(x, y, rad, 0, Math.PI * 2);
  ctx.fill();

  // Outer ring
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.5;
  if (dashed) ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(x, y, rad, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Progress arc
  if (progress > 0.005) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x, y, rad - 3, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, progress));
    ctx.stroke();
  }

  // Label pill
  ctx.fillStyle = '#FFFBF2';
  ctx.strokeStyle = COLORS.espresso;
  ctx.lineWidth = 2;
  const pillW = Math.max(76, label.length * 7.8 + 18);
  roundRectPath(ctx, x - pillW / 2, y - 12, pillW, subLabel ? 26 : 22, 11);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = COLORS.espresso;
  ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x, y + (subLabel ? 0 : 3));

  if (subLabel) {
    ctx.fillStyle = color;
    ctx.font = '800 10px "JetBrains Mono", monospace';
    ctx.fillText(subLabel, x, y + 11);
  }
  ctx.restore();
}

export function drawStation(ctx: CanvasRenderingContext2D, st: StationState, time: number, playerNear: boolean) {
  const cfg = STATIONS[st.id];
  const x = cfg.x;
  const y = cfg.y;

  // Floor pad
  if (!st.unlocked) {
    const remaining = Math.max(0, Math.ceil(cfg.cost - st.paidToward));
    const progress = st.paidToward / cfg.cost;
    drawPadRing(
      ctx,
      cfg.padX,
      cfg.padY,
      cfg.padR,
      COLORS.teal,
      progress,
      `UNLOCK`,
      `₹${remaining}`,
      time * 4,
      true
    );
  } else {
    drawPadRing(
      ctx,
      cfg.padX,
      cfg.padY,
      cfg.padR,
      cfg.color,
      st.craftProgress,
      cfg.shortLabel,
      playerNear ? 'CRAFTING' : `₹${cfg.price}`,
      time * 2.5
    );
  }

  // Station table silhouette
  ctx.save();
  ctx.translate(x, y);
  const bounce = st.unlockBounce > 0 ? 1 + Math.sin(st.unlockBounce * Math.PI) * 0.22 : 1;
  ctx.scale(bounce, bounce);

  // Contact shadow
  ctx.fillStyle = 'rgba(61,43,31,0.22)';
  roundRectPath(ctx, -64, -22, 128, 66, 16);
  ctx.fill();

  // Countertop
  const alpha = st.unlocked ? 1 : 0.42;
  ctx.globalAlpha = alpha;
  drawRoundedBox(ctx, -62, -30, 124, 62, 14, st.unlocked ? COLORS.woodLight : '#CBD5E1', COLORS.espresso, 3.5);
  drawRoundedBox(ctx, -56, -24, 112, 46, 10, st.unlocked ? '#B78A68' : '#E2E8F0', '#5E402B', 2);

  if (st.id === 'kettle') {
    // Electric Kettle
    ctx.fillStyle = '#E2E8F0';
    ctx.strokeStyle = COLORS.espresso;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-20, -2, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.arc(-20, -2, 7, 0, Math.PI * 2);
    ctx.fill();
    // Handle
    drawRoundedBox(ctx, -4, -7, 11, 10, 4, '#334155', COLORS.espresso, 2);
    // Maggi bowl tray
    ctx.fillStyle = '#FDE047';
    ctx.strokeStyle = COLORS.espresso;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(26, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(26, 0, 8, 0, Math.PI * 1.4);
    ctx.stroke();
  } else if (st.id === 'xerox') {
    // Xerox Printer body
    drawRoundedBox(ctx, -38, -18, 76, 38, 8, '#F8FAFC', COLORS.espresso, 3);
    drawRoundedBox(ctx, -28, -12, 42, 22, 4, '#334155', COLORS.espresso, 2);
    // Blinking green ready LED
    ctx.fillStyle = Math.sin(time * 8) > 0 ? '#10B981' : '#064E3B';
    ctx.beginPath();
    ctx.arc(26, -6, 4.5, 0, Math.PI * 2);
    ctx.fill();
    // Output paper sheet
    const slide = st.craftProgress * 10;
    drawRoundedBox(ctx, -20, 8 + slide * 0.4, 34, 16, 2, '#FFFFFF', COLORS.espresso, 1.8);
  } else {
    // Freelance Coding Desk
    drawRoundedBox(ctx, -36, -18, 56, 34, 6, '#1E293B', COLORS.espresso, 3);
    drawRoundedBox(ctx, -30, -13, 44, 22, 3, '#0F172A', '#38BDF8', 1.8);
    ctx.fillStyle = '#38BDF8';
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('</>', -8, 2);
    // Coffee mug
    ctx.fillStyle = '#F43F5E';
    ctx.strokeStyle = COLORS.espresso;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(32, -2, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#451A03';
    ctx.beginPath();
    ctx.arc(32, -2, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;
  ctx.fillStyle = '#FFFBF2';
  ctx.strokeStyle = COLORS.espresso;
  ctx.lineWidth = 4;
  ctx.font = '800 11px "Fredoka", sans-serif';
  ctx.textAlign = 'center';
  ctx.strokeText(cfg.label.toUpperCase(), 0, -37);
  ctx.fillText(cfg.label.toUpperCase(), 0, -37);

  ctx.restore();
}

export function drawSpecialPadsAndCounter(
  ctx: CanvasRenderingContext2D,
  studyProgress: number,
  chotuHired: boolean,
  chotuPaid: number,
  raidActive: boolean,
  time: number,
  attendance: number,
  chaiShieldCharges: number
) {
  // 1. Biometric Study Desk (Left)
  const attUrgent = attendance < 76;
  drawPadRing(
    ctx,
    PADS.study.x,
    PADS.study.y,
    PADS.study.r,
    attUrgent ? COLORS.red : COLORS.blue,
    studyProgress,
    'STUDY DESK',
    attUrgent ? 'LOW ATT!' : '+12% ATT',
    attUrgent ? time * 9 : time * 2.4
  );
  // Small wooden desk icon on far left
  drawRoundedBox(ctx, 56, 326, 40, 60, 8, COLORS.woodLight, COLORS.espresso, 3);
  drawRoundedBox(ctx, 64, 336, 24, 30, 3, '#EFF6FF', COLORS.blue, 2);
  ctx.fillStyle = COLORS.blue;
  ctx.fillRect(68, 344, 16, 3);
  ctx.fillRect(68, 351, 12, 3);

  // 2. Hire Chotu Pad (only until hired)
  if (!chotuHired) {
    const rem = Math.max(0, Math.ceil(PADS.hireChotu.cost - chotuPaid));
    drawPadRing(
      ctx,
      PADS.hireChotu.x,
      PADS.hireChotu.y,
      PADS.hireChotu.r,
      COLORS.gold,
      chotuPaid / PADS.hireChotu.cost,
      'HIRE CHOTU',
      `₹${rem}`,
      time * 4.2,
      true
    );
  }

  // 3. Hide / Adrak Chai Bribe Pad (Right)
  drawPadRing(
    ctx,
    PADS.hideChai.x,
    PADS.hideChai.y,
    PADS.hideChai.r,
    raidActive ? COLORS.red : '#D97706',
    raidActive ? (Math.sin(time * 12) + 1) / 2 : 0,
    raidActive ? 'HIDE / CHAI!' : chaiShieldCharges > 0 ? 'CHAI READY' : 'CHAI NOOK',
    raidActive ? 'GO NOW!' : chaiShieldCharges > 0 ? `${chaiShieldCharges} SHIELD` : 'DODGE RAID',
    raidActive ? time * 12 : time * 2
  );
  // Cozy cupboard / tea flask prop on far right
  drawRoundedBox(ctx, 864, 326, 40, 60, 8, '#D97706', COLORS.espresso, 3);
  ctx.fillStyle = '#FEF3C7';
  ctx.strokeStyle = COLORS.espresso;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(884, 356, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 4. Serving Counter (Doorway bottom-center)
  drawPadRing(ctx, PADS.counter.padX, PADS.counter.padY, PADS.counter.padR, COLORS.emerald, 0, 'SERVE HERE', undefined, time * 2.5);

  ctx.save();
  ctx.fillStyle = 'rgba(61,43,31,0.22)';
  roundRectPath(ctx, 392, 444, 176, 42, 12);
  ctx.fill();
  drawRoundedBox(ctx, 390, 440, 180, 40, 12, COLORS.wood, COLORS.espresso, 3.5);
  drawRoundedBox(ctx, 396, 444, 168, 28, 8, COLORS.woodLight, '#5E402B', 2);

  // Mini UPI QR Standee on counter edge
  drawRoundedBox(ctx, 526, 434, 24, 26, 4, '#FFFFFF', COLORS.espresso, 2);
  ctx.fillStyle = COLORS.emerald;
  ctx.fillRect(531, 439, 14, 4);
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(531, 446, 6, 6);
  ctx.fillRect(539, 446, 6, 6);
  ctx.fillRect(531, 453, 14, 3);

  ctx.fillStyle = '#FEF08A';
  ctx.font = '800 9px "Fredoka", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SERVING COUNTER', 462, 461);
  ctx.restore();
}

export function drawItemIcon(ctx: CanvasRenderingContext2D, item: ItemType, x: number, y: number, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (item === 'maggi') {
    // Yellow steaming Maggi bowl
    ctx.fillStyle = '#F59E0B';
    ctx.strokeStyle = COLORS.espresso;
    ctx.lineWidth = 2.4;
    roundRectPath(ctx, -14, -7, 28, 14, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FDE047';
    roundRectPath(ctx, -12, -9, 24, 7, 3);
    ctx.fill();
    ctx.stroke();
  } else if (item === 'labfile') {
    // White spiral-bound lab file with teal edge
    drawRoundedBox(ctx, -14, -8, 28, 16, 3, '#FFFFFF', COLORS.espresso, 2.2);
    ctx.fillStyle = COLORS.teal;
    ctx.fillRect(-14, -8, 6, 16);
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(6, 0, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Glowing silver-cyan freelance laptop/code module
    drawRoundedBox(ctx, -15, -8, 30, 16, 4, '#1E293B', COLORS.espresso, 2.2);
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
    const drawY = y - 28 - i * 13 + Math.sin(walkPhase + i * 0.45) * 2.2;
    drawItemIcon(ctx, items[i], x + ox, drawY, 0.95);
  }
}

export function drawPlayer(
  ctx: CanvasRenderingContext2D,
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

  // Soft contact shadow
  ctx.fillStyle = 'rgba(61,43,31,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 14, 18, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  const squash = 1 + Math.sin(walkPhase * 2) * 0.055 * speedNorm;
  const bob = Math.abs(Math.sin(walkPhase)) * 3.5 * speedNorm;
  ctx.translate(0, -bob);
  ctx.scale(squash, 1 / squash);

  if (hiding) ctx.globalAlpha = 0.6;

  // Aura if Priya Co-Founder boost active
  if (hasPriyaBoost) {
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 26 + Math.sin(walkPhase * 2) * 2, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Hoodie body (coral + indigo)
  ctx.fillStyle = '#F97316';
  ctx.strokeStyle = COLORS.espresso;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, 4, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Indigo shoulder trim
  ctx.fillStyle = '#4F46E5';
  ctx.beginPath();
  ctx.arc(0, 8, 12, 0, Math.PI);
  ctx.fill();

  // Head
  ctx.fillStyle = '#E09F6D';
  ctx.beginPath();
  ctx.arc(0, -10, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Messy hair tuft
  ctx.fillStyle = '#291B14';
  ctx.beginPath();
  ctx.arc(0, -14, 13.5, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-10, -21);
  ctx.lineTo(-2, -29);
  ctx.lineTo(4, -22);
  ctx.lineTo(10, -27);
  ctx.lineTo(12, -16);
  ctx.closePath();
  ctx.fill();

  // Expressive eyes
  const ex = facingX * 2.5;
  ctx.fillStyle = '#1F2937';
  ctx.beginPath();
  ctx.arc(-4.5 + ex, -10, 2.2, 0, Math.PI * 2);
  ctx.arc(4.5 + ex, -10, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // Smile
  ctx.strokeStyle = COLORS.espresso;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(ex, -6, 4.2, 0.15, Math.PI - 0.15);
  ctx.stroke();

  ctx.restore();
}

export function drawChotu(ctx: CanvasRenderingContext2D, chotu: ChotuState, turbo: boolean, time: number) {
  if (!chotu.hired) return;
  ctx.save();
  ctx.translate(chotu.x, chotu.y);

  ctx.fillStyle = 'rgba(61,43,31,0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 15, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  const bob = Math.abs(Math.sin(chotu.walkPhase)) * 2.8;
  ctx.translate(0, -bob);

  if (turbo) {
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.6)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 21 + Math.sin(time * 14) * 2, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Mustard tee
  ctx.fillStyle = '#FACC15';
  ctx.strokeStyle = COLORS.espresso;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(0, 4, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.fillStyle = '#D99361';
  ctx.beginPath();
  ctx.arc(0, -8, 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cute cap
  ctx.fillStyle = '#0EA5E9';
  ctx.beginPath();
  ctx.arc(0, -11, 11.5, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tiny glasses
  ctx.strokeStyle = COLORS.espresso;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(-4, -7.5, 3, 0, Math.PI * 2);
  ctx.arc(4, -7.5, 3, 0, Math.PI * 2);
  ctx.stroke();

  // Tiny label
  ctx.fillStyle = '#FFFBF2';
  ctx.font = '800 8px "Fredoka", sans-serif';
  ctx.textAlign = 'center';
  ctx.strokeStyle = COLORS.espresso;
  ctx.lineWidth = 3;
  ctx.strokeText(turbo ? 'TURBO CHOTU' : 'CHOTU', 0, 25);
  ctx.fillText(turbo ? 'TURBO CHOTU' : 'CHOTU', 0, 25);

  ctx.restore();

  drawCarryStack(ctx, chotu.carry, chotu.x, chotu.y + 4, chotu.stackOffsets, chotu.walkPhase);
}

export function drawPriyaCameo(ctx: CanvasRenderingContext2D, x: number, y: number, bond: number, coFounder: boolean, time: number) {
  if (!coFounder && bond < 60) return;

  ctx.save();
  ctx.translate(x, y);

  // Soft rose heart aura
  ctx.fillStyle = 'rgba(244, 63, 94, 0.16)';
  ctx.beginPath();
  ctx.arc(0, 2, 27 + Math.sin(time * 4) * 3, 0, Math.PI * 2);
  ctx.fill();

  const bob = Math.sin(time * 3.2) * 2.2;
  ctx.translate(0, bob);

  // Shadow
  ctx.fillStyle = 'rgba(61,43,31,0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 14, 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pastel-rose jacket
  ctx.fillStyle = '#FB7185';
  ctx.strokeStyle = COLORS.espresso;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(0, 4, 15.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head + ponytail
  ctx.fillStyle = '#291B14';
  ctx.beginPath();
  ctx.arc(11, -13, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#E09F6D';
  ctx.beginPath();
  ctx.arc(0, -9, 12.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#291B14';
  ctx.beginPath();
  ctx.arc(0, -12, 12.5, Math.PI, Math.PI * 2);
  ctx.fill();

  // Eyes + warm smile
  ctx.fillStyle = '#1F2937';
  ctx.beginPath();
  ctx.arc(-4, -9, 1.9, 0, Math.PI * 2);
  ctx.arc(4, -9, 1.9, 0, Math.PI * 2);
  ctx.fill();

  // Tag
  ctx.fillStyle = '#FFE4E6';
  ctx.strokeStyle = '#BE123C';
  ctx.lineWidth = 2;
  roundRectPath(ctx, -38, 17, 76, 16, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#BE123C';
  ctx.font = '800 8.5px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(coFounder ? 'PRIYA · 2× TIPS' : 'PRIYA ❤️', 0, 28);

  ctx.restore();
}

export function drawCustomer(ctx: CanvasRenderingContext2D, c: Customer, time: number) {
  const outfits = ['#14B8A6', '#84CC16', '#64748B'];
  const bodyColor = c.isVip ? '#1E293B' : outfits[c.variant];

  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.scale(c.popScale, c.popScale);

  // Golden VIP aura
  if (c.isVip) {
    ctx.strokeStyle = `rgba(245, 158, 11, ${0.55 + Math.sin(time * 8) * 0.25})`;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, 23, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(61,43,31,0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 15, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Body
  ctx.fillStyle = bodyColor;
  ctx.strokeStyle = c.isVip ? '#F59E0B' : COLORS.espresso;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 4, 14.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.fillStyle = '#D99361';
  ctx.strokeStyle = COLORS.espresso;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, -8, 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hair
  ctx.fillStyle = '#261A12';
  ctx.beginPath();
  ctx.arc(0, -11, 11.2, Math.PI, Math.PI * 2);
  ctx.fill();

  // Desired item speech bubble (only when waiting)
  if (!c.served && !c.leaving) {
    const bx = 0;
    const by = -38 + Math.sin(time * 5 + c.id) * 2;
    ctx.fillStyle = c.isVip ? '#FEF3C7' : '#FFFFFF';
    ctx.strokeStyle = c.isVip ? '#D97706' : COLORS.espresso;
    ctx.lineWidth = 2.2;
    roundRectPath(ctx, bx - 22, by - 14, 44, 26, 9);
    ctx.fill();
    ctx.stroke();

    drawItemIcon(ctx, c.want, bx, by - 1, 0.85);

    // Patience bar beneath bubble
    const pColor = c.patience > 0.45 ? COLORS.emerald : c.patience > 0.22 ? COLORS.gold : COLORS.red;
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(bx - 16, by + 13, 32, 4);
    ctx.fillStyle = pColor;
    ctx.fillRect(bx - 16, by + 13, 32 * Math.max(0, c.patience), 4);
  } else if (c.served) {
    ctx.fillStyle = '#10B981';
    ctx.font = '800 13px "Fredoka", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('😍', 0, -28);
  }

  ctx.restore();
}

export function drawWarden(ctx: CanvasRenderingContext2D, raid: WardenRaidState, time: number) {
  if (raid.phase !== 'PATROL' && raid.phase !== 'RESOLVED') return;

  ctx.save();
  ctx.translate(raid.x, raid.y);

  // Sweeping crimson flashlight cone!
  if (!raid.smiling) {
    const grad = ctx.createRadialGradient(12, 0, 10, 120, -40, 175);
    grad.addColorStop(0, 'rgba(239, 68, 68, 0.55)');
    grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(8, -4);
    ctx.lineTo(180, -145);
    ctx.lineTo(180, 35);
    ctx.closePath();
    ctx.fill();
  }

  // Shadow
  ctx.fillStyle = 'rgba(61,43,31,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 16, 21, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  const waddle = Math.sin(time * 12) * 3;
  ctx.translate(0, Math.abs(waddle) * -0.8);

  // Khaki safari shirt
  ctx.fillStyle = '#B5A175';
  ctx.strokeStyle = COLORS.espresso;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, 4, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.fillStyle = '#D99361';
  ctx.beginPath();
  ctx.arc(0, -11, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Iconic thick handlebar mustache!
  ctx.fillStyle = '#1F2937';
  ctx.beginPath();
  ctx.ellipse(-6, -5, 7, 3.2, -0.15, 0, Math.PI * 2);
  ctx.ellipse(6, -5, 7, 3.2, 0.15, 0, Math.PI * 2);
  ctx.fill();

  // Glasses
  ctx.strokeStyle = COLORS.espresso;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-5, -12, 4, 0, Math.PI * 2);
  ctx.arc(5, -12, 4, 0, Math.PI * 2);
  ctx.stroke();

  // Tag
  drawRoundedBox(ctx, -46, -42, 92, 18, 9, raid.smiling ? '#D1FAE5' : '#FEE2E2', raid.smiling ? '#047857' : '#B91C1C', 2);
  ctx.fillStyle = raid.smiling ? '#047857' : '#B91C1C';
  ctx.font = '800 8.5px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(raid.smiling ? 'WAH BETA! CHAI!' : 'SHUKLA JI RAID!', 0, -30);

  ctx.restore();
}

export function drawCashBundle(ctx: CanvasRenderingContext2D, b: CashBundle, time: number) {
  if (!b.active) return;

  // Ground drop shadow
  ctx.fillStyle = 'rgba(61,43,31,0.22)';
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
  const bob = Math.sin(time * 7) * 7;
  ctx.save();
  ctx.translate(x, y - 58 + bob);

  drawRoundedBox(ctx, -56, -22, 112, 22, 11, '#F59E0B', COLORS.espresso, 2.5);
  ctx.fillStyle = COLORS.espresso;
  ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, 0, -8);

  // Down arrow triangle
  ctx.fillStyle = '#F59E0B';
  ctx.strokeStyle = COLORS.espresso;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-8, 0);
  ctx.lineTo(8, 0);
  ctx.lineTo(0, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}
