import type { CharacterId, Direction } from './types.ts';

// Authentic Pokémon Emerald / FireRed style 16×24 full-body GBA pixel-art sprites
// Cached to offscreen canvases once and drawn crisp with imageSmoothingEnabled = false!

interface Palette {
  hair: string;
  hairHi: string;
  skin: string;
  skinShade: string;
  shirt: string;
  shirtShade: string;
  accent: string;
  pants: string;
  shoe: string;
  outline: string;
  accessory?: 'glasses' | 'mustache' | 'cap' | 'ponytail' | 'headphones' | 'blazer' | 'saree' | 'bun';
}

const O = '#241711';

const CHAR_PALETTES: Record<CharacterId, Palette> = {
  ROHAN: { hair: '#2B1B14', hairHi: '#4E342E', skin: '#E5A878', skinShade: '#C9895B', shirt: '#F97316', shirtShade: '#C2410C', accent: '#4F46E5', pants: '#334155', shoe: '#F8FAFC', outline: O },
  PRIYA: { hair: '#221510', hairHi: '#3E2723', skin: '#E6AF82', skinShade: '#CA8E60', shirt: '#FB7185', shirtShade: '#E11D48', accent: '#0D9488', pants: '#1E293B', shoe: '#FCE7F3', outline: O, accessory: 'ponytail' },
  CHOTU: { hair: '#2A1B14', hairHi: '#4A3228', skin: '#D99B6B', skinShade: '#B97C4F', shirt: '#FACC15', shirtShade: '#CA8A04', accent: '#0EA5E9', pants: '#475569', shoe: '#FEF08A', outline: O, accessory: 'glasses' },
  KABIR: { hair: '#18181B', hairHi: '#3F3F46', skin: '#E7B084', skinShade: '#C98E62', shirt: '#1E293B', shirtShade: '#0F172A', accent: '#EF4444', pants: '#09090B', shoe: '#E2E8F0', outline: O, accessory: 'blazer' },
  SHUKLA: { hair: '#3F3F46', hairHi: '#71717A', skin: '#D99A6A', skinShade: '#BA7C50', shirt: '#C2B280', shirtShade: '#9A8A58', accent: '#DC2626', pants: '#5C533B', shoe: '#292524', outline: O, accessory: 'mustache' },
  CHATURVEDI: { hair: '#52525B', hairHi: '#A1A1AA', skin: '#DDA072', skinShade: '#BD8154', shirt: '#94A3B8', shirtShade: '#64748B', accent: '#DC2626', pants: '#334155', shoe: '#1F2937', outline: O, accessory: 'glasses' },
  BUNTY: { hair: '#291B14', hairHi: '#4D3326', skin: '#D99B6B', skinShade: '#BA7E52', shirt: '#D97706', shirtShade: '#92400E', accent: '#FEF3C7', pants: '#3B2F2F', shoe: '#FDE68A', outline: O, accessory: 'mustache' },
  DAD: { hair: '#3F3F46', hairHi: '#71717A', skin: '#DA9E70', skinShade: '#BA7E52', shirt: '#EAB308', shirtShade: '#A16207', accent: '#075E54', pants: '#475569', shoe: '#3B2F2F', outline: O, accessory: 'mustache' },
  INVESTOR: { hair: '#1E1B18', hairHi: '#44403C', skin: '#DF9F70', skinShade: '#C18254', shirt: '#0F172A', shirtShade: '#020617', accent: '#F59E0B', pants: '#1E293B', shoe: '#0F172A', outline: O, accessory: 'blazer' },
  RAMESH: { hair: '#475569', hairHi: '#94A3B8', skin: '#C98A5B', skinShade: '#A66C40', shirt: '#10B981', shirtShade: '#047857', accent: '#FEF3C7', pants: '#334155', shoe: '#451A03', outline: O, accessory: 'mustache' },
  MEERA: { hair: '#1F1510', hairHi: '#3E2723', skin: '#E3AA7E', skinShade: '#C58A5E', shirt: '#0D9488', shirtShade: '#115E59', accent: '#FDE047', pants: '#1E293B', shoe: '#CCFBF1', outline: O, accessory: 'glasses' },
  BAHADUR: { hair: '#27272A', hairHi: '#52525B', skin: '#C98A5B', skinShade: '#A86E42', shirt: '#1E3A8A', shirtShade: '#172554', accent: '#FACC15', pants: '#1E293B', shoe: '#09090B', outline: O, accessory: 'cap' },
  GOLU: { hair: '#18181B', hairHi: '#27272A', skin: '#D49263', skinShade: '#B27245', shirt: '#B91C1C', shirtShade: '#7F1D1D', accent: '#111827', pants: '#18181B', shoe: '#EF4444', outline: O },
  DIDI: { hair: '#1F1510', hairHi: '#3B2820', skin: '#DDA172', skinShade: '#BE8254', shirt: '#7C3AED', shirtShade: '#5B21B6', accent: '#FDE047', pants: '#4C1D95', shoe: '#E9D5FF', outline: O, accessory: 'bun' },
  SYSTEM: { hair: '#2B1B14', hairHi: '#4E342E', skin: '#E5A878', skinShade: '#C9895B', shirt: '#F59E0B', shirtShade: '#B45309', accent: '#FFFFFF', pants: '#334155', shoe: '#F8FAFC', outline: O },
};

