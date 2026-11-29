// Procedural canvas art: the Foundry of Tides stage, both fighters and the HUD.

import { BODY, COLORS, MOVES, VIEW } from './config.js';
import { hurtboxOf, isMoveActive, movePhase } from './fighters.js';

function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function drawSky(ctx, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.ground);
  gradient.addColorStop(0, '#090d20');
  gradient.addColorStop(0.48, '#202446');
  gradient.addColorStop(0.8, '#4c3152');
  gradient.addColorStop(1, '#7a4a53');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  ctx.save();
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = '#ffd6a4';
  ctx.beginPath();
  ctx.arc(640, 244, 122, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#10142d';
  ctx.beginPath();
  ctx.arc(657, 230, 116, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = 'rgba(255,225,199,0.55)';
  for (let index = 0; index < 34; index += 1) {
    const x = (index * 173 + 47) % VIEW.width;
    const y = 26 + ((index * 89) % 250);
    const twinkle = 0.35 + 0.35 * Math.sin(time * 0.03 + index);
    ctx.globalAlpha = twinkle;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
}

function ridge(ctx, baseY, amplitude, seed, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.ground);
  ctx.lineTo(0, baseY);
  for (let x = 0; x <= VIEW.width; x += 24) {
    const y = baseY - Math.sin(x * 0.006 + seed) * amplitude -
      Math.sin(x * 0.017 + seed * 2) * amplitude * 0.4;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW.width, VIEW.ground);
  ctx.closePath();
  ctx.fill();
}

function drawForge(ctx, time) {
  ctx.fillStyle = '#1a1c32';
  ctx.fillRect(0, 312, 186, VIEW.ground - 312);
  ctx.fillStyle = '#27213a';
  ctx.fillRect(16, 266, 136, 42);
  ctx.fillStyle = '#0e1020';
  ctx.fillRect(31, 358, 92, 150);
  ctx.fillStyle = '#ff8b4e';
  for (let index = 0; index < 4; index += 1) {
    const glow = 0.55 + 0.35 * Math.sin(time * 0.08 + index * 1.7);
    ctx.globalAlpha = glow;
    ctx.fillRect(41 + index * 21, 374 + (index % 2) * 18, 12, 108);
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#f6a25e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(165, 330);
  ctx.lineTo(165, 518);
  ctx.moveTo(141, 330);
  ctx.lineTo(189, 330);
  ctx.stroke();
  ctx.fillStyle = '#ffcc7d';
  ctx.beginPath();
  ctx.arc(165, 322, 10, 0, Math.PI * 2);
  ctx.fill();
}

function drawReef(ctx, time) {
  ctx.fillStyle = '#13283b';
  ctx.fillRect(1090, 296, 190, VIEW.ground - 296);
  for (let index = 0; index < 5; index += 1) {
    const x = 1112 + index * 42;
    const height = 88 + (index % 3) * 41;
    ctx.fillStyle = index % 2 ? '#1b4055' : '#215268';
    ctx.beginPath();
    ctx.moveTo(x - 27, VIEW.ground);
    ctx.quadraticCurveTo(x - 10, VIEW.ground - height, x + 6, VIEW.ground - height - 18);
    ctx.quadraticCurveTo(x + 24, VIEW.ground - height + 10, x + 32, VIEW.ground);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(121,248,230,0.75)';
  ctx.lineWidth = 3;
  for (let index = 0; index < 4; index += 1) {
    const sway = Math.sin(time * 0.025 + index) * 10;
    ctx.beginPath();
    ctx.moveTo(1137 + index * 39, 360);
    ctx.quadraticCurveTo(1144 + index * 39 + sway, 410, 1133 + index * 39 + sway, 470);
    ctx.stroke();
  }
  ctx.fillStyle = '#91fff0';
  ctx.beginPath();
  ctx.arc(1123, 320, 7 + Math.sin(time * 0.06) * 2, 0, Math.PI * 2);
  ctx.fill();
}

function drawStage(ctx, time) {
  drawSky(ctx, time);
  ridge(ctx, 390, 48, 1.2, '#222743');
  ridge(ctx, 455, 36, 3.1, '#2c2b4d');
  drawForge(ctx, time);
  drawReef(ctx, time);

  const floor = ctx.createLinearGradient(0, VIEW.ground, 0, VIEW.height);
  floor.addColorStop(0, '#443a53');
  floor.addColorStop(0.3, '#2a263c');
  floor.addColorStop(1, '#141626');
  ctx.fillStyle = floor;
  ctx.fillRect(0, VIEW.ground, VIEW.width, VIEW.height - VIEW.ground);
  ctx.strokeStyle = 'rgba(255,208,107,0.32)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.ground + 2);
  ctx.lineTo(VIEW.width, VIEW.ground + 2);
  ctx.stroke();

  ctx.save();
  ctx.translate(640, VIEW.ground + 4);
  ctx.scale(1, 0.22);
  ctx.beginPath();
  ctx.arc(0, 0, 116, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,208,107,0.28)';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 76, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(70,223,217,0.25)';
  ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 2;
  for (let index = -4; index <= 4; index += 1) {
    ctx.beginPath();
    ctx.moveTo(640 + index * 52, VIEW.ground + 6);
    ctx.lineTo(640 + index * 150, VIEW.height);
    ctx.stroke();
  }
}

function drawShadow(ctx, fighter) {
  const distance = 1 - Math.min(1, (VIEW.ground - fighter.y) / 230);
  ctx.save();
  ctx.globalAlpha = 0.28 * distance + 0.08;
  ctx.fillStyle = '#05070f';
  ctx.beginPath();
  ctx.ellipse(fighter.x, VIEW.ground + 8, 44 * distance + 12, 10 * distance + 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function limb(ctx, x1, y1, x2, y2, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function drawEmber(ctx, fighter, time) {
  const primary = fighter.primary;
  const secondary = fighter.secondary;
  const dark = fighter.dark;
  const crouch = fighter.state === 'crouch' || fighter.lowGuard;
  const squash = crouch ? 0.7 : 1;
  const airborne = fighter.y < VIEW.ground - 2;
  const walk = Math.sin(fighter.walkPhase) * (fighter.state === 'walk' ? 9 : 0);

  ctx.save();
  ctx.translate(fighter.x, fighter.y);
  ctx.scale(fighter.facing, 1);
  ctx.scale(1, squash);

  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.moveTo(-13, -95);
  ctx.lineTo(-38 - walk * 0.4, -32);
  ctx.lineTo(-23, -22);
  ctx.lineTo(2, -84);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7d2f3b';
  ctx.beginPath();
  ctx.moveTo(-12, -94);
  ctx.lineTo(-32, -35);
  ctx.lineTo(-18, -28);
  ctx.lineTo(6, -86);
  ctx.closePath();
  ctx.fill();

  const legSpread = airborne ? -9 : walk;
  limb(ctx, -5, -44, -11 + legSpread, -5, 13, dark);
  limb(ctx, 8, -44, 17 - legSpread, -4, 13, dark);
  ctx.fillStyle = '#2a1b2c';
  ctx.fillRect(-20 + legSpread, -8, 21, 8);
  ctx.fillRect(8 - legSpread, -8, 22, 8);

  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.moveTo(-18, -94);
  ctx.lineTo(15, -96);
  ctx.lineTo(24, -61);
  ctx.lineTo(13, -42);
  ctx.lineTo(-16, -43);
  ctx.lineTo(-24, -63);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ff9d6a';
  ctx.beginPath();
  ctx.moveTo(-16, -90);
  ctx.lineTo(4, -92);
  ctx.lineTo(8, -48);
  ctx.lineTo(-12, -47);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = secondary;
  ctx.beginPath();
  ctx.moveTo(-3, -84);
  ctx.lineTo(3, -66);
  ctx.lineTo(10, -84);
  ctx.closePath();
  ctx.fill();

  const phase = movePhase(fighter);
  let frontArm = { x: 27, y: -68 };
  let backArm = { x: -25, y: -67 };
  if (fighter.guard || fighter.lowGuard) {
    frontArm = { x: 16, y: -78 };
    backArm = { x: 6, y: -61 };
  } else if (fighter.moveKey === 'light') {
    frontArm = { x: phase === 'startup' ? 12 : 74, y: -76 };
  } else if (fighter.moveKey === 'special') {
    frontArm = { x: phase === 'recovery' ? 26 : 62, y: -70 };
    backArm = { x: phase === 'recovery' ? 4 : 48, y: -77 };
  } else if (fighter.moveKey === 'heavy') {
    frontArm = { x: 33, y: -88 };
    backArm = { x: -30, y: -60 };
  }
  limb(ctx, -14, -86, backArm.x, backArm.y, 10, '#a94443');
  limb(ctx, 13, -86, frontArm.x, frontArm.y, 11, primary);
  ctx.fillStyle = secondary;
  ctx.beginPath();
  ctx.arc(frontArm.x, frontArm.y, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a94443';
  ctx.beginPath();
  ctx.arc(backArm.x, backArm.y, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.arc(0, -108, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.moveTo(-16, -110);
  ctx.lineTo(-4, -129);
  ctx.lineTo(2, -114);
  ctx.lineTo(15, -131);
  ctx.lineTo(18, -109);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = secondary;
  ctx.beginPath();
  ctx.moveTo(-12, -122);
  ctx.lineTo(-2, -132);
  ctx.lineTo(4, -116);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff4c4';
  ctx.fillRect(6, -112, 7, 4);

  if (fighter.moveKey === 'heavy') {
    const extend = phase === 'startup' ? -14 : phase === 'active' ? 74 : 36;
    limb(ctx, 8, -43, extend, -31 - (phase === 'active' ? 9 : 0), 16, primary);
    ctx.fillStyle = secondary;
    ctx.fillRect(extend - 6, -36, 22, 11);
  }
  if (fighter.guard || fighter.lowGuard) {
    ctx.strokeStyle = 'rgba(255,208,107,0.88)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(7, -68, 37, -1.1, 1.1);
    ctx.stroke();
  }
  ctx.restore();

  if (fighter.flash > 0) {
    ctx.save();
    ctx.globalAlpha = fighter.flash / 12;
    ctx.fillStyle = '#ffffff';
    const box = hurtboxOf(fighter);
    roundedRect(ctx, box.left - 3, box.top - 3, box.right - box.left + 6, box.bottom - box.top + 6, 12);
    ctx.fill();
    ctx.restore();
  }
}

function drawTide(ctx, fighter, time) {
  const primary = fighter.primary;
  const secondary = fighter.secondary;
  const dark = fighter.dark;
  const crouch = fighter.state === 'crouch' || fighter.lowGuard;
  const squash = crouch ? 0.68 : 1;
  const airborne = fighter.y < VIEW.ground - 2;
  const walk = Math.sin(fighter.walkPhase) * (fighter.state === 'walk' ? 9 : 0);

  ctx.save();
  ctx.translate(fighter.x, fighter.y);
  ctx.scale(fighter.facing, 1);
  ctx.scale(1, squash);

  ctx.strokeStyle = 'rgba(113,245,231,0.75)';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, -80);
  ctx.quadraticCurveTo(-42 - Math.sin(time * 0.06) * 8, -68,
    -56 - Math.sin(time * 0.08) * 12, -36);
  ctx.stroke();
  ctx.strokeStyle = '#2a8b9d';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(2, -78);
  ctx.quadraticCurveTo(-22, -56, -31, -27);
  ctx.stroke();

  const legSpread = airborne ? -12 : walk;
  limb(ctx, -3, -43, -8 + legSpread, -3, 10, '#1b5f79');
  limb(ctx, 7, -43, 13 - legSpread, -3, 10, '#1b5f79');
  ctx.fillStyle = '#103649';
  ctx.fillRect(-17 + legSpread, -7, 19, 7);
  ctx.fillRect(5 - legSpread, -7, 21, 7);

  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.moveTo(-15, -95);
  ctx.lineTo(15, -95);
  ctx.lineTo(20, -62);
  ctx.lineTo(8, -42);
  ctx.lineTo(-13, -44);
  ctx.lineTo(-20, -65);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.moveTo(-12, -93);
  ctx.lineTo(9, -94);
  ctx.lineTo(14, -62);
  ctx.lineTo(0, -48);
  ctx.lineTo(-14, -63);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a4fff1';
  ctx.beginPath();
  ctx.moveTo(-4, -82);
  ctx.lineTo(4, -82);
  ctx.lineTo(0, -55);
  ctx.closePath();
  ctx.fill();

  const phase = movePhase(fighter);
  let frontArm = { x: 24, y: -68 };
  let backArm = { x: -24, y: -67 };
  if (fighter.guard || fighter.lowGuard) {
    frontArm = { x: 13, y: -79 };
    backArm = { x: 3, y: -60 };
  } else if (fighter.moveKey === 'light') {
    frontArm = { x: phase === 'startup' ? 8 : 69, y: -80 };
  } else if (fighter.moveKey === 'special') {
    frontArm = { x: phase === 'recovery' ? 22 : 58, y: -72 };
    backArm = { x: phase === 'recovery' ? 2 : 44, y: -82 };
  } else if (fighter.moveKey === 'heavy') {
    frontArm = { x: 32, y: -89 };
  }
  limb(ctx, -12, -86, backArm.x, backArm.y, 8, '#187a92');
  limb(ctx, 11, -86, frontArm.x, frontArm.y, 9, primary);
  ctx.fillStyle = secondary;
  ctx.beginPath();
  ctx.arc(frontArm.x, frontArm.y, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0d2f45';
  ctx.beginPath();
  ctx.ellipse(0, -108, 17, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.moveTo(-18, -112);
  ctx.quadraticCurveTo(-9, -141, 1, -135);
  ctx.quadraticCurveTo(10, -130, 18, -113);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = secondary;
  ctx.beginPath();
  ctx.moveTo(-2, -134);
  ctx.lineTo(9, -146);
  ctx.lineTo(13, -122);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d9fff9';
  ctx.fillRect(4, -111, 10, 3);

  if (fighter.moveKey === 'heavy') {
    const extend = phase === 'startup' ? -12 : phase === 'active' ? 82 : 39;
    limb(ctx, 7, -42, extend, -21 - (phase === 'active' ? 14 : 0), 12, primary);
    ctx.fillStyle = secondary;
    ctx.beginPath();
    ctx.ellipse(extend + 4, -26, 13, 7, -0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (fighter.guard || fighter.lowGuard) {
    ctx.strokeStyle = 'rgba(160,255,240,0.9)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(8, -68, 36, -1.1, 1.1);
    ctx.stroke();
  }
  ctx.restore();

  if (fighter.flash > 0) {
    ctx.save();
    ctx.globalAlpha = fighter.flash / 12;
    ctx.fillStyle = '#ffffff';
    const box = hurtboxOf(fighter);
    roundedRect(ctx, box.left - 3, box.top - 3, box.right - box.left + 6, box.bottom - box.top + 6, 12);
    ctx.fill();
    ctx.restore();
  }
}

function drawReachCue(ctx, fighter) {
  if (!isMoveActive(fighter) || !fighter.move) return;
  const move = fighter.move;
  const phase = fighter.moveKey;
  const range = phase === 'special' ? 150 : move.reach;
  ctx.save();
  ctx.translate(fighter.x, fighter.y - 72);
  ctx.scale(fighter.facing, 1);
  const gradient = ctx.createLinearGradient(0, 0, range, 0);
  gradient.addColorStop(0, phase === 'heavy' ? 'rgba(255,208,107,0.05)' : 'rgba(255,255,255,0.04)');
  gradient.addColorStop(0.75, phase === 'heavy' ? 'rgba(255,208,107,0.26)' : 'rgba(190,245,255,0.22)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(18, -24);
  ctx.quadraticCurveTo(range * 0.5, -52, range, -8);
  ctx.lineTo(range, 24);
  ctx.quadraticCurveTo(range * 0.45, 46, 18, 28);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = phase === 'heavy' ? 'rgba(255,208,107,0.55)' : 'rgba(210,250,255,0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawSpecialWave(ctx, fighter) {
  if (!fighter.move || fighter.moveKey !== 'special' || !isMoveActive(fighter)) return;
  const progress = (fighter.moveFrame - fighter.move.startup) / fighter.move.active;
  const radius = 22 + progress * 70;
  ctx.save();
  ctx.translate(fighter.x + fighter.facing * (74 + progress * 130), fighter.y - 74);
  ctx.globalAlpha = 1 - progress * 0.55;
  ctx.strokeStyle = fighter.glow;
  ctx.lineWidth = 9 - progress * 4;
  ctx.beginPath();
  ctx.arc(0, 0, radius, -1.1, 1.1);
  ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 11, -0.9, 0.9);
  ctx.stroke();
  ctx.restore();
}

function drawSparks(ctx, match) {
  match.sparks.forEach((spark) => {
    ctx.globalAlpha = Math.max(0, spark.life / spark.maxLife);
    ctx.fillStyle = spark.color;
    ctx.save();
    ctx.translate(spark.x, spark.y);
    ctx.rotate(Math.atan2(spark.vy, spark.vx));
    ctx.fillRect(0, -2, Math.abs(spark.vx) * 2 + 6, 4);
    ctx.restore();
  });
  ctx.globalAlpha = 1;
}

function drawHealthBar(ctx, fighter, side) {
  const width = 466;
  const height = 22;
  const left = side === 0 ? 58 : VIEW.width - 58 - width;
  const top = 60;
  ctx.fillStyle = 'rgba(6,10,22,0.78)';
  roundedRect(ctx, left - 6, top - 6, width + 12, height + 12, 5);
  ctx.fill();
  ctx.fillStyle = '#202a41';
  ctx.fillRect(left, top, width, height);
  const ratio = fighter.health / 100;
  const fillWidth = width * ratio;
  const gradient = ctx.createLinearGradient(left, top, left, top + height);
  gradient.addColorStop(0, side === 0 ? '#ffc36a' : '#a6fff2');
  gradient.addColorStop(1, side === 0 ? '#ff6746' : '#2ec5c5');
  ctx.fillStyle = gradient;
  ctx.fillRect(side === 0 ? left : left + width - fillWidth, top, fillWidth, height);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1;
  for (let index = 1; index < 10; index += 1) {
    ctx.beginPath();
    ctx.moveTo(left + (width / 10) * index, top);
    ctx.lineTo(left + (width / 10) * index, top + height);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(left, top, width, height);

  const meterWidth = width * 0.62;
  const meterLeft = side === 0 ? left : left + width - meterWidth;
  ctx.fillStyle = 'rgba(6,10,22,0.75)';
  ctx.fillRect(meterLeft, top + height + 7, meterWidth, 9);
  ctx.fillStyle = fighter.meter >= MOVES.special.cost ? '#ffe58a' : '#7c8aa8';
  const meterFill = meterWidth * fighter.meter / 100;
  ctx.fillRect(side === 0 ? meterLeft : meterLeft + meterWidth - meterFill,
    top + height + 7, meterFill, 9);
  ctx.fillStyle = fighter.meter >= MOVES.special.cost ? '#ffe58a' : COLORS.dim;
  ctx.font = 'bold 12px Arial, sans-serif';
  ctx.textAlign = side === 0 ? 'left' : 'right';
  ctx.fillText(fighter.meter >= MOVES.special.cost ? 'SPECIAL READY' : 'METER',
    side === 0 ? meterLeft : meterLeft + meterWidth, top + height + 32);

  ctx.textAlign = side === 0 ? 'left' : 'right';
  ctx.font = 'bold 27px Arial Black, Arial, sans-serif';
  ctx.fillStyle = COLORS.chalk;
  ctx.fillText(fighter.name, side === 0 ? left : left + width, 48);
  ctx.font = '12px Arial, sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText(fighter.epithet, side === 0 ? left : left + width, 29);

  for (let index = 0; index < 2; index += 1) {
    const pipX = side === 0 ? left + index * 23 : left + width - 18 - index * 23;
    ctx.beginPath();
    ctx.arc(pipX + 8, 20, 7, 0, Math.PI * 2);
    ctx.fillStyle = index < fighter.rounds ? fighter.primary : 'rgba(255,255,255,0.15)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

function drawCenterHud(ctx, match) {
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(8,12,26,0.82)';
  roundedRect(ctx, 573, 22, 134, 76, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,208,107,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 46px Arial Black, Arial, sans-serif';
  ctx.fillText(String(Math.ceil(match.timer)).padStart(2, '0'), 640, 76);
  ctx.fillStyle = COLORS.dim;
  ctx.font = 'bold 12px Arial, sans-serif';
  ctx.fillText(`ROUND ${match.round}`, 640, 40);

  if (match.hitstop > 0) {
    ctx.globalAlpha = Math.min(0.8, match.hitstop / 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.globalAlpha = 1;
  }
}

function drawBanner(ctx, match) {
  if (match.phase === 'title') return;
  ctx.textAlign = 'center';
  if (match.phase === 'intro' || (match.phase === 'fight' && match.phaseFrames < 100)) {
    const fade = match.phase === 'fight'
      ? Math.max(0, 1 - match.phaseFrames / 100)
      : Math.min(1, match.phaseFrames / 12);
    ctx.globalAlpha = fade;
    ctx.font = 'bold 84px Arial Black, Arial, sans-serif';
    ctx.fillStyle = COLORS.gold;
    ctx.fillText('LET US BEGIN', 640, 268);
    ctx.globalAlpha = 1;
  }
  if (match.phase === 'roundEnd') {
    ctx.fillStyle = 'rgba(7,10,22,0.74)';
    ctx.fillRect(0, 244, VIEW.width, 180);
    ctx.font = 'bold 74px Arial Black, Arial, sans-serif';
    ctx.fillStyle = COLORS.gold;
    ctx.fillText('K.O.', 640, 330);
    ctx.font = 'bold 27px Arial, sans-serif';
    ctx.fillStyle = COLORS.chalk;
    ctx.fillText(`${match.fighters[match.roundWinner]?.name ?? 'DRAW'} TAKES THE ROUND`, 640, 377);
  }
  if (match.phase === 'matchEnd') {
    ctx.fillStyle = 'rgba(7,10,22,0.79)';
    ctx.fillRect(0, 186, VIEW.width, 338);
    const winner = match.fighters[match.winner];
    ctx.font = 'bold 88px Arial Black, Arial, sans-serif';
    ctx.fillStyle = winner?.primary ?? COLORS.gold;
    ctx.fillText(winner?.name ?? 'DRAW', 640, 320);
    ctx.font = 'bold 34px Arial, sans-serif';
    ctx.fillStyle = COLORS.chalk;
    ctx.fillText('WINS THE FORGE', 640, 372);
    ctx.font = '18px Arial, sans-serif';
    ctx.fillStyle = COLORS.gold;
    ctx.fillText('PRESS ENTER OR SPACE FOR A REMATCH', 640, 432);
  }
}

function drawTitle(ctx, match) {
  ctx.fillStyle = 'rgba(6,9,20,0.56)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.font = 'bold 92px Arial Black, Arial, sans-serif';
  ctx.fillStyle = '#ffce74';
  ctx.fillText('CINDER', 640, 228);
  ctx.fillStyle = '#6ef5e8';
  ctx.fillText('& TIDE', 640, 314);
  ctx.font = 'bold 19px Arial, sans-serif';
  ctx.fillStyle = COLORS.chalk;
  ctx.fillText('TWO FOES. ONE FORGE. BEST OF THREE.', 640, 361);
  ctx.fillStyle = 'rgba(10,14,28,0.8)';
  roundedRect(ctx, 236, 400, 808, 128, 12);
  ctx.fill();
  ctx.font = 'bold 18px Arial, sans-serif';
  ctx.fillStyle = '#ffb184';
  ctx.fillText('P1 — A / D MOVE   W JUMP   S CROUCH   F JAB   G KICK   H GUARD / SPECIAL', 640, 438);
  ctx.fillStyle = '#9af7e9';
  ctx.fillText('P2 — ARROWS MOVE   , JAB   . KICK   / GUARD / SPECIAL   (OR NUMPAD 1 2 3)', 640, 473);
  ctx.font = 'bold 22px Arial Black, Arial, sans-serif';
  ctx.fillStyle = COLORS.gold;
  ctx.fillText('PRESS ENTER TO FIGHT', 640, 572);
}

function drawFooter(ctx) {
  ctx.textAlign = 'left';
  ctx.font = '12px Arial, sans-serif';
  ctx.fillStyle = 'rgba(226,238,255,0.55)';
  ctx.fillText('MOUSE: LEFT = JAB   RIGHT = KICK   HOLD RIGHT = GUARD   CLICK OWN HALF', 42, 697);
  ctx.textAlign = 'right';
  ctx.fillText('CINDER & TIDE  ·  LOCAL VERSUS  ·  NO AI', VIEW.width - 42, 697);
}

export function render(ctx, match, time) {
  ctx.save();
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawStage(ctx, time);

  match.fighters.forEach((fighter) => drawShadow(ctx, fighter));
  match.fighters.forEach((fighter) => drawReachCue(ctx, fighter));
  match.fighters.forEach((fighter) => {
    if (fighter.id === 'ember') drawEmber(ctx, fighter, time);
    else drawTide(ctx, fighter, time);
    drawSpecialWave(ctx, fighter);
  });
  drawSparks(ctx, match);

  drawHealthBar(ctx, match.fighters[0], 0);
  drawHealthBar(ctx, match.fighters[1], 1);
  drawCenterHud(ctx, match);
  drawBanner(ctx, match);
  if (match.phase === 'title') drawTitle(ctx, match);
  drawFooter(ctx);
  ctx.restore();
}
