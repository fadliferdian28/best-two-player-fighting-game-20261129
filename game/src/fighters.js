// Fighter state, movement, stance and the startup/active/recovery move clock.

import { BODY, FIGHTERS, MOVES, PHYSICS, VIEW } from './config.js';

export function createFighters() {
  return FIGHTERS.map((template) => ({
    ...template,
    x: template.spawnX,
    y: VIEW.ground,
    vx: 0,
    vy: 0,
    facing: template.facing,
    health: 100,
    meter: 25,
    rounds: 0,
    state: 'idle',
    move: null,
    moveFrame: 0,
    moveKey: null,
    hitTargets: new Set(),
    stun: 0,
    guard: false,
    lowGuard: false,
    flash: 0,
    walkPhase: 0,
    wobble: 0,
    ko: false,
  }));
}

export function resetForRound(fighters) {
  fighters.forEach((fighter, index) => {
    const template = FIGHTERS[index];
    fighter.x = template.spawnX;
    fighter.y = VIEW.ground;
    fighter.vx = 0;
    fighter.vy = 0;
    fighter.facing = template.facing;
    fighter.health = 100;
    fighter.state = 'idle';
    fighter.move = null;
    fighter.moveFrame = 0;
    fighter.moveKey = null;
    fighter.hitTargets.clear();
    fighter.stun = 0;
    fighter.guard = false;
    fighter.flash = 0;
    fighter.ko = false;
  });
}

export function canAct(fighter) {
  return !fighter.ko && !fighter.move && fighter.stun <= 0;
}

export function beginMove(fighter, key) {
  const move = MOVES[key];
  if (!move || !canAct(fighter)) return false;
  if (key === 'special') {
    if (fighter.meter < move.cost) return false;
    fighter.meter -= move.cost;
  }
  fighter.move = move;
  fighter.moveKey = key;
  fighter.moveFrame = 0;
  fighter.hitTargets.clear();
  fighter.guard = false;
  fighter.state = 'move';
  return true;
}

export function isMoveActive(fighter) {
  if (!fighter.move) return false;
  return fighter.moveFrame >= fighter.move.startup &&
    fighter.moveFrame < fighter.move.startup + fighter.move.active;
}

export function isBlocking(fighter) {
  return fighter.guard && !fighter.move && fighter.stun <= 0 && !fighter.ko;
}

export function hurtboxOf(fighter) {
  const crouched = fighter.state === 'crouch' || fighter.lowGuard;
  const height = crouched ? BODY.height * 0.66 : BODY.height;
  return {
    left: fighter.x - BODY.halfWidth,
    right: fighter.x + BODY.halfWidth,
    top: fighter.y - height,
    bottom: fighter.y,
  };
}

export function hitboxOf(fighter) {
  if (!isMoveActive(fighter)) return null;
  const move = fighter.move;
  const front = fighter.x + fighter.facing * (BODY.halfWidth + 5);
  let near = front;
  let far = front + fighter.facing * move.reach;
  let low = move.low;
  let high = move.high;

  if (fighter.moveKey === 'special') {
    const travel = (fighter.moveFrame - move.startup) * 16;
    near = front + fighter.facing * travel;
    far = near + fighter.facing * 76;
    low = 26;
    high = 126;
  }
  if (fighter.y < VIEW.ground - 4 && fighter.moveKey !== 'special') {
    low += 34;
    high += 34;
  }
  return {
    left: Math.min(near, far),
    right: Math.max(near, far),
    top: fighter.y - high,
    bottom: fighter.y - low,
  };
}

export function movePhase(fighter) {
  if (!fighter.move) return '';
  const elapsed = fighter.moveFrame;
  if (elapsed < fighter.move.startup) return 'startup';
  if (elapsed < fighter.move.startup + fighter.move.active) return 'active';
  return 'recovery';
}

