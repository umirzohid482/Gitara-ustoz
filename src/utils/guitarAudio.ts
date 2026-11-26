import { TuningPreset } from '../types/guitar';
import { TUNING_PRESETS, getNoteAtPosition } from '../data/guitarData';

class GuitarAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bodyFilter: BiquadFilterNode | null = null;

  public getContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.72;

      // Subtle warm acoustic body resonance EQ
      this.bodyFilter = this.ctx.createBiquadFilter();
      this.bodyFilter.type = 'lowshelf';
      this.bodyFilter.frequency.value = 180;
      this.bodyFilter.gain.value = 3.5;

      this.bodyFilter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  public setVolume(vol: number) {
    this.getContext();
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(Math.max(0, Math.min(1, vol)), this.ctx.currentTime, 0.02);
    }
  }

  /**
   * Karplus-Strong plucked acoustic guitar string synthesis.
   * Creates a realistic decaying string waveform in an AudioBuffer.
   */
  public playStringFrequency(frequency: number, delaySeconds = 0, durationSeconds = 2.4, velocity = 0.85) {
    const ctx = this.getContext();
    if (!this.bodyFilter) return;

    const sampleRate = ctx.sampleRate;
    const totalSamples = Math.floor(sampleRate * durationSeconds);
    const buffer = ctx.createBuffer(1, totalSamples, sampleRate);
    const data = buffer.getChannelData(0);

    const period = Math.max(2, Math.round(sampleRate / frequency));
    // Lower bass strings ring slightly longer with warmer damping
    const damping = frequency < 130 ? 0.9965 : frequency < 220 ? 0.9955 : 0.994;

    // Seed delay line with filtered pick noise burst
    const delayLine = new Float32Array(period);
    let lastNoise = 0;
    for (let i = 0; i < period; i++) {
      const white = Math.random() * 2 - 1;
      // Soften harshness for acoustic nylon/bronze feel
      lastNoise = 0.6 * white + 0.4 * lastNoise;
      delayLine[i] = lastNoise * velocity;
    }

    // Simple pick position comb filter simulation (~1/7th of string)
    const pickOffset = Math.max(1, Math.floor(period / 7));
    for (let i = period - 1; i >= pickOffset; i--) {
      delayLine[i] -= 0.35 * delayLine[i - pickOffset];
    }

    let ptr = 0;
    let prev = delayLine[period - 1];

    for (let i = 0; i < totalSamples; i++) {
      const current = delayLine[ptr];
      const nextVal = damping * 0.5 * (current + prev);
      delayLine[ptr] = nextVal;
      prev = current;

      // Smooth fade-out on the last 120ms to prevent clicks
      const fadeSamples = Math.floor(sampleRate * 0.12);
      const env =
        i > totalSamples - fadeSamples
          ? (totalSamples - i) / fadeSamples
          : 1;

      data[i] = current * env;
      ptr = (ptr + 1) % period;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const noteGain = ctx.createGain();
    noteGain.gain.value = 0.55;

    source.connect(noteGain);
    noteGain.connect(this.bodyFilter);

    const startTime = ctx.currentTime + delaySeconds;
    source.start(startTime);
  }

  public playFretNote(
    stringIndex: number,
    fret: number,
    tuning: TuningPreset = TUNING_PRESETS[0],
    delaySeconds = 0
  ) {
    if (fret < 0) return;
    const { frequency } = getNoteAtPosition(stringIndex, fret, tuning);
    this.playStringFrequency(frequency, delaySeconds, 2.5, 0.9);
  }

  public playChord(
    frets: number[],
    direction: 'down' | 'up' | 'mute' = 'down',
    tuning: TuningPreset = TUNING_PRESETS[0],
    strumGapSeconds = 0.028
  ) {
    if (direction === 'mute') {
      this.playMutedStrum();
      return;
    }

    const indices = direction === 'down' ? [0, 1, 2, 3, 4, 5] : [5, 4, 3, 2, 1, 0];
    let activeCount = 0;

    for (const idx of indices) {
      const fret = frets[idx];
      if (fret >= 0) {
        const { frequency } = getNoteAtPosition(idx, fret, tuning);
        const velocity = direction === 'down' ? 0.85 : 0.72;
        this.playStringFrequency(frequency, activeCount * strumGapSeconds, 2.3, velocity);
        activeCount++;
      }
    }
  }

  public playChordArpeggio(
    frets: number[],
    tuning: TuningPreset = TUNING_PRESETS[0],
    stepSeconds = 0.22
  ) {
    let step = 0;
    for (let i = 0; i < 6; i++) {
      if (frets[i] >= 0) {
        this.playFretNote(i, frets[i], tuning, step * stepSeconds);
        step++;
      }
    }
  }

  public playMutedStrum() {
    const ctx = this.getContext();
    if (!this.masterGain) return;

    const duration = 0.065;
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * duration), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const env = Math.pow(1 - i / data.length, 2.5);
      data[i] = (Math.random() * 2 - 1) * env * 0.45;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 650;
    filter.Q.value = 1.4;

    source.connect(filter);
    filter.connect(this.masterGain);
    source.start();
  }

  public playMetronomeClick(accent = false, scheduledTime?: number) {
    const ctx = this.getContext();
    if (!this.masterGain) return;

    const time = scheduledTime ?? ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(accent ? 1320 : 880, time);
    osc.frequency.exponentialRampToValueAtTime(accent ? 520 : 380, time + 0.035);

    gain.gain.setValueAtTime(accent ? 0.45 : 0.25, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(time);
    osc.stop(time + 0.055);
  }

  public playReferenceTone(frequency: number, duration = 2.0) {
    const ctx = this.getContext();
    if (!this.masterGain) return;

    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(frequency, now);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(frequency * 2, now);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.12;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.32, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc1.connect(gain);
    osc2.connect(osc2Gain);
    osc2Gain.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }
}

