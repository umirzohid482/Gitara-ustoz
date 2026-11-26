import React, { useState, useCallback } from 'react';
import { Volume2, FlipHorizontal, Music } from 'lucide-react';
import { ChordDefinition, ScaleNote, TuningPreset } from '../types/guitar';
import { TUNING_PRESETS, getNoteAtPosition } from '../data/guitarData';
import { guitarAudio } from '../utils/guitarAudio';

interface FretboardProps {
  activeChord?: ChordDefinition | null;
  scaleNotes?: ScaleNote[];
  highlightedPosition?: { stringIndex: number; fret: number } | null;
  tuning?: TuningPreset;
  openStringsFocus?: boolean;
  onNotePlay?: (info: { stringNumber: number; fret: number; note: string; frequency: number }) => void;
}

const TOTAL_FRETS = 12;
const INLAY_FRETS = [3, 5, 7, 9, 12];

export const Fretboard: React.FC<FretboardProps> = ({
  activeChord = null,
  scaleNotes = [],
  highlightedPosition = null,
  tuning = TUNING_PRESETS[0],
  openStringsFocus = false,
  onNotePlay,
}) => {
  const [labelMode, setLabelMode] = useState<'fingers' | 'notes'>('fingers');
  const [leftHanded, setLeftHanded] = useState(false);
  const [vibratingStrings, setVibratingStrings] = useState<Record<number, number>>({});
  const [lastPlayed, setLastPlayed] = useState<{
    stringNumber: number;
    fret: number;
    note: string;
    frequency: number;
  } | null>(null);

  const triggerVibration = useCallback((stringIndices: number[]) => {
    const stamp = Date.now();
    setVibratingStrings((prev) => {
      const next = { ...prev };
      stringIndices.forEach((idx) => {
        next[idx] = stamp;
      });
      return next;
    });
    setTimeout(() => {
      setVibratingStrings((prev) => {
        const next = { ...prev };
        stringIndices.forEach((idx) => {
          if (next[idx] === stamp) delete next[idx];
        });
        return next;
      });
    }, 280);
  }, []);

  const handlePluck = (stringIndex: number, fret: number) => {
    guitarAudio.playFretNote(stringIndex, fret, tuning);
    triggerVibration([stringIndex]);
    const info = getNoteAtPosition(stringIndex, fret, tuning);
    const payload = {
      stringNumber: tuning.strings[stringIndex].stringNumber,
      fret,
      note: info.full,
      frequency: info.frequency,
    };
    setLastPlayed(payload);
    onNotePlay?.(payload);
  };

  const handleStrumChord = () => {
    if (!activeChord) return;
    guitarAudio.playChord(activeChord.frets, 'down', tuning);
    const activeIndices = activeChord.frets
      .map((f, idx) => (f >= 0 ? idx : -1))
      .filter((idx) => idx !== -1);
    triggerVibration(activeIndices);
  };

  const handleArpeggioChord = () => {
    if (!activeChord) return;
    guitarAudio.playChordArpeggio(activeChord.frets, tuning, 0.22);
    const activeIndices = activeChord.frets
      .map((f, idx) => (f >= 0 ? idx : -1))
      .filter((idx) => idx !== -1);
    activeIndices.forEach((idx, order) => {
      setTimeout(() => triggerVibration([idx]), order * 220);
    });
  };

  // Display order top-to-bottom: 1st string (index 5, High E) down to 6th string (index 0, Low E)
  const displayStringIndices = [5, 4, 3, 2, 1, 0];
  const fretNumbers = Array.from({ length: TOTAL_FRETS }, (_, i) => i + 1);
  const orderedFrets = leftHanded ? [...fretNumbers].reverse() : fretNumbers;

  return (
    <div className="w-full rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      {/* Workspace Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-xs text-slate-600">
          <span className="font-medium text-slate-900">Interaktiv grif</span>
          <span aria-hidden="true">·</span>
          {lastPlayed ? (
            <span className="font-mono tabular-nums text-slate-700">
              {lastPlayed.stringNumber}-tor, {lastPlayed.fret}-lad — {lastPlayed.note} ({lastPlayed.frequency.toFixed(1)} Hz)
            </span>
          ) : (
            <span>Ovoz chiqarish uchun istalgan tor yoki ladni bosing</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Segmented label mode toggle */}
          <div className="flex items-center rounded-lg bg-slate-100 p-0.5">
            <button
              type="button"
              onClick={() => setLabelMode('fingers')}
              className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                labelMode === 'fingers'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Barmoqlar
            </button>
            <button
              type="button"
              onClick={() => setLabelMode('notes')}
              className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                labelMode === 'notes'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Notalar
            </button>
          </div>

          <button
            type="button"
            onClick={() => setLeftHanded((v) => !v)}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              leftHanded
                ? 'border-amber-600 bg-amber-50 text-amber-800'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <FlipHorizontal className="h-3.5 w-3.5" />
            <span>Chap qo‘l</span>
          </button>

          {activeChord && (
            <>
              <button
                type="button"
                onClick={handleStrumChord}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-amber-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-amber-800"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Chertish ({activeChord.name})</span>
              </button>
              <button
                type="button"
                onClick={handleArpeggioChord}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <Music className="h-3.5 w-3.5" />
                <span>Arpeggio</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Rosewood Guitar Neck Stage */}
      <div className="overflow-x-auto pb-1">
        <div
          className="min-w-[760px] select-none rounded-lg border border-stone-800 bg-[#241914] px-3 py-4 shadow-inner"
          role="region"
          aria-label="Interaktiv gitara grifi"
        >
          {/* Fret numbers row */}
          <div className={`mb-2 flex items-center ${leftHanded ? 'flex-row-reverse' : 'flex-row'}`}>
            <div className="w-16 shrink-0 text-center font-mono text-[11px] font-medium text-stone-400">
              Ochiq
            </div>
            <div className="grid flex-1 grid-cols-12">
              {orderedFrets.map((fret) => (
                <div
                  key={fret}
                  className={`text-center font-mono text-[11px] tabular-nums ${
                    INLAY_FRETS.includes(fret) ? 'font-semibold text-amber-400' : 'text-stone-400'
                  }`}
                >
                  {fret}
                </div>
              ))}
            </div>
          </div>

          {/* Strings and Frets Matrix */}
          <div className="relative rounded-md bg-gradient-to-b from-[#2E2019] via-[#261A14] to-[#211611] py-2">
            {/* Pearloid Fret Inlay Dots (background layer) */}
            <div
              className={`pointer-events-none absolute inset-y-0 left-16 right-0 grid grid-cols-12 ${
                leftHanded ? 'direction-rtl' : ''
              }`}
              aria-hidden="true"
            >
              {orderedFrets.map((fret) => {
                const isSingleInlay = [3, 5, 7, 9].includes(fret);
                const isDoubleInlay = fret === 12;
                return (
                  <div
                    key={fret}
                    className={`relative flex items-center justify-center ${
                      leftHanded ? 'border-l border-stone-500/40' : 'border-r border-stone-500/40'
                    }`}
                  >
                    {isSingleInlay && (
                      <div className="h-3.5 w-3.5 rounded-full bg-stone-200/20 ring-1 ring-stone-300/20" />
                    )}
                    {isDoubleInlay && (
                      <div className="flex flex-col gap-14">
                        <div className="h-3 w-3 rounded-full bg-stone-200/25 ring-1 ring-stone-300/20" />
                        <div className="h-3 w-3 rounded-full bg-stone-200/25 ring-1 ring-stone-300/20" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* String rows */}
            <div className="relative z-10 flex flex-col divide-y divide-transparent">
              {displayStringIndices.map((stringIndex) => {
                const strMeta = tuning.strings[stringIndex];
                const isWound = stringIndex <= 2; // strings 6, 5, 4
                const thicknessPx =
                  stringIndex === 0
                    ? 3.2
                    : stringIndex === 1
                    ? 2.7
                    : stringIndex === 2
                    ? 2.2
                    : stringIndex === 3
                    ? 1.7
                    : stringIndex === 4
                    ? 1.3
                    : 1.0;

                const chordFret = activeChord ? activeChord.frets[stringIndex] : undefined;
                const chordFinger = activeChord ? activeChord.fingers[stringIndex] : 0;
                const isMuted = chordFret === -1;
                const isOpenChordString = chordFret === 0;
                const isVibrating = Boolean(vibratingStrings[stringIndex]);

                return (
                  <div
                    key={strMeta.stringNumber}
                    className={`relative flex h-10 items-center ${
                      leftHanded ? 'flex-row-reverse' : 'flex-row'
                    }`}
                  >
                    {/* String visual wire spanning across all frets */}
                    <div
                      className={`pointer-events-none absolute left-16 right-0 z-0 ${
                        isVibrating ? 'animate-string-vibrate' : ''
                      }`}
                      style={{
                        height: `${thicknessPx}px`,
                        background: isWound
                          ? 'linear-gradient(180deg, #E2B887 0%, #A97947 60%, #7C542D 100%)'
                          : 'linear-gradient(180deg, #F1F5F9 0%, #CBD5E1 60%, #94A3B8 100%)',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.65)',
                      }}
                    />

                    {/* Nut / Open String Button */}
                    <div
                      className={`relative z-20 flex w-16 shrink-0 items-center justify-center ${
                        leftHanded
                          ? 'border-l-4 border-stone-200/90'
                          : 'border-r-4 border-stone-200/90'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handlePluck(stringIndex, 0)}
                        title={`${strMeta.stringNumber}-tor (${strMeta.note}) ochiq chertish`}
                        className={`flex h-7 w-12 items-center justify-center rounded-md font-mono text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-amber-400 ${
                          isMuted
                            ? 'bg-stone-900/90 text-rose-400 ring-1 ring-rose-500/40'
                            : isOpenChordString || openStringsFocus
                            ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/70 hover:bg-emerald-500/35'
                            : 'bg-stone-800/80 text-stone-200 hover:bg-stone-700'
                        }`}
                      >
                        {isMuted ? (
                          <span>✕ {strMeta.label}</span>
                        ) : (
                          <span>
                            {strMeta.stringNumber}·{strMeta.label}
                          </span>
                        )}
                      </button>
                    </div>

                    {/* 12 Frets */}
                    <div className="relative z-10 grid flex-1 grid-cols-12">
                      {orderedFrets.map((fret) => {
                        const noteInfo = getNoteAtPosition(stringIndex, fret, tuning);
                        const isChordTarget = chordFret === fret;
                        const scaleMatch = scaleNotes.find(
                          (s) => s.stringIndex === stringIndex && s.fret === fret
                        );
                        const isArpeggioActive =
                          highlightedPosition?.stringIndex === stringIndex &&
                          highlightedPosition?.fret === fret;

                        const isBarreHere =
                          activeChord?.barre &&
                          activeChord.barre.fret === fret &&
                          stringIndex >= activeChord.barre.fromString &&
                          stringIndex <= activeChord.barre.toString;

                        return (
                          <button
                            key={fret}
                            type="button"
                            onClick={() => handlePluck(stringIndex, fret)}
                            aria-label={`${strMeta.stringNumber}-tor, ${fret}-lad, ${noteInfo.full}`}
                            className="group relative flex h-10 items-center justify-center focus-visible:outline-2 focus-visible:outline-amber-400"
                          >
                            {/* Subtle barre connector background */}
                            {isBarreHere && (
                              <span
                                className="pointer-events-none absolute inset-y-0 w-4 bg-amber-500/25"
                                aria-hidden="true"
                              />
                            )}

                            {/* Active Chord Marker */}
                            {isChordTarget && (
                              <span
                                className={`relative z-20 flex h-7 w-7 items-center justify-center rounded-full font-mono text-xs font-bold shadow-md transition-transform group-hover:scale-110 ${
                                  isArpeggioActive
                                    ? 'bg-emerald-400 text-slate-950 ring-2 ring-white'
                                    : 'bg-amber-500 text-slate-950 ring-2 ring-amber-200/80'
                                }`}
                              >
                                {labelMode === 'fingers'
                                  ? chordFinger > 0
                                    ? chordFinger
                                    : '•'
                                  : noteInfo.note}
                              </span>
                            )}

                            {/* Scale Note Marker (when in scale mode or no chord target overlapping) */}
                            {!isChordTarget && scaleMatch && (
                              <span
                                className={`relative z-20 flex h-7 w-7 items-center justify-center rounded-full font-mono text-xs font-bold shadow-md transition-transform group-hover:scale-110 ${
                                  scaleMatch.isRoot
                                    ? 'bg-amber-500 text-slate-950 ring-2 ring-white'
                                    : 'bg-sky-400 text-slate-950 ring-1 ring-sky-100'
                                }`}
                              >
                                {labelMode === 'fingers' && scaleMatch.finger
                                  ? scaleMatch.finger
                                  : noteInfo.note}
                              </span>
                            )}

                            {/* Arpeggio Highlight on open or non-chord fretted note */}
                            {!isChordTarget && !scaleMatch && isArpeggioActive && (
                              <span className="relative z-20 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-400 font-mono text-xs font-bold text-slate-950 ring-2 ring-white">
                                {noteInfo.note}
                              </span>
                            )}

                            {/* Hover note preview for unexplored frets */}
                            {!isChordTarget && !scaleMatch && !isArpeggioActive && (
                              <span className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-stone-100/90 font-mono text-[10px] font-semibold text-stone-900 opacity-0 transition-opacity group-hover:opacity-100">
                                {noteInfo.note}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Legend */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-stone-300">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-amber-500" />
                <span>Bosiladigan lad (Tayanch)</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span>Ochiq tor / Faol nota</span>
              </span>
              {scaleNotes.length > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-sky-400" />
                  <span>Gamma notasi</span>
                </span>
              )}
            </div>
            <span className="font-mono tabular-nums text-stone-400">
              Sozlash: {tuning.name}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
