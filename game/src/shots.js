// Deterministic pose driver for the real browser screenshots (?shot=...).
// Uses the game's own move and state functions, then freezes the frame.

import { MOVES, VIEW } from './config.js';
import { beginMove, isMoveActive } from './fighters.js';

const IDLE_INPUT = {
  left: false, right: false, jump: false, crouch: false,
  light: false, heavy: false, special: false,
  guardHeld: false, guardDown: false,
};

export function readShotName() {
  return new URLSearchParams(window.location.search).get('shot');
}

function setUpFighters(match, firstX, secondX, health) {
  const [first, second] = match.fighters;
  first.x = firstX;
  second.x = secondX;
  first.y = VIEW.ground;
  second.y = VIEW.ground;
  first.facing = 1;
  second.facing = -1;
  first.health = health[0];
  second.health = health[1];
  first.meter = 68;
  second.meter = 58;
  first.rounds = 1;
  second.rounds = 0;
  match.timer = 62;
  match.round = 2;
}

export function stageShot(match, name) {
  if (!name) return false;
  if (name === 'start') {
    match.phase = 'title';
    match.fighters[0].x = 500;
    match.fighters[1].x = 780;
    return true;
  }

  match.phase = 'fight';
  if (name === 'cover') {
    setUpFighters(match, 586, 700, [74, 39]);
    beginMove(match.fighters[0], 'light');
    match.fighters[0].moveFrame = MOVES.light.startup + 1;
    match.fighters[1].flash = 8;
    match.fighters[1].stun = 13;
    match.fighters[1].vx = 4;
    match.hitstop = 0;
    match.sparks.push(
      { x: 681, y: 514, color: '#ffb057', vx: 4, vy: -2, life: 20, maxLife: 26 },
      { x: 685, y: 510, color: '#fff3c8', vx: -3, vy: -4, life: 18, maxLife: 26 },
      { x: 677, y: 524, color: '#ff7445', vx: 5, vy: 2, life: 17, maxLife: 26 },
      { x: 690, y: 520, color: '#ffd06b', vx: 1, vy: -5, life: 22, maxLife: 26 },
      { x: 683, y: 535, color: '#ffb057', vx: -4, vy: 1, life: 15, maxLife: 26 },
      { x: 688, y: 503, color: '#ffffff', vx: 2, vy: -3, life: 19, maxLife: 26 },
    );
    return true;
  }

  if (name === 'play') {
    setUpFighters(match, 530, 790, [61, 55]);
    const attacker = match.fighters[0];
    const defender = match.fighters[1];
    attacker.meter = 92;
    beginMove(attacker, 'special');
    attacker.moveFrame = MOVES.special.startup + 7;
    defender.guard = true;
    defender.state = 'guard';
    defender.flash = 2;
    match.sparks.push(
      { x: 681, y: 512, color: '#ffe58a', vx: 5, vy: -3, life: 21, maxLife: 26 },
      { x: 692, y: 521, color: '#fff8e0', vx: -4, vy: 2, life: 17, maxLife: 26 },
      { x: 674, y: 530, color: '#ffb057', vx: 3, vy: -5, life: 19, maxLife: 26 },
      { x: 699, y: 502, color: '#ffffff', vx: 2, vy: 4, life: 16, maxLife: 26 },
    );
    return true;
  }

  if (name === 'end') {
    setUpFighters(match, 610, 744, [100, 0]);
    match.fighters[0].rounds = 2;
    match.fighters[1].rounds = 1;
    match.fighters[1].ko = true;
    match.fighters[1].state = 'ko';
    match.fighters[1].y = VIEW.ground - 24;
    match.fighters[0].move = null;
    match.phase = 'matchEnd';
    match.phaseFrames = 60;
    match.winner = 0;
    match.roundWinner = 0;
    match.timer = 27;
    match.sparks.push(
      { x: 745, y: 512, color: '#ff7445', vx: 6, vy: -4, life: 22, maxLife: 26 },
      { x: 756, y: 528, color: '#ffd06b', vx: -5, vy: -1, life: 19, maxLife: 26 },
      { x: 738, y: 496, color: '#ffffff', vx: 3, vy: 3, life: 16, maxLife: 26 },
    );
    return true;
  }
  return false;
}

export function shotInput() {
  return { ...IDLE_INPUT };
}

export function shotActive(match, name) {
  return Boolean(name) && Boolean(match) && (name !== 'play' || isMoveActive(match.fighters[0]));
}