const spriteCache = new Map<string, HTMLCanvasElement>();

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

/**
 * Generates a crisp 16×24 pixel-art character frame (0 = idle, 1 = step left, 2 = step right)
 */
function buildFrame(charId: CharacterId, dir: Direction, frame: 0 | 1 | 2): HTMLCanvasElement {
  const key = `${charId}:${dir}:${frame}`;
  const existing = spriteCache.get(key);
  if (existing) return existing;

  const p = CHAR_PALETTES[charId];
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 24;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const stepBob = frame === 0 ? 0 : 1;
  const yOff = -stepBob;

  // Outline silhouette helper for head
  const isSide = dir === 'left' || dir === 'right';
  const flip = dir === 'left';

  ctx.save();
  if (flip) {
    ctx.translate(16, 0);
    ctx.scale(-1, 1);
  }

  // ---- HAIR / HEAD (y: 1..11) ----
  if (p.accessory === 'bun') {
    px(ctx, 5, 0 + yOff, 6, 3, p.outline);
    px(ctx, 6, 1 + yOff, 4, 2, p.hair);
  }
  if (p.accessory === 'ponytail') {
    if (isSide) {
      px(ctx, 0, 5 + yOff, 4, 5, p.outline);
      px(ctx, 1, 6 + yOff, 2, 3, p.hair);
    } else if (dir === 'up') {
      px(ctx, 6, 8 + yOff, 4, 4, p.outline);
      px(ctx, 7, 8 + yOff, 2, 3, p.hair);
    } else {
      px(ctx, 11, 5 + yOff, 3, 5, p.outline);
      px(ctx, 12, 6 + yOff, 2, 3, p.hair);
    }
  }

  // Head outer box
  px(ctx, 3, 2 + yOff, 10, 9, p.outline);
  px(ctx, 4, 1 + yOff, 8, 11, p.outline);

  if (dir === 'up') {
    // Back of head (full hair)
    px(ctx, 4, 2 + yOff, 8, 9, p.hair);
    px(ctx, 5, 2 + yOff, 5, 3, p.hairHi);
    px(ctx, 4, 9 + yOff, 8, 2, p.skinShade);
  } else if (isSide) {
    // Side profile
    px(ctx, 4, 2 + yOff, 8, 4, p.hair);
    px(ctx, 4, 3 + yOff, 3, 5, p.hair);
    px(ctx, 5, 2 + yOff, 4, 2, p.hairHi);
    px(ctx, 6, 5 + yOff, 6, 6, p.skin);
    px(ctx, 6, 10 + yOff, 6, 1, p.skinShade);
    // Eye
    px(ctx, 10, 6 + yOff, 1, 2, '#111827');
    if (p.accessory === 'glasses') {
      px(ctx, 9, 6 + yOff, 3, 1, '#1E293B');
      px(ctx, 9, 8 + yOff, 3, 1, '#1E293B');
    }
    if (p.accessory === 'mustache') {
      px(ctx, 9, 9 + yOff, 3, 1, '#1F2937');
    }
  } else {
    // Front facing
    px(ctx, 4, 2 + yOff, 8, 4, p.hair);
    px(ctx, 5, 2 + yOff, 5, 2, p.hairHi);
    px(ctx, 4, 5 + yOff, 8, 6, p.skin);
    px(ctx, 4, 10 + yOff, 8, 1, p.skinShade);
    // Bangs
    px(ctx, 4, 4 + yOff, 2, 2, p.hair);
    px(ctx, 10, 4 + yOff, 2, 2, p.hair);
    // Eyes
    px(ctx, 5, 7 + yOff, 2, 2, '#111827');
    px(ctx, 9, 7 + yOff, 2, 2, '#111827');
    px(ctx, 5, 7 + yOff, 1, 1, '#FFFFFF');
    px(ctx, 9, 7 + yOff, 1, 1, '#FFFFFF');
    // Subtle cheek blush for Priya / Meera
    if (charId === 'PRIYA' || charId === 'MEERA') {
      px(ctx, 4, 9 + yOff, 1, 1, '#FDA4AF');
      px(ctx, 11, 9 + yOff, 1, 1, '#FDA4AF');
    }
    if (p.accessory === 'glasses') {
      px(ctx, 4, 6 + yOff, 4, 1, '#1E293B');
      px(ctx, 8, 6 + yOff, 4, 1, '#1E293B');
      px(ctx, 7, 7 + yOff, 2, 1, '#1E293B');
    }
    if (p.accessory === 'mustache') {
      px(ctx, 5, 9 + yOff, 6, 1, '#1F2937');
      px(ctx, 4, 10 + yOff, 2, 1, '#1F2937');
      px(ctx, 10, 10 + yOff, 2, 1, '#1F2937');
    }
  }

  // Guard Cap
  if (p.accessory === 'cap') {
    px(ctx, 3, 1 + yOff, 10, 4, p.outline);
    px(ctx, 4, 2 + yOff, 8, 2, '#1E40AF');
    px(ctx, 4, 4 + yOff, 9, 1, '#0F172A');
    px(ctx, 7, 2 + yOff, 2, 1, '#FACC15');
  }

  // ---- TORSO & ARMS (y: 12..18) ----
  const armSwing = frame === 1 ? -1 : frame === 2 ? 1 : 0;

  if (isSide) {
    // Side torso
    px(ctx, 4, 12 + yOff, 8, 7, p.outline);
    px(ctx, 5, 13 + yOff, 6, 5, p.shirt);
    px(ctx, 5, 17 + yOff, 6, 1, p.shirtShade);
    px(ctx, 7, 13 + yOff, 2, 4, p.accent);
    // Swinging side arm
    px(ctx, 6 + armSwing, 13 + yOff, 4, 5, p.outline);
    px(ctx, 7 + armSwing, 14 + yOff, 2, 3, p.shirtShade);
    px(ctx, 7 + armSwing, 17 + yOff, 2, 1, p.skin);
  } else {
    // Full-body front/back torso
    px(ctx, 2, 12 + yOff, 12, 7, p.outline);
    px(ctx, 3, 13 + yOff, 10, 5, p.shirt);
    px(ctx, 3, 17 + yOff, 10, 1, p.shirtShade);
    // Jacket/hoodie accent trim
    if (p.accessory === 'blazer') {
      px(ctx, 7, 13 + yOff, 2, 5, '#F8FAFC');
      px(ctx, 7, 13 + yOff, 1, 4, p.accent);
    } else {
      px(ctx, 6, 13 + yOff, 4, 2, p.accent);
      px(ctx, 4, 16 + yOff, 8, 1, p.accent);
    }
    // Left & right arms
    px(ctx, 2, 13 + yOff + (frame === 1 ? -1 : frame === 2 ? 1 : 0), 2, 5, p.outline);
    px(ctx, 3, 13 + yOff + (frame === 1 ? -1 : frame === 2 ? 1 : 0), 1, 3, p.shirtShade);
    px(ctx, 3, 16 + yOff + (frame === 1 ? -1 : frame === 2 ? 1 : 0), 1, 1, p.skin);

    px(ctx, 12, 13 + yOff + (frame === 2 ? -1 : frame === 1 ? 1 : 0), 2, 5, p.outline);
    px(ctx, 12, 13 + yOff + (frame === 2 ? -1 : frame === 1 ? 1 : 0), 1, 3, p.shirtShade);
    px(ctx, 12, 16 + yOff + (frame === 2 ? -1 : frame === 1 ? 1 : 0), 1, 1, p.skin);
  }

  // ---- LEGS & BOOTS (y: 19..23) ----
  const lOff = frame === 1 ? -1 : frame === 2 ? 1 : 0;
  const rOff = frame === 2 ? -1 : frame === 1 ? 1 : 0;

  if (isSide) {
    px(ctx, 5 + lOff, 19, 3, 4, p.outline);
    px(ctx, 6 + lOff, 19, 2, 2, p.pants);
    px(ctx, 6 + lOff, 21, 3, 1, p.shoe);

    px(ctx, 8 + rOff, 19, 3, 4, p.outline);
    px(ctx, 9 + rOff, 19, 2, 2, p.pants);
    px(ctx, 9 + rOff, 21, 3, 1, p.shoe);
  } else {
    px(ctx, 4, 19 + lOff, 3, 4, p.outline);
    px(ctx, 5, 19 + lOff, 2, 2, p.pants);
    px(ctx, 4, 21 + lOff, 3, 1, p.shoe);

    px(ctx, 9, 19 + rOff, 3, 4, p.outline);
    px(ctx, 9, 19 + rOff, 2, 2, p.pants);
    px(ctx, 9, 21 + rOff, 3, 1, p.shoe);
  }

  ctx.restore();
  spriteCache.set(key, c);
  return c;
}

