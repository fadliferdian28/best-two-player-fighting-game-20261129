// WebAudio synthesis for impacts, blocks, jumps and the round fanfare.

let context = null;
let master = null;

export function unlockAudio() {
  if (context) {
    if (context.state === 'suspended') context.resume();
    return;
  }
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  context = new AudioContextClass();
  master = context.createGain();
  master.gain.value = 0.22;
  master.connect(context.destination);
}

function tone(frequency, duration, type, gain, slideTo) {
  if (!context || !master) return;
  const now = context.currentTime;
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);
  if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
  envelope.gain.setValueAtTime(gain, now);
  envelope.gain.exponentialRampToValueAtTime(0.001, now + duration);
  oscillator.connect(envelope);
  envelope.connect(master);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.02);
}

function noise(duration, gain, cutoff) {
  if (!context || !master) return;
  const length = Math.ceil(context.sampleRate * duration);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < length; index += 1) {
    data[index] = (Math.random() * 2 - 1) * (1 - index / length);
  }
  const source = context.createBufferSource();
  source.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = cutoff;
  const envelope = context.createGain();
  envelope.gain.value = gain;
  source.connect(filter);
  filter.connect(envelope);
  envelope.connect(master);
  source.start();
}

export function playSound(name) {
  if (!context) return;
  switch (name) {
    case 'light':
      tone(420, 0.09, 'square', 0.14, 190);
      noise(0.06, 0.12, 3400);
      break;
    case 'heavy':
      tone(140, 0.22, 'sawtooth', 0.2, 52);
      noise(0.16, 0.2, 1200);
      break;
    case 'special':
      tone(230, 0.38, 'triangle', 0.2, 840);
      tone(460, 0.32, 'sine', 0.12, 1380);
      noise(0.28, 0.13, 2400);
      break;
    case 'block':
      tone(880, 0.11, 'square', 0.1, 330);
      noise(0.07, 0.1, 5200);
      break;
    case 'jump':
      tone(310, 0.13, 'sine', 0.09, 620);
      break;
    case 'round':
      tone(392, 0.18, 'triangle', 0.12, 392);
      window.setTimeout(() => tone(523, 0.22, 'triangle', 0.12, 523), 120);
      break;
    case 'ko':
      tone(196, 0.5, 'sawtooth', 0.22, 62);
      noise(0.3, 0.16, 900);
      break;
    case 'victory':
      [392, 494, 587, 784].forEach((frequency, index) => {
        window.setTimeout(() => tone(frequency, 0.3, 'triangle', 0.15, frequency), index * 130);
      });
      break;
    default:
      break;
  }
}

export function createSoundEvents() {
  return {
    emit(name) {
      playSound(name);
    },
  };
}
