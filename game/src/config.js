// Every tunable number, palette and key map for Cinder & Tide.

export const VIEW = { width: 1280, height: 720, ground: 586 };
export const ROUND_SECONDS = 90;
export const ROUNDS_TO_WIN = 2;

export const BODY = { halfWidth: 27, height: 126, pushDistance: 34 };

export const PHYSICS = {
  walkSpeed: 4.6,
  backSpeed: 3.4,
  jumpSpeed: -13.4,
  gravity: 0.69,
  friction: 0.82,
  maxFall: 16,
};

// Startup / active / recovery in 60 Hz frames. Reach is measured from the
// fighter's centre; the tall, long kick is deliberately much slower than jab.
export const MOVES = {
  light: {
    label: 'SPARK JAB', startup: 5, active: 4, recovery: 11,
    reach: 78, low: 52, high: 108, damage: 7, hitstun: 13,
    blockstun: 8, push: 4, meterGain: 7, hitstop: 5, sound: 'light',
  },
  heavy: {
    label: 'ANVIL KICK', startup: 16, active: 6, recovery: 24,
    reach: 121, low: 22, high: 88, damage: 15, hitstun: 23,
    blockstun: 12, push: 9, meterGain: 11, hitstop: 9, sound: 'heavy',
  },
  special: {
    label: 'TIDE BREAK', startup: 11, active: 15, recovery: 29,
    reach: 214, low: 36, high: 122, damage: 19, hitstun: 28,
    blockstun: 15, push: 14, meterGain: 0, hitstop: 11, sound: 'special',
    cost: 50,
  },
};

export const FIGHTERS = [
  {
    id: 'ember', name: 'EMBER', epithet: 'the Kilnwright',
    primary: '#ff7445', secondary: '#ffd06b', dark: '#54202b',
    glow: '#ffb057', specialName: 'FORGE WAVE',
    spawnX: 390, facing: 1,
  },
  {
    id: 'tide', name: 'TIDE', epithet: 'the Reef Runner',
    primary: '#46dfd9', secondary: '#c7fff3', dark: '#123b55',
    glow: '#8ff7ef', specialName: 'REEF BREAK',
    spawnX: 890, facing: -1,
  },
];

export const CONTROLS = [
  {
    moveLeft: 'KeyA', moveRight: 'KeyD', jump: 'KeyW', crouch: 'KeyS',
    light: 'KeyF', heavy: 'KeyG', special: 'KeyH',
    mouseLight: 0, mouseHeavy: 2, mouseSpecial: 1,
    hint: 'A D move  W jump  F jab  G kick  H guard / special',
  },
  {
    moveLeft: 'ArrowLeft', moveRight: 'ArrowRight', jump: 'ArrowUp', crouch: 'ArrowDown',
    light: 'Comma', heavy: 'Period', special: 'Slash',
    altLight: 'Numpad1', altHeavy: 'Numpad2', altSpecial: 'Numpad3',
    hint: '← → move  ↑ jump  , jab  . kick  / guard / special',
  },
];

export const CONFIRM_KEYS = ['Enter', 'Space', 'NumpadEnter'];

export const COLORS = {
  ink: '#0b1224', chalk: '#f2f7ff', dim: '#8fa2c5',
  gold: '#ffd06b', ember: '#ff7445', tide: '#46dfd9',
};