export function drawGbaCharacter(
  ctx: CanvasRenderingContext2D,
  charId: CharacterId,
  x: number,
  y: number,
  dir: Direction,
  frame: 0 | 1 | 2,
  marker?: '!' | '?' | '❤' | '★' | null,
  label?: string,
  time = 0
) {
  const sprite = buildFrame(charId, dir, frame);
  const scale = 2.9;
  const dw = Math.round(16 * scale);
  const dh = Math.round(24 * scale);

  // Soft GBA drop shadow oval under feet
  ctx.fillStyle = 'rgba(28, 18, 12, 0.34)';
  ctx.beginPath();
  ctx.ellipse(x, y + 6, 17, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sprite, Math.round(x - dw / 2), Math.round(y - dh + 10), dw, dh);
  ctx.restore();

  // Crisp subtle NPC name pill
  if (label) {
    ctx.save();
    ctx.font = '800 9.5px "Plus Jakarta Sans", sans-serif';
    const tw = ctx.measureText(label).width;
    const pw = tw + 12;
    ctx.fillStyle = 'rgba(255, 251, 242, 0.92)';
    ctx.strokeStyle = '#3D2B1F';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x - pw / 2, y + 10, pw, 16, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#241711';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y + 21);
    ctx.restore();
  }

  // Bouncing GBA-style emotion / quest indicator!
  if (marker) {
    const bob = Math.sin(time * 7) * 4;
    const my = y - dh - 2 + bob;
    const bg = marker === '❤' ? '#F43F5E' : marker === '!' ? '#F59E0B' : marker === '★' ? '#10B981' : '#3B82F6';
    ctx.save();
    ctx.fillStyle = bg;
    ctx.strokeStyle = '#241711';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(x - 13, my - 13, 26, 22, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 13px "Fredoka", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(marker, x, my + 2.5);
    ctx.restore();
  }
}
