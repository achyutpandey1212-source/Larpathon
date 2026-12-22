import { MAP_COLS, MAP_ROWS, TILE_SIZE } from './maps.ts';
import type { MapDef } from './types.ts';

// Crisp GBA Pokémon Emerald-inspired offscreen tilemap renderer (48×48 tiles)
const mapCache = new Map<string, HTMLCanvasElement>();

function drawTile(ctx: CanvasRenderingContext2D, ch: string, tx: number, ty: number, mapId: string) {
  const x = tx * TILE_SIZE;
  const y = ty * TILE_SIZE;
  const alt = (tx + ty) % 2 === 0;

  if (ch === 'X') {
    ctx.fillStyle = '#140F17';
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    return;
  }

  if (ch === 'W') {
    ctx.fillStyle = mapId === 'ECE_LAB' ? '#475569' : mapId === 'AUDITORIUM' ? '#581C87' : '#8C6239';
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    ctx.fillStyle = mapId === 'ECE_LAB' ? '#64748B' : mapId === 'AUDITORIUM' ? '#7E22CE' : '#A97C50';
    ctx.fillRect(x, y, TILE_SIZE, 16);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(x, y + 38, TILE_SIZE, 10);
    return;
  }

  if (ch === 'K') {
    // Rooftop parapet railing
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    ctx.fillStyle = '#64748B';
    ctx.fillRect(x, y + 12, TILE_SIZE, 22);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(x, y + 12, TILE_SIZE, 5);
    return;
  }

  if (ch === 'G' || ch === 'T') {
    // Lush Emerald grass
    ctx.fillStyle = alt ? '#48B568' : '#3EA45D';
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    // Tiny grass tuft pixels
    ctx.fillStyle = '#2F8A4A';
    ctx.fillRect(x + 9, y + 15, 6, 3);
    ctx.fillRect(x + 27, y + 30, 6, 3);
    if ((tx * 7 + ty * 3) % 5 === 0) {
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(x + 15, y + 24, 6, 6);
      ctx.fillStyle = '#F43F5E';
      ctx.fillRect(x + 18, y + 24, 3, 3);
    }
    if (ch === 'T') {
      // Stylized GBA Emerald canopy tree
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.ellipse(x + 24, y + 39, 18, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6B4226';
      ctx.fillRect(x + 18, y + 26, 12, 16);
      ctx.fillStyle = '#166534';
      ctx.beginPath();
      ctx.arc(x + 24, y + 20, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#22C55E';
      ctx.beginPath();
      ctx.arc(x + 20, y + 16, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#86EFAC';
      ctx.beginPath();
      ctx.arc(x + 17, y + 12, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (ch === 'P') {
    ctx.fillStyle = alt ? '#EAD8B7' : '#E0CCA8';
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    ctx.strokeStyle = '#C9B18A';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
    return;
  }

  if (ch === 'C' || ch === 'L') {
    ctx.fillStyle = ch === 'L' ? (alt ? '#E2E8F0' : '#D5DFE9') : alt ? '#F1ECE1' : '#E5DEC9';
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    ctx.strokeStyle = 'rgba(100,116,139,0.2)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);
    return;
  }

  if (ch === 'N') {
    ctx.fillStyle = alt ? '#334155' : '#2C3A4F';
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    ctx.strokeStyle = 'rgba(148,163,184,0.14)';
    ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);
    return;
  }

  if (ch === 'R') {
    ctx.fillStyle = alt ? '#C86D51' : '#BD5F43';
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    ctx.strokeStyle = '#F5DFCB';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 6, y + 6, TILE_SIZE - 12, TILE_SIZE - 12);
    return;
  }

  if (ch === 'S') {
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    ctx.fillStyle = '#FBBF24';
    ctx.fillRect(x + 2, y, 3, TILE_SIZE);
    ctx.fillRect(x + TILE_SIZE - 5, y, 3, TILE_SIZE);
    return;
  }

  if (ch === 'U') {
    ctx.fillStyle = '#EAB308';
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    ctx.fillStyle = '#92400E';
    ctx.fillRect(x + 6, y + 6, TILE_SIZE - 12, TILE_SIZE - 12);
    return;
  }

  if (ch === 'B') {
    ctx.fillStyle = '#F1ECE1';
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    ctx.fillStyle = '#78350F';
    ctx.fillRect(x + 3, y + 3, TILE_SIZE - 6, TILE_SIZE - 6);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(x + 7, y + 10, TILE_SIZE - 14, TILE_SIZE - 16);
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(x + 10, y + 6, TILE_SIZE - 20, 10);
    return;
  }

  if (ch === 'D') {
    ctx.fillStyle = mapId === 'ECE_LAB' ? '#CBD5E1' : '#F1ECE1';
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    ctx.fillStyle = '#5E3D28';
    ctx.fillRect(x + 2, y + 6, TILE_SIZE - 4, TILE_SIZE - 10);
    ctx.fillStyle = '#B78A68';
    ctx.fillRect(x + 4, y + 6, TILE_SIZE - 8, TILE_SIZE - 18);
    return;
  }

  if (ch === 'A') {
    ctx.fillStyle = '#1E1B4B';
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    ctx.fillStyle = '#7F1D1D';
    ctx.fillRect(x + 4, y + 8, TILE_SIZE - 8, 28);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(x + 6, y + 10, TILE_SIZE - 12, 16);
    return;
  }

  // Default warm hostel wood floor ('.')
  ctx.fillStyle = alt ? '#F3DFBE' : '#EAD2AC';
  ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
  ctx.strokeStyle = 'rgba(139,94,52,0.14)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);
}

export function getMapCanvas(map: MapDef): HTMLCanvasElement {
  const cached = mapCache.get(map.id);
  if (cached) return cached;

  const c = document.createElement('canvas');
  c.width = MAP_COLS * TILE_SIZE;
  c.height = MAP_ROWS * TILE_SIZE;
  const ctx = c.getContext('2d')!;

  for (let ty = 0; ty < MAP_ROWS; ty++) {
    const row = map.tiles[ty] ?? '';
    for (let tx = 0; tx < MAP_COLS; tx++) {
      drawTile(ctx, row[tx] ?? 'X', tx, ty, map.id);
    }
  }

  // Draw crisp directional warp labels
  ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  for (const w of map.warps) {
    const cx = w.tx * TILE_SIZE + TILE_SIZE / 2;
    const cy = w.ty * TILE_SIZE + TILE_SIZE / 2;
    const tw = ctx.measureText(w.label).width + 12;
    ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
    ctx.beginPath();
    ctx.roundRect(cx - tw / 2, cy - 10, tw, 18, 8);
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.fillText(w.label, cx, cy + 3);
  }

  // Draw Room 304 cozy props (Kettle sparkle / fairy lights)
  if (map.id === 'ROOM_304') {
    for (let i = 0; i < 12; i++) {
      const lx = 180 + i * 54;
      ctx.fillStyle = 'rgba(254, 240, 138, 0.45)';
      ctx.beginPath();
      ctx.arc(lx, 76, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(lx, 76, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Electric Kettle icon on (8,2)
    const kx = 8 * TILE_SIZE + 24;
    const ky = 2 * TILE_SIZE + 22;
    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = '#3D2B1F';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(kx, ky, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.arc(kx, ky, 5, 0, Math.PI * 2);
    ctx.fill();

    // Study Desk books on (12,2)
    const sx = 12 * TILE_SIZE + 12;
    const sy = 2 * TILE_SIZE + 14;
    ctx.fillStyle = '#3B82F6';
    ctx.fillRect(sx, sy, 22, 16);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(sx + 4, sy + 3, 14, 10);
  }

  if (map.id === 'CANTEEN') {
    ctx.fillStyle = '#FDE047';
    ctx.font = '800 13px "Fredoka", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText("RAMESH UNCLE'S NIGHT CANTEEN", 480, 74);
  }

  if (map.id === 'AUDITORIUM') {
    ctx.fillStyle = '#FEF08A';
    ctx.font = '800 14px "Fredoka", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText("FOUNDERS' CONCLAVE · MAIN AUDITORIUM", 480, 74);
  }

  mapCache.set(map.id, c);
  return c;
}
