export const WORLD_W = 960;
export const WORLD_H = 600;

export const ROOM_BOUNDS = {
  minX: 72,
  maxX: 888,
  minY: 112,
  maxY: 446,
};

export const CORRIDOR_Y = 528;

export const PLAYER_RADIUS = 20;
export const MAX_SPEED = 268;
export const ACCEL = 2200;
export const FRICTION = 16;
export const JOYSTICK_DEADZONE = 8;
export const JOYSTICK_MAX_RADIUS = 58;

export const CHOTU_SPEED = 192;
export const CHOTU_TURBO_SPEED = 272;
export const CHOTU_CAPACITY = 3;

export const MAGNET_RADIUS_PLAYER = 122;
export const MAGNET_RADIUS_CHOTU = 96;
export const PAD_DRAIN_RATE = 460; // ₹ per second

export const CLIMAX_DURATION_SEC = 30;
export const RAID_WARNING_SEC = 4.0;
export const RAID_PATROL_SEC = 3.6;

export const STARTING_CASH = 100;
export const STARTING_ATTENDANCE = 82;
export const STARTING_PRIYA = 18;

// Cumulative revenue milestones so buying upgrades NEVER blocks story flow!
export const MILESTONE_REVENUE = {
  X1: 350,
  X2: 1200,
  X3: 2400,
};

export const STATIONS = {
  kettle: {
    id: 'kettle' as const,
    item: 'maggi' as const,
    label: 'Electric Kettle',
    shortLabel: 'Maggi',
    x: 175,
    y: 132,
    padX: 175,
    padY: 215,
    padR: 48,
    cost: 0,
    price: 55,
    craftSec: 0.42,
    color: '#F59E0B',
  },
  xerox: {
    id: 'xerox' as const,
    item: 'labfile' as const,
    label: 'Xerox Lab-File',
    shortLabel: 'Lab File',
    x: 480,
    y: 132,
    padX: 480,
    padY: 215,
    padR: 52,
    cost: 320,
    price: 150,
    craftSec: 0.62,
    color: '#06B6D4',
  },
  coding: {
    id: 'coding' as const,
    item: 'code' as const,
    label: 'MERN / AI Desk',
    shortLabel: 'Code Gig',
    x: 785,
    y: 132,
    padX: 785,
    padY: 215,
    padR: 52,
    cost: 1050,
    price: 340,
    craftSec: 0.82,
    color: '#8B5CF6',
  },
};

export const PADS = {
  study: {
    x: 138,
    y: 356,
    r: 48,
    holdSec: 1.35,
    gain: 12,
  },
  hireChotu: {
    x: 312,
    y: 356,
    r: 48,
    cost: 550,
  },
  hideChai: {
    x: 822,
    y: 356,
    r: 50,
  },
  counter: {
    x: 480,
    y: 462,
    padX: 480,
    padY: 412,
    padR: 60,
  },
};

export const PRIYA_SPOT = { x: 382, y: 418 };
export const CASH_SCATTER = { minX: 575, maxX: 695, minY: 385, maxY: 444 };

export const QUEUE_SLOTS = [
  { x: 480, y: 518 },
  { x: 412, y: 540 },
  { x: 548, y: 540 },
  { x: 346, y: 558 },
];

export const COLORS = {
  espresso: '#3D2B1F',
  cream: '#F5ECD7',
  creamGrout: '#E9DBC0',
  rug: '#C86D51',
  rugBorder: '#A94F35',
  corridor: '#DDE5EC',
  wood: '#6F4E37',
  woodLight: '#9A7254',
  emerald: '#10B981',
  gold: '#F59E0B',
  teal: '#06B6D4',
  blue: '#3B82F6',
  rose: '#F43F5E',
  red: '#EF4444',
  purple: '#8B5CF6',
};
