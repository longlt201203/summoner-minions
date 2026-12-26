import { effect } from '@preact/signals';
import { save } from '../state/store';

export type Mood = 'calm' | 'battle' | 'boss';

/** Chords as note names, one per measure. */
const PROGRESSIONS: Record<Mood, string[][]> = {
  calm: [
    ['D3', 'A3', 'F4', 'C5'], ['Bb2', 'F3', 'D4', 'A4'], ['G2', 'D3', 'Bb3', 'F4'], ['A2', 'E3', 'C4', 'G4'],
  ],
  battle: [
    ['D3', 'A3', 'D4', 'F4'], ['C3', 'G3', 'C4', 'E4'], ['Bb2', 'F3', 'Bb3', 'D4'], ['A2', 'E3', 'A3', 'C#4'],
  ],
  boss: [
    ['D3', 'Ab3', 'D4', 'F4'], ['Eb3', 'Bb3', 'Eb4', 'G4'], ['C3', 'Gb3', 'C4', 'Eb4'], ['A2', 'E3', 'G3', 'C#4'],
  ],
};
const SCALE: Record<Mood, string[]> = {
  calm: ['D4', 'F4', 'G4', 'A4', 'C5', 'D5', 'F5'],
  battle: ['D4', 'E4', 'F4', 'A4', 'Bb4', 'C5', 'D5'],
  boss: ['D4', 'Eb4', 'F4', 'Ab4', 'A4', 'C5', 'D5'],
};
const TEMPO: Record<Mood, number> = { calm: 72, battle: 104, boss: 124 };

let mood: Mood = 'calm';
let engine: Promise<{ setMood(next: Mood): void; setVolume(value: number): void }> | null = null;

/** Generative score: plucked arpeggios, a pad and, in fights, a soft drum pulse. */
async function createEngine() {
  const Tone = await import('tone');
  await Tone.start();
  const master = new Tone.Volume(-60).toDestination();
  const reverb = new Tone.Reverb({ decay: 4.5, wet: 0.35 }).connect(master);
  const pad = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'triangle' },
    envelope: { attack: 1.2, decay: 0.4, sustain: 0.6, release: 2.5 },
    volume: -21,
  }).connect(reverb);
  const pluck = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'sine' },
    envelope: { attack: 0.004, decay: 0.35, sustain: 0, release: 0.5 },
    volume: -13,
  }).connect(reverb);
  const bass = new Tone.MonoSynth({
    oscillator: { type: 'triangle' },
    envelope: { attack: 0.02, decay: 0.3, sustain: 0.3, release: 0.4 },
    volume: -17,
  }).connect(master);
  const drum = new Tone.MembraneSynth({ octaves: 3, pitchDecay: 0.04, volume: -17 }).connect(master);

  const transport = Tone.getTransport();
  let measure = 0;
  let melodyIndex = 3;
  transport.scheduleRepeat((time) => {
    const chord = PROGRESSIONS[mood][measure % 4]!;
    pad.triggerAttackRelease(chord.slice(1), '1m', time, 0.5);
    measure++;
  }, '1m');
  let step = 0;
  transport.scheduleRepeat((time) => {
    const chord = PROGRESSIONS[mood][(Math.max(1, measure) - 1) % 4]!;
    const beat = step++ % 8;
    const dense = mood !== 'calm';
    if (dense || beat % 2 === 0) pluck.triggerAttackRelease(chord[(beat * 3) % chord.length]!, '8n', time, 0.32);
    // Melody is a random walk over the scale so it never loops audibly.
    if (Math.random() < (dense ? 0.3 : 0.24)) {
      const scale = SCALE[mood];
      melodyIndex = Math.max(0, Math.min(scale.length - 1, melodyIndex + Math.floor(Math.random() * 5) - 2));
      pluck.triggerAttackRelease(scale[melodyIndex]!, '4n', time, 0.6);
    }
    if (dense) {
      if (beat % 4 === 0) bass.triggerAttackRelease(chord[0]!, '8n', time, 0.7);
      if (beat === 0 || beat === 5 || (mood === 'boss' && beat % 2 === 0)) drum.triggerAttackRelease('D1', '8n', time, 0.6);
    }
  }, '8n');

  const apply = {
    setMood(next: Mood) {
      transport.bpm.rampTo(TEMPO[next], 2);
    },
    setVolume(value: number) {
      master.mute = value <= 0;
      if (value > 0) master.volume.rampTo(Tone.gainToDb(value), 0.4);
    },
  };
  transport.bpm.value = TEMPO[mood];
  transport.start('+0.1');
  return apply;
}

/** Must be called from a user gesture; later calls are no-ops. */
export function startMusic(): void {
  if (engine) return;
  engine = createEngine();
  engine
    .then((e) => effect(() => e.setVolume(save.value.settings.music)))
    .catch((error: unknown) => console.warn('Music disabled:', error));
}

export function setMood(next: Mood): void {
  if (next === mood) return;
  mood = next;
  void engine?.then((e) => e.setMood(next)).catch(() => undefined);
}
