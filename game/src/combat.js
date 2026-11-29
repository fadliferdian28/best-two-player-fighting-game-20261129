// Collision resolution, meter, hitstop, rounds and the winner state machine.

import { BODY, MOVES, ROUND_SECONDS, ROUNDS_TO_WIN } from './config.js';
import {
  beginMove, canAct, createFighters, hitboxOf, hurtboxOf,
  isBlocking, resetForRound, separateFighters, stepFighter, applyGuard,
} from './fighters.js';

function overlaps(first, second) {
  return first.left < second.right && first.right > second.left &&
    first.top < second.bottom && first.bottom > second.top;
}

export function createMatch(events) {
  return {
    fighters: createFighters(),
    phase: 'title',
    phaseFrames: 0,
    round: 1,
    timer: ROUND_SECONDS,
    hitstop: 0,
    winner: -1,
    roundWinner: -1,
    sparks: [],
    events: events,
    shotMode: null,
  };
}

export function startMatch(match) {
  match.fighters.forEach((fighter) => { fighter.rounds = 0; });
  match.round = 1;
  startRound(match);
}

export function startRound(match) {
  resetForRound(match.fighters);
  match.timer = ROUND_SECONDS;
  match.phase = 'fight';
  match.phaseFrames = 0;
  match.hitstop = 0;
  match.sparks.length = 0;
  match.roundWinner = -1;
  match.events.emit('round', { round: match.round });
}

function finishRound(match, winnerIndex, reason) {
  if (match.phase !== 'fight') return;
  match.roundWinner = winnerIndex;
  if (winnerIndex >= 0) match.fighters[winnerIndex].rounds += 1;
  const champion = match.fighters.findIndex((fighter) => fighter.rounds >= ROUNDS_TO_WIN);
  match.winner = champion;
  match.phase = champion >= 0 ? 'matchEnd' : 'roundEnd';
  match.phaseFrames = 0;
  match.events.emit(champion >= 0 ? 'victory' : 'ko', { winnerIndex, reason });
}

function spawnSparks(match, x, y, color, amount) {
  for (let index = 0; index < amount; index += 1) {
    const angle = (index / amount) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 2.2 + Math.random() * 4.4;
    match.sparks.push({
      x, y, color,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.2,
      life: 16 + Math.random() * 9,
      maxLife: 26,
    });
  }
}

function resolveStrike(match, attacker, defender, key) {
  const move = MOVES[key];
  const box = hitboxOf(attacker);
  if (!box || attacker.hitTargets.has(defender.id)) return;
  if (!overlaps(box, hurtboxOf(defender))) return;

  attacker.hitTargets.add(defender.id);
  const contactX = (Math.max(box.left, defender.x - BODY.halfWidth) +
    Math.min(box.right, defender.x + BODY.halfWidth)) / 2;
  const contactY = defender.y - (move.low + move.high) / 2;
  const blocked = isBlocking(defender) &&
    !(defender.lowGuard && move.low > 64) &&
    !(defender.y < 500 && move.low <= 64);

  if (blocked) {
    defender.stun = move.blockstun;
    defender.x += attacker.facing * move.push * 0.55;
    attacker.meter = Math.min(100, attacker.meter + move.meterGain / 2);
    defender.meter = Math.min(100, defender.meter + 6);
    match.hitstop = Math.max(match.hitstop, 3);
    spawnSparks(match, contactX, contactY, '#d9e8ff', 8);
    match.events.emit('block', { x: contactX, y: contactY });
    return;
  }

  const counter = defender.move && defender.moveFrame < defender.move.startup;
  const damage = Math.round(move.damage * (counter ? 1.25 : 1));
  defender.health = Math.max(0, defender.health - damage);
  defender.stun = Math.round(move.hitstun * (counter ? 1.2 : 1));
  defender.move = null;
  defender.moveKey = null;
  defender.guard = false;
  defender.flash = 8;
  defender.x += attacker.facing * move.push;
  defender.vy = key === 'heavy' ? -3.2 : -1.2;
  attacker.meter = Math.min(100, attacker.meter + move.meterGain + (counter ? 5 : 0));
  defender.meter = Math.min(100, defender.meter + Math.round(damage * 0.45));
  match.hitstop = Math.max(match.hitstop, move.hitstop + (counter ? 2 : 0));
  spawnSparks(match, contactX, contactY, attacker.glow, key === 'special' ? 24 : 14);
  match.events.emit('hit', { key, damage, counter, x: contactX, y: contactY });

  if (defender.health <= 0) {
    defender.ko = true;
    defender.state = 'ko';
    defender.vy = -7;
    finishRound(match, match.fighters.indexOf(attacker), 'KO');
  }
}

function pushInputs(match, inputs) {
  const [first, second] = match.fighters;
  applyGuard(first, inputs[0], second);
  applyGuard(second, inputs[1], first);

  if (inputs[0].light && canAct(first)) beginMove(first, 'light');
  else if (inputs[0].heavy && canAct(first)) beginMove(first, 'heavy');
  else if (inputs[0].special && first.meter >= MOVES.special.cost && canAct(first)) {
    beginMove(first, 'special');
  }
  if (inputs[1].light && canAct(second)) beginMove(second, 'light');
  else if (inputs[1].heavy && canAct(second)) beginMove(second, 'heavy');
  else if (inputs[1].special && second.meter >= MOVES.special.cost && canAct(second)) {
    beginMove(second, 'special');
  }

  stepFighter(first, inputs[0], second);
  stepFighter(second, inputs[1], first);
  separateFighters(first, second);
}

function ageSparks(match) {
  match.sparks = match.sparks.filter((spark) => {
    spark.x += spark.vx;
    spark.y += spark.vy;
    spark.vy += 0.22;
    spark.life -= 1;
    return spark.life > 0;
  });
}

export function updateMatch(match, inputs) {
  match.phaseFrames += 1;
  ageSparks(match);

  if (match.hitstop > 0) {
    match.hitstop -= 1;
    return;
  }

  if (match.phase === 'fight') {
    pushInputs(match, inputs);
    resolveStrike(match, match.fighters[0], match.fighters[1], match.fighters[0].moveKey);
    resolveStrike(match, match.fighters[1], match.fighters[0], match.fighters[1].moveKey);
    match.timer = Math.max(0, match.timer - 1 / 60);
    if (match.timer <= 0) {
      const leader = match.fighters[0].health === match.fighters[1].health
        ? -1
        : (match.fighters[0].health > match.fighters[1].health ? 0 : 1);
      finishRound(match, leader, 'TIME');
    }
  } else {
    match.fighters.forEach((fighter, index) => stepFighter(fighter, {
      left: false, right: false, jump: false, crouch: false,
      light: false, heavy: false, special: false,
    }, match.fighters[1 - index]));
    if (match.phase === 'roundEnd' && match.phaseFrames > 170) {
      match.round += 1;
      startRound(match);
    }
  }
}
