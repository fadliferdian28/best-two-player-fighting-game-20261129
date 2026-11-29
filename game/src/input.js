// Keyboard and mouse state for both local players, with edge-triggered taps.

import { CONTROLS, CONFIRM_KEYS, VIEW } from './config.js';

const heldCodes = new Set();
const freshPresses = new Set();
const mouseHeld = new Set();
const mousePressed = new Set();
let pointerX = VIEW.width / 2;
let pointerY = VIEW.height / 2;
let confirmPressed = false;

function onKeyDown(event) {
  if (event.repeat) return;
  heldCodes.add(event.code);
  freshPresses.add(event.code);
  if (CONFIRM_KEYS.includes(event.code)) confirmPressed = true;
  if (event.code.startsWith('Arrow') || event.code === 'Space' || event.code === 'Slash') {
    event.preventDefault();
  }
}

function onKeyUp(event) {
  heldCodes.delete(event.code);
}

function onBlur() {
  heldCodes.clear();
  mouseHeld.clear();
}

function onMouseDown(event) {
  mouseHeld.add(event.button);
  mousePressed.add(event.button);
  pointerX = event.offsetX;
  pointerY = event.offsetY;
}

function onMouseUp(event) {
  mouseHeld.delete(event.button);
}

function onMouseMove(event) {
  pointerX = event.offsetX;
  pointerY = event.offsetY;
}

export function installInput(canvas) {
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
}

export function readPlayerInput(index) {
  const map = CONTROLS[index];
  const isDown = (code) => code !== undefined && heldCodes.has(code);
  const isFresh = (code) => code !== undefined && freshPresses.has(code);
  const mouseForSide =
    index === 0 ? pointerX < VIEW.width / 2 : pointerX >= VIEW.width / 2;
  const click = (button) => mouseForSide && mousePressed.has(button);
  const mouseGuard = mouseForSide && mouseHeld.has(2);

  return {
    left: isDown(map.moveLeft),
    right: isDown(map.moveRight),
    jump: isFresh(map.jump),
    crouch: isDown(map.crouch),
    light: isFresh(map.light) || isFresh(map.altLight) || click(map.mouseLight),
    heavy: isFresh(map.heavy) || isFresh(map.altHeavy) || click(map.mouseHeavy),
    special: isFresh(map.special) || isFresh(map.altSpecial) || click(map.mouseSpecial),
    guardHeld: isDown(map.special) || isDown(map.altSpecial) || mouseGuard,
    guardDown: isDown(map.crouch) && (isDown(map.special) || isDown(map.altSpecial)),
  };
}

export function consumeConfirm() {
  const value = confirmPressed;
  confirmPressed = false;
  return value;
}

export function endInputFrame() {
  freshPresses.clear();
  mousePressed.clear();
}