export function applyGuard(fighter, input, opponent) {
  if (!canAct(fighter)) {
    fighter.guard = false;
    fighter.lowGuard = false;
    return;
  }
  const wantsGuard = input.guardHeld || input.guardDown;
  const forward = fighter.facing > 0 ? input.right : input.left;
  if (wantsGuard && input.special) {
    if (fighter.meter >= MOVES.special.cost && (forward || input.crouch)) {
      beginMove(fighter, 'special');
      return;
    }
  }
  fighter.lowGuard = wantsGuard && input.crouch;
  fighter.guard = wantsGuard && fighter.y >= VIEW.ground - 1;
}

export function stepFighter(fighter, input, opponent) {
  fighter.flash = Math.max(0, fighter.flash - 1);
  if (fighter.ko) {
    fighter.vy = Math.min(PHYSICS.maxFall, fighter.vy + PHYSICS.gravity);
    fighter.y = Math.min(VIEW.ground, fighter.y + fighter.vy);
    return;
  }

  if (fighter.move) {
    fighter.moveFrame += 1;
    const total = fighter.move.startup + fighter.move.active + fighter.move.recovery;
    if (fighter.moveFrame >= total) {
      fighter.move = null;
      fighter.moveKey = null;
      fighter.state = 'idle';
    }
  }
  if (fighter.stun > 0) fighter.stun -= 1;
  if (fighter.stun === 0 && !fighter.move) fighter.state = input.crouch ? 'crouch' : 'idle';

  const locked = Boolean(fighter.move) || fighter.stun > 0;
  if (!locked) {
    const away = fighter.x < opponent.x ? input.left : input.right;
    const toward = fighter.x < opponent.x ? input.right : input.left;
    if (toward && !away) fighter.vx = (fighter.x < opponent.x ? 1 : -1) * PHYSICS.walkSpeed;
    else if (away && !toward) fighter.vx = (fighter.x < opponent.x ? -1 : 1) * PHYSICS.backSpeed;
    else fighter.vx *= PHYSICS.friction;
    if (Math.abs(fighter.vx) < 0.05) fighter.vx = 0;
    if (input.jump && fighter.y >= VIEW.ground - 0.5) {
      fighter.vy = PHYSICS.jumpSpeed;
      fighter.state = 'jump';
      fighter.guard = false;
    }
  } else if (fighter.moveKey === 'special' && isMoveActive(fighter)) {
    fighter.vx = fighter.facing * 1.2;
  } else {
    fighter.vx *= 0.7;
  }

  fighter.x = Math.max(74, Math.min(VIEW.width - 74, fighter.x + fighter.vx));
  fighter.vy = Math.min(PHYSICS.maxFall, fighter.vy + PHYSICS.gravity);
  fighter.y += fighter.vy;
  if (fighter.y >= VIEW.ground) {
    fighter.y = VIEW.ground;
    fighter.vy = 0;
    if (fighter.state === 'jump') fighter.state = 'idle';
  }

  if (!locked && !fighter.ko) {
    fighter.facing = fighter.x < opponent.x ? 1 : -1;
    if (fighter.guard || fighter.lowGuard) fighter.state = fighter.lowGuard ? 'crouch' : 'guard';
    else if (fighter.y < VIEW.ground - 1) fighter.state = 'jump';
    else if (Math.abs(fighter.vx) > 0.4) fighter.state = 'walk';
    else fighter.state = input.crouch ? 'crouch' : 'idle';
  }
  if (fighter.state === 'walk') fighter.walkPhase += Math.abs(fighter.vx) * 0.055;
  else fighter.walkPhase *= 0.8;
  fighter.wobble += 0.08;
}

export function separateFighters(first, second) {
  const distance = second.x - first.x;
  const minimum = BODY.halfWidth * 2 - 6;
  if (Math.abs(distance) >= minimum) return;
  const push = (minimum - Math.abs(distance)) / 2;
  const direction = distance >= 0 ? 1 : -1;
  first.x -= push * direction;
  second.x += push * direction;
  const bounds = [74, VIEW.width - 74];
  first.x = Math.max(bounds[0], Math.min(bounds[1], first.x));
  second.x = Math.max(bounds[0], Math.min(bounds[1], second.x));
}
