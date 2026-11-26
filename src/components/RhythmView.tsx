import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Square,
  ArrowDown,
  ArrowUp,
  Minus,
  Plus,
  Hand,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CHORDS, STRUMMING_PATTERNS, TUNING_PRESETS } from '../data/guitarData';
import { StrummingPattern } from '../types/guitar';
import { guitarAudio } from '../utils/guitarAudio';
import { ChordDiagram } from './ChordDiagram';

const ACCOMPANIMENT_OPTIONS = [
  { id: 'auto', label: 'Zanjir (Em · C · G · D)' },
  { id: 'Em', label: 'Em' },
  { id: 'Am', label: 'Am' },
  { id: 'C', label: 'C' },
  { id: 'G', label: 'G' },
  { id: 'D', label: 'D' },
];

const AUTO_CHAIN = ['Em', 'C', 'G', 'D'];

export const RhythmView: React.FC = () => {
  const [selectedPatternId, setSelectedPatternId] = useState<string>(
    STRUMMING_PATTERNS[1].id
  );
  const [bpm, setBpm] = useState<number>(STRUMMING_PATTERNS[1].defaultBpm);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeBeatIndex, setActiveBeatIndex] = useState<number>(-1);
  const [barCount, setBarCount] = useState<number>(0);
  const [accompaniment, setAccompaniment] = useState<string>('auto');
  const [enableClick, setEnableClick] = useState(true);
  const [enableGuitar, setEnableGuitar] = useState(true);

  const tapTimestampsRef = useRef<number[]>([]);
  const stepRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  const activePattern: StrummingPattern =
    STRUMMING_PATTERNS.find((p) => p.id === selectedPatternId) ||
    STRUMMING_PATTERNS[0];

  const handleSelectPattern = (pattern: StrummingPattern) => {
    setSelectedPatternId(pattern.id);
    setBpm(pattern.defaultBpm);
    setActiveBeatIndex(-1);
    stepRef.current = 0;
  };

  // Determine current chord based on bar count
  const activeChordId =
    accompaniment === 'auto'
      ? AUTO_CHAIN[barCount % AUTO_CHAIN.length]
      : accompaniment;
  const activeChord =
    CHORDS.find((c) => c.id === activeChordId) || CHORDS[0];

  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      setActiveBeatIndex(-1);
      stepRef.current = 0;
      setBarCount(0);
      return;
    }

    // Each step in our pattern represents an eighth-note subdivision
    const eighthMs = (60 / bpm / 2) * 1000;
    const totalSteps = activePattern.beats.length;

    const tick = () => {
      const idx = stepRef.current % totalSteps;
      const currentBar = Math.floor(stepRef.current / totalSteps);
      setActiveBeatIndex(idx);
      setBarCount(currentBar);

      const beat = activePattern.beats[idx];
      const isQuarterBeat = idx % 2 === 0;

      if (enableClick && isQuarterBeat) {
        guitarAudio.playMetronomeClick(idx === 0);
      }

      if (enableGuitar && beat.direction !== 'rest') {
        const chordToPlayId =
          accompaniment === 'auto'
            ? AUTO_CHAIN[currentBar % AUTO_CHAIN.length]
            : accompaniment;
        const chordObj = CHORDS.find((c) => c.id === chordToPlayId) || CHORDS[0];
        guitarAudio.playChord(chordObj.frets, beat.direction, TUNING_PRESETS[0], 0.02);
      }

      stepRef.current += 1;
    };

    tick();
    timerRef.current = window.setInterval(tick, eighthMs);

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [isPlaying, bpm, activePattern, accompaniment, enableClick, enableGuitar]);

  const handleTapTempo = () => {
    const now = performance.now();
    const recent = tapTimestampsRef.current.filter((t) => now - t < 2000);
    recent.push(now);
    tapTimestampsRef.current = recent;

    if (recent.length >= 2) {
      let sumDiff = 0;
      for (let i = 1; i < recent.length; i++) {
        sumDiff += recent[i] - recent[i - 1];
      }
      const avgMs = sumDiff / (recent.length - 1);
      const calculatedBpm = Math.round(60000 / avgMs);
      setBpm(Math.max(40, Math.min(180, calculatedBpm)));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Ritm va Metronom studiyasi
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              O‘ng qo‘l zarb yo‘nalishlarini (Pastga / Yuqoriga / Chuk) aniq tempda mashq qiling.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>O‘lcham:</span>
            <span className="font-mono font-semibold text-slate-900">
              {activePattern.timeSignature}
            </span>
            <span aria-hidden="true">·</span>
            <span>Tavsiya: {activePattern.bpmRange[0]}–{activePattern.bpmRange[1]} BPM</span>
          </div>
        </div>

        {/* Pattern selector tabs */}
        <div className="mt-5 flex flex-wrap gap-1.5 rounded-lg bg-slate-100 p-1">
          {STRUMMING_PATTERNS.map((pattern) => {
            const active = pattern.id === activePattern.id;
            return (
              <button
                key={pattern.id}
                type="button"
                onClick={() => handleSelectPattern(pattern)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {pattern.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Two-Zone Rhythm Stage */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Strumming Grid & Controls */}
        <div className="space-y-5 lg:col-span-8">
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-amber-800">
                  {activePattern.level} daraja · {activePattern.timeSignature} o‘lcham
                </div>
                <h2 className="mt-0.5 font-display text-xl font-bold text-slate-900">
                  {activePattern.name}
                </h2>
                <p className="mt-1 max-w-xl text-sm text-slate-600">
                  {activePattern.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors ${
                  isPlaying
                    ? 'bg-slate-900 text-white hover:bg-slate-800'
                    : 'bg-amber-700 text-white hover:bg-amber-800'
                }`}
              >
                {isPlaying ? (
                  <>
                    <Square className="h-4 w-4 fill-current" />
                    <span>To‘xtatish</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    <span>Ritmni yoqish</span>
                  </>
                )}
              </button>
            </div>

            {/* Visual Beat Subdivision Grid */}
            <div
              className={`mt-6 grid gap-2.5 ${
                activePattern.beats.length === 6 ? 'grid-cols-6' : 'grid-cols-4 sm:grid-cols-8'
              }`}
            >
              {activePattern.beats.map((beat, idx) => {
                const isCurrent = isPlaying && activeBeatIndex === idx;
                const isRest = beat.direction === 'rest';
                return (
                  <div
                    key={idx}
                    className={`flex flex-col items-center justify-between rounded-xl border p-3 transition-transform duration-100 ${
                      isCurrent
                        ? 'scale-[1.03] border-amber-700 bg-amber-50 shadow-sm'
                        : isRest
                        ? 'border-slate-100 bg-slate-50/70'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums ${
                        beat.accent ? 'text-amber-800' : 'text-slate-400'
                      }`}
                    >
                      {beat.label}
                    </span>

                    <div className="my-3 flex h-10 w-10 items-center justify-center">
                      {beat.direction === 'down' && (
                        <ArrowDown
                          className={`h-7 w-7 ${
                            isCurrent
                              ? 'text-amber-700'
                              : beat.accent
                              ? 'text-slate-900'
                              : 'text-slate-600'
                          }`}
                          strokeWidth={beat.accent ? 2.75 : 2}
                        />
                      )}
                      {beat.direction === 'up' && (
                        <ArrowUp
                          className={`h-6 w-6 ${
                            isCurrent ? 'text-amber-700' : 'text-sky-700'
                          }`}
                          strokeWidth={2.25}
                        />
                      )}
                      {beat.direction === 'mute' && (
                        <span
                          className={`font-display text-xl font-bold ${
                            isCurrent ? 'text-amber-700' : 'text-rose-700'
                          }`}
                        >
                          ×
                        </span>
                      )}
                      {beat.direction === 'rest' && (
                        <span className="h-0.5 w-4 rounded-full bg-slate-300" />
                      )}
                    </div>

                    <span className="text-[11px] font-medium text-slate-500">
                      {beat.direction === 'down'
                        ? 'Pastga'
                        : beat.direction === 'up'
                        ? 'Yuqoriga'
                        : beat.direction === 'mute'
                        ? 'Chuk'
                        : 'Dam'}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Accompaniment Chord Picker */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-slate-600">
                  Jo‘rlik akkordi:
                </span>
                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
                  {ACCOMPANIMENT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAccompaniment(opt.id)}
                      className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                        accompaniment === opt.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEnableClick((v) => !v)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    enableClick
                      ? 'border-slate-300 bg-slate-50 text-slate-900'
                      : 'border-slate-200 bg-white text-slate-400'
                  }`}
                >
                  {enableClick ? (
                    <Volume2 className="h-3.5 w-3.5" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5" />
                  )}
                  <span>Metronom</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEnableGuitar((v) => !v)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    enableGuitar
                      ? 'border-slate-300 bg-slate-50 text-slate-900'
                      : 'border-slate-200 bg-white text-slate-400'
                  }`}
                >
                  {enableGuitar ? (
                    <Volume2 className="h-3.5 w-3.5" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5" />
                  )}
                  <span>Gitara</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Precision Metronome & Active Chord */}
        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="text-xs font-medium text-slate-500">
              Aniq temp boshqaruvi
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-4xl font-bold tabular-nums text-slate-900">
                  {bpm}
                </span>
                <span className="text-xs font-semibold text-slate-500">BPM</span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setBpm((b) => Math.max(40, b - 2))}
                  aria-label="Tempni kamaytirish"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setBpm((b) => Math.min(180, b + 2))}
                  aria-label="Tempni oshirish"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4">
              <input
                type="range"
                min={40}
                max={180}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                aria-label="Metronom tezligi BPM"
                className="h-2 w-full cursor-pointer accent-amber-700"
              />
              <div className="mt-1 flex justify-between font-mono text-[11px] tabular-nums text-slate-400">
                <span>40</span>
                <span>110</span>
                <span>180</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleTapTempo}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 active:scale-[0.99]"
            >
              <Hand className="h-4 w-4 text-amber-700" />
              <span>Tempni urish (Tap Tempo)</span>
            </button>
          </div>

          {/* Currently Strumming Chord Box */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs text-slate-500">Hozir chalinayotgan akkord</div>
                <div className="mt-1 font-display text-2xl font-bold text-slate-900">
                  {activeChord.name}
                </div>
                <div className="text-xs text-slate-600">{activeChord.fullNameUz}</div>
                <p className="mt-3 text-xs leading-relaxed text-slate-500">
                  {activeChord.tipUz}
                </p>
              </div>
              <div className="shrink-0">
                <ChordDiagram chord={activeChord} size="sm" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
