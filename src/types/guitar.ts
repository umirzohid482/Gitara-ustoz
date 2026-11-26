export type NoteName =
  | 'C'
  | 'C#'
  | 'D'
  | 'D#'
  | 'E'
  | 'F'
  | 'F#'
  | 'G'
  | 'G#'
  | 'A'
  | 'A#'
  | 'B';

export type ChordQuality = 'major' | 'minor' | '7' | 'maj7' | 'm7' | 'sus4';

export interface ChordDefinition {
  id: string;
  name: string;
  fullNameUz: string;
  root: NoteName;
  quality: ChordQuality;
  difficulty: 'Oson' | "O'rta" | 'Bare';
  // 6 elements: index 0 = 6th string (Low E), index 5 = 1st string (High E)
  // -1 = muted (X), 0 = open (O), >0 = fret number
  frets: [number, number, number, number, number, number];
  // 0 = open/muted, 1 = index, 2 = middle, 3 = ring, 4 = pinky
  fingers: [number, number, number, number, number, number];
  barre?: {
    fret: number;
    fromString: number; // 0-indexed from low E (0..5)
    toString: number;
  };
  baseFret?: number;
  intervals: string;
  tipUz: string;
}

export interface ScaleNote {
  stringIndex: number; // 0 = Low E (6th string) .. 5 = High E (1st string)
  fret: number;
  isRoot?: boolean;
  finger?: number;
}

export interface LessonStep {
  title: string;
  description: string;
}

export interface Lesson {
  id: string;
  number: number;
  stage: '1-bosqich: Asoslar' | '2-bosqich: Asosiy akkordlar' | '3-bosqich: Ritm va Bare' | '4-bosqich: Melodiya';
  title: string;
  subtitle: string;
  durationMinutes: number;
  difficulty: 'Boshlang\'ich' | "O'rta" | 'Murakkab';
  focusMode: 'open-strings' | 'chords' | 'scale' | 'arpeggio';
  chordIds: string[];
  progressionIds?: string[];
  scaleNotes?: ScaleNote[];
  arpeggioSequence?: { stringIndex: number; fret: number }[];
  defaultBpm: number;
  summary: string;
  steps: LessonStep[];
  commonMistake: string;
  practiceGoal: string;
}

export interface StrumBeat {
  direction: 'down' | 'up' | 'rest' | 'mute';
  accent?: boolean;
  label: string;
}

export interface StrummingPattern {
  id: string;
  name: string;
  timeSignature: '4/4' | '3/4' | '6/8';
  level: 'Oson' | "O'rta" | "Ilg'or";
  bpmRange: [number, number];
  defaultBpm: number;
  description: string;
  beats: StrumBeat[];
}

export interface TuningPreset {
  id: string;
  name: string;
  description: string;
  // From 6th string (Low E) to 1st string (High E)
  strings: {
    stringNumber: number; // 6 down to 1
    note: string; // e.g., 'E2'
    label: string; // e.g., 'E'
    frequency: number;
    midi: number;
  }[];
}

export interface ChordProgression {
  id: string;
  title: string;
  genre: string;
  bpm: number;
  chordIds: string[];
  description: string;
}

export type AppSection = 'lessons' | 'chords' | 'rhythm' | 'tuner';