export const guitarAudio = new GuitarAudioEngine();

/**
 * Autocorrelation pitch detector for real-time microphone guitar tuning.
 * Returns detected frequency in Hz or -1 if signal is too quiet/noisy.
 */
export function detectPitchAutocorrelation(
  buffer: Float32Array,
  sampleRate: number
): number {
  const size = buffer.length;
  let rms = 0;
  for (let i = 0; i < size; i++) {
    const val = buffer[i];
    rms += val * val;
  }
  rms = Math.sqrt(rms / size);
  if (rms < 0.012) return -1;

  // Trim quiet edges for cleaner autocorrelation
  let r1 = 0;
  let r2 = size - 1;
  const threshold = 0.2;
  for (let i = 0; i < size / 2; i++) {
    if (Math.abs(buffer[i]) < threshold) {
      r1 = i;
      break;
    }
  }
  for (let i = 1; i < size / 2; i++) {
    if (Math.abs(buffer[size - i]) < threshold) {
      r2 = size - i;
      break;
    }
  }

  const sliced = buffer.slice(r1, r2);
  const len = sliced.length;
  if (len < 32) return -1;

  const correlations = new Float32Array(len);
  for (let lag = 0; lag < len; lag++) {
    let sum = 0;
    for (let i = 0; i < len - lag; i++) {
      sum += sliced[i] * sliced[i + lag];
    }
    correlations[lag] = sum;
  }

  let d = 0;
  while (d < len - 1 && correlations[d] > correlations[d + 1]) {
    d++;
  }

  let maxVal = -1;
  let maxPos = -1;
  // Restrict search to guitar frequency range (~60 Hz to ~1000 Hz)
  const minLag = Math.floor(sampleRate / 1000);
  const maxLag = Math.min(len - 1, Math.ceil(sampleRate / 60));

  for (let i = Math.max(d, minLag); i <= maxLag; i++) {
    if (correlations[i] > maxVal) {
      maxVal = correlations[i];
      maxPos = i;
    }
  }

  if (maxPos <= 0) return -1;

  // Parabolic interpolation for sub-sample precision
  const x1 = maxPos > 0 ? correlations[maxPos - 1] : correlations[maxPos];
  const x2 = correlations[maxPos];
  const x3 = maxPos < len - 1 ? correlations[maxPos + 1] : correlations[maxPos];
  const a = (x1 + x3 - 2 * x2) / 2;
  const b = (x3 - x1) / 2;
  const refinedPos = a ? maxPos - b / (2 * a) : maxPos;

  const freq = sampleRate / refinedPos;
  if (freq < 60 || freq > 1000) return -1;
  return freq;
}

export function analyzeDetectedFrequency(
  frequency: number,
  tuning: TuningPreset = TUNING_PRESETS[0]
) {
  const midiFloat = 69 + 12 * Math.log2(frequency / 440);
  const nearestMidi = Math.round(midiFloat);
  const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const noteName = noteNames[((nearestMidi % 12) + 12) % 12];
  const octave = Math.floor(nearestMidi / 12) - 1;
  const cents = Math.round((midiFloat - nearestMidi) * 100);

  // Closest target guitar string in active tuning
  let closestString = tuning.strings[0];
  let minDiff = Infinity;
  for (const str of tuning.strings) {
    const diff = Math.abs(12 * Math.log2(frequency / str.frequency));
    if (diff < minDiff) {
      minDiff = diff;
      closestString = str;
    }
  }
  const centsFromString = Math.round(1200 * Math.log2(frequency / closestString.frequency));

  return {
    frequency,
    detectedNote: `${noteName}${octave}`,
    cents,
    closestString,
    centsFromString,
  };
}
