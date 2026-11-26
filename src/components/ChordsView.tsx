import React, { useState, useEffect, useRef } from 'react';
import { Volume2, Music, Play, Square } from 'lucide-react';
import { CHORDS, CHORD_PROGRESSIONS, TUNING_PRESETS } from '../data/guitarData';
import { ChordDefinition, ChordQuality, NoteName } from '../types/guitar';
import { Fretboard } from './Fretboard';
import { ChordDiagram } from './ChordDiagram';
import { guitarAudio } from '../utils/guitarAudio';

const ROOT_FILTERS: ('Hammasi' | NoteName)[] = [
  'Hammasi',
  'C',
  'D',
  'E',
  'F',
  'G',
  'A',
  'B',
];

const QUALITY_FILTERS: { id: 'Hammasi' | ChordQuality; label: string }[] = [
  { id: 'Hammasi', label: 'Hammasi' },
  { id: 'major', label: 'Major' },
  { id: 'minor', label: 'Minor' },
  { id: '7', label: 'Septakkord (7)' },
  { id: 'maj7', label: 'Maj7' },
  { id: 'sus4', label: 'Sus4' },
];

export const ChordsView: React.FC = () => {
  const [rootFilter, setRootFilter] = useState<'Hammasi' | NoteName>('Hammasi');
  const [qualityFilter, setQualityFilter] = useState<'Hammasi' | ChordQuality>('Hammasi');
  const [selectedChordId, setSelectedChordId] = useState<string>('C');

  // Progression sequencer state
  const [activeProgressionId, setActiveProgressionId] = useState<string>(
    CHORD_PROGRESSIONS[0].id
  );
  const [isPlayingProg, setIsPlayingProg] = useState(false);
  const [progStepIdx, setProgStepIdx] = useState(0);
  const progTimerRef = useRef<number | null>(null);

  const filteredChords = CHORDS.filter((chord) => {
    const matchRoot = rootFilter === 'Hammasi' || chord.root === rootFilter;
    const matchQuality =
      qualityFilter === 'Hammasi' || chord.quality === qualityFilter;
    return matchRoot && matchQuality;
  });

  const selectedChord: ChordDefinition =
    CHORDS.find((c) => c.id === selectedChordId) || CHORDS[0];

  const activeProgression =
    CHORD_PROGRESSIONS.find((p) => p.id === activeProgressionId) ||
    CHORD_PROGRESSIONS[0];

  useEffect(() => {
    if (!isPlayingProg) {
      if (progTimerRef.current) window.clearInterval(progTimerRef.current);
      return;
    }

    const msPerBeat = (60 / activeProgression.bpm) * 1000;
    let beat = 0;

    const tick = () => {
      const chordIndex =
        Math.floor(beat / 4) % activeProgression.chordIds.length;
      const beatInBar = beat % 4;
      const chordId = activeProgression.chordIds[chordIndex];
      const chordObj = CHORDS.find((c) => c.id === chordId);

      setProgStepIdx(chordIndex);
      if (chordObj) {
        setSelectedChordId(chordObj.id);
        guitarAudio.playMetronomeClick(beatInBar === 0);
        guitarAudio.playChord(
          chordObj.frets,
          beatInBar === 1 || beatInBar === 3 ? 'up' : 'down',
          TUNING_PRESETS[0]
        );
      }
      beat++;
    };

    tick();
    progTimerRef.current = window.setInterval(tick, msPerBeat);

    return () => {
      if (progTimerRef.current) window.clearInterval(progTimerRef.current);
    };
  }, [isPlayingProg, activeProgression]);

  const handleSelectChord = (chord: ChordDefinition) => {
    setIsPlayingProg(false);
    setSelectedChordId(chord.id);
    guitarAudio.playChord(chord.frets, 'down', TUNING_PRESETS[0]);
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Akkordlar kutubxonasi
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Kerakli akkordni tanlang — grifda barmoqlar joylashuvi va haqiqiy ovozini eshiting.
            </p>
          </div>
          <div className="text-xs font-mono tabular-nums text-slate-500">
            Jami: {filteredChords.length} ta akkord ko‘rsatilmoqda
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-4">
          {/* Root filter */}
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            {ROOT_FILTERS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRootFilter(r)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  rootFilter === r
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          {/* Quality filter */}
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            {QUALITY_FILTERS.map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => setQualityFilter(q.id)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  qualityFilter === q.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Split: Fretboard + Inspector */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="space-y-5 lg:col-span-8">
          <Fretboard activeChord={selectedChord} />

          {/* Chords Grid */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Akkord shakllari
            </h2>
            {filteredChords.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500">
                Ushbu filtr bo‘yicha akkord topilmadi. Filtrni o‘zgartirib ko‘ring.
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {filteredChords.map((chord) => {
                  const active = chord.id === selectedChord.id;
                  return (
                    <button
                      key={chord.id}
                      type="button"
                      onClick={() => handleSelectChord(chord)}
                      className={`flex flex-col items-center rounded-xl border p-3 text-center transition-colors ${
                        active
                          ? 'border-amber-700 bg-amber-50/60'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex w-full items-baseline justify-between px-1">
                        <span className="font-display text-base font-bold text-slate-900">
                          {chord.name}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {chord.difficulty}
                        </span>
                      </div>
                      <ChordDiagram chord={chord} size="sm" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Inspector & Progressions */}
        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs text-slate-500">
                  {selectedChord.difficulty} · {selectedChord.quality}
                </div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  {selectedChord.name}
                </h2>
                <div className="text-xs font-medium text-slate-600">
                  {selectedChord.fullNameUz}
                </div>
              </div>
              <ChordDiagram chord={selectedChord} size="md" />
            </div>

            <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Intervallar:</span>
                <span className="font-mono font-medium text-slate-900">
                  {selectedChord.intervals}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-600">
                {selectedChord.tipUz}
              </p>

              <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-slate-600">
                <div className="rounded-lg bg-slate-50 px-2.5 py-1.5">
                  <span className="font-mono font-bold text-amber-800">1</span> — Ko‘rsatkich
                </div>
                <div className="rounded-lg bg-slate-50 px-2.5 py-1.5">
                  <span className="font-mono font-bold text-amber-800">2</span> — O‘rta barmoq
                </div>
                <div className="rounded-lg bg-slate-50 px-2.5 py-1.5">
                  <span className="font-mono font-bold text-amber-800">3</span> — Nomsiz barmoq
                </div>
                <div className="rounded-lg bg-slate-50 px-2.5 py-1.5">
                  <span className="font-mono font-bold text-amber-800">4</span> — Jimjiloq
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    guitarAudio.playChord(selectedChord.frets, 'down', TUNING_PRESETS[0])
                  }
                  className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-amber-700 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-amber-800"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Chertish</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    guitarAudio.playChordArpeggio(selectedChord.frets, TUNING_PRESETS[0])
                  }
                  className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <Music className="h-3.5 w-3.5" />
                  <span>Arpeggio</span>
                </button>
              </div>
            </div>
          </div>

          {/* Mashhur akkord ketma-ketliklari */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-slate-900">
                Mashhur ketma-ketliklar
              </h3>
              <button
                type="button"
                onClick={() => setIsPlayingProg((p) => !p)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isPlayingProg
                    ? 'bg-slate-900 text-white hover:bg-slate-800'
                    : 'bg-amber-700 text-white hover:bg-amber-800'
                }`}
              >
                {isPlayingProg ? (
                  <>
                    <Square className="h-3 w-3 fill-current" />
                    <span>To‘xtatish</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3 fill-current" />
                    <span>Tinglash</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              {CHORD_PROGRESSIONS.map((prog) => {
                const isSelected = prog.id === activeProgression.id;
                return (
                  <button
                    key={prog.id}
                    type="button"
                    onClick={() => {
                      setActiveProgressionId(prog.id);
                      setProgStepIdx(0);
                    }}
                    className={`w-full rounded-lg border p-3 text-left transition-colors ${
                      isSelected
                        ? 'border-amber-600 bg-amber-50/50'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900">
                        {prog.title}
                      </span>
                      <span className="font-mono text-[11px] tabular-nums text-slate-500">
                        {prog.bpm} BPM
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-1.5">
                      {prog.chordIds.map((cId, idx) => (
                        <span
                          key={`${cId}-${idx}`}
                          className={`rounded px-2 py-0.5 font-mono text-xs font-semibold ${
                            isSelected && isPlayingProg && progStepIdx === idx
                              ? 'bg-amber-700 text-white'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {cId}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
