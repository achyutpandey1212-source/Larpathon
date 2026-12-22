import type { CashBundle, FloatingText, Particle } from './types.ts';

// Pre-allocated zero-GC object pools so Act 4 rush stays locked at 60 FPS.

export class CashPool {
  readonly items: CashBundle[];

  constructor(maxSize = 80) {
    this.items = Array.from({ length: maxSize }, () => ({
      active: false,
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      value: 0,
      isGold: false,
      magnetTo: 'none',
      speed: 0,
      age: 0,
    }));
  }

  spawn(x: number, y: number, vx: number, vy: number, vz: number, value: number, isGold = false) {
    for (let i = 0; i < this.items.length; i++) {
      const b = this.items[i];
      if (!b.active) {
        b.active = true;
        b.x = x;
        b.y = y;
        b.z = 8;
        b.vx = vx;
        b.vy = vy;
        b.vz = vz;
        b.value = value;
        b.isGold = isGold;
        b.magnetTo = 'none';
        b.speed = 90;
        b.age = 0;
        return b;
      }
    }
    return null;
  }

  reset() {
    for (const b of this.items) b.active = false;
  }
}

export class ParticlePool {
  readonly items: Particle[];

  constructor(maxSize = 180) {
    this.items = Array.from({ length: maxSize }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 4,
      color: '#FFFFFF',
      alpha: 1,
      life: 0,
      maxLife: 1,
      kind: 'circle',
      rot: 0,
      vRot: 0,
    }));
  }

  spawn(cfg: Partial<Omit<Particle, 'active' | 'life'>> & { x: number; y: number; maxLife: number }) {
    for (let i = 0; i < this.items.length; i++) {
      const p = this.items[i];
      if (!p.active) {
        p.active = true;
        p.x = cfg.x;
        p.y = cfg.y;
        p.vx = cfg.vx ?? 0;
        p.vy = cfg.vy ?? 0;
        p.size = cfg.size ?? 5;
        p.color = cfg.color ?? '#FFFFFF';
        p.alpha = cfg.alpha ?? 1;
        p.life = 0;
        p.maxLife = cfg.maxLife;
        p.kind = cfg.kind ?? 'circle';
        p.rot = cfg.rot ?? 0;
        p.vRot = cfg.vRot ?? 0;
        return p;
      }
    }
    return null;
  }

  burstConfetti(x: number, y: number, count = 28) {
    const palette = ['#10B981', '#F59E0B', '#F43F5E', '#3B82F6', '#8B5CF6', '#FEF08A'];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 80 + Math.random() * 190;
      this.spawn({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 90,
        size: 5 + Math.random() * 5,
        color: palette[i % palette.length],
        maxLife: 0.65 + Math.random() * 0.55,
        kind: 'confetti',
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 14,
      });
    }
  }

  reset() {
    for (const p of this.items) p.active = false;
  }
}

export class FloatingTextPool {
  readonly items: FloatingText[];

  constructor(maxSize = 28) {
    this.items = Array.from({ length: maxSize }, () => ({
      active: false,
      x: 0,
      y: 0,
      vy: -42,
      text: '',
      color: '#10B981',
      life: 0,
      maxLife: 1,
      scale: 1,
    }));
  }

  spawn(x: number, y: number, text: string, color = '#10B981', scale = 1, maxLife = 1.15) {
    for (let i = 0; i < this.items.length; i++) {
      const t = this.items[i];
      if (!t.active) {
        t.active = true;
        t.x = x;
        t.y = y;
        t.vy = -44;
        t.text = text;
        t.color = color;
        t.life = 0;
        t.maxLife = maxLife;
        t.scale = scale;
        return t;
      }
    }
    return null;
  }

  reset() {
    for (const t of this.items) t.active = false;
  }
}
