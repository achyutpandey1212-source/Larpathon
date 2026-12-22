export const WORLD_W = 960;
export const WORLD_H = 600;

export const ROOM_BOUNDS = {
  minX: 78,
  maxX: 882,
  minY: 132,
  maxY: 432,
};

export const CORRIDOR_Y = 528;

export const MAX_SPEED = 258;
export const ACCEL = 2050;
export const FRICTION = 16;
export const JOYSTICK_DEADZONE = 8;
export const JOYSTICK_MAX_RADIUS = 58;

export const CHOTU_SPEED = 178;
export const CHOTU_TURBO_SPEED = 255;
export const CHOTU_CAPACITY = 3;

export const MAGNET_RADIUS_PLAYER = 122;
export const MAGNET_RADIUS_CHOTU = 96;
export const PAD_DRAIN_RATE = 360; // Smooth, tactile unlock drain (₹/s)

export const CLIMAX_DURATION_SEC = 45;
export const RAID_WARNING_SEC = 5.5;
export const RAID_PATROL_SEC = 3.8;

export const STARTING_CASH = 100;
export const STARTING_ATTENDANCE = 84;
export const STARTING_PRIYA = 18;

// Longer 5-Chapter / 4-Crossroad progression (target ~4.5–5.5 min full story!)
export const MILESTONE_REVENUE = {
  XEROX_REVEAL: 240, // Or after serving 3 Maggi bowls
  X1: 580,
  X2: 1550,
  X3: 3100,
  X4: 5000,
};

export const STATIONS = {
  kettle: {
    id: 'kettle' as const,
    item: 'maggi' as const,
    label: 'Electric Kettle',
    shortLabel: 'Maggi',
    x: 190,
    y: 138,
    padX: 190,
    padY: 214,
    padR: 46,
    cost: 0,
    price: 55,
    craftSec: 1.2,
    color: '#F59E0B',
  },
  xerox: {
    id: 'xerox' as const,
    item: 'labfile' as const,
    label: 'Xerox Lab-File',
    shortLabel: 'Lab File',
    x: 480,
    y: 138,
    padX: 480,
    padY: 214,
    padR: 48,
    cost: 320,
    price: 155,
    craftSec: 1.6,
    color: '#06B6D4',
  },
  coding: {
    id: 'coding' as const,
    item: 'code' as const,
    label: 'MERN / AI Desk',
    shortLabel: 'Code Gig',
    x: 770,
    y: 138,
    padX: 770,
    padY: 214,
    padR: 48,
    cost: 1350,
    price: 360,
    craftSec: 2.05,
    color: '#8B5CF6',
  },
};

export const PADS = {
  study: {
    x: 142,
    y: 350,
    r: 46,
    holdSec: 1.75,
    gain: 14,
  },
  hireChotu: {
    x: 316,
    y: 350,
    r: 46,
    cost: 620,
  },
  hideChai: {
    x: 822,
    y: 350,
    r: 48,
  },
  counter: {
    x: 480,
    y: 454,
    padX: 480,
    padY: 400,
    padR: 54,
  },
};

export const PRIYA_SPOT = { x: 382, y: 408 };
export const CASH_SCATTER = { minX: 565, maxX: 695, minY: 378, maxY: 432 };

export const QUEUE_SLOTS = [
  { x: 480, y: 522 },
  { x: 396, y: 540 },
  { x: 564, y: 540 },
  { x: 316, y: 554 },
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
