import React, { useState, useEffect, useRef } from 'react';
import {
  CheckCircle2,
  Circle,
  Play,
  Square,
  ChevronRight,
  AlertCircle,
  Target,
  Clock,
} from 'lucide-react';
import { CHORDS, LESSONS, TUNING_PRESETS } from '../data/guitarData';
import { ChordDefinition, Lesson } from '../types/guitar';
import { Fretboard } from './Fretboard';
import { ChordDiagram } from './ChordDiagram';
import { guitarAudio } from '../utils/guitarAudio';

interface LessonsViewProps {
  completedLessonIds: string[];
  onToggleComplete: (lessonId: string) => void;
  onAddPracticeMinutes: (minutes: number) => void;
  activeLessonId: string;
  onSelectLesson: (lessonId: string) => void;
}

export const LessonsView: React.FC<LessonsViewProps> = ({
  completedLessonIds,
  onToggleComplete,
  onAddPracticeMinutes,
  activeLessonId,
  onSelectLesson,
}) => {
  const activeLesson: Lesson =
    LESSONS.find((l) => l.id === activeLessonId) || LESSONS[0];

  const [selectedChordId, setSelectedChordId] = useState<string>(
    activeLesson.chordIds[0] || 'Em'
  );
  const [bpm, setBpm] = useState<number>(activeLesson.defaultBpm);
  const [isLoopPlaying, setIsLoopPlaying] = useState(false);
  const [loopStep, setLoopStep] = useState(0);
  const [currentBeat, setCurrentBeat] = useState(0);
  const [highlightedPos, setHighlightedPos] = useState<{
    stringIndex: number;
    fret: number;
  } | null>(null);

  const timerRef = useRef<number | null>(null);
  const practiceSecondsRef = useRef(0);

  // Sync defaults when switching lessons
  useEffect(() => {
    setIsLoopPlaying(false);
    setLoopStep(0);
    setCurrentBeat(0);
    setHighlightedPos(null);
    setBpm(activeLesson.defaultBpm);
    if (activeLesson.chordIds.length > 0) {
      setSelectedChordId(activeLesson.chordIds[0]);
    }
  }, [activeLesson.id, activeLesson.defaultBpm, activeLesson.chordIds]);

  const activeChord: ChordDefinition | null =
    activeLesson.focusMode === 'scale' || activeLesson.focusMode === 'open-strings'
      ? null
      : CHORDS.find((c) => c.id === selectedChordId) || null;

  // Practice loop playback engine
  useEffect(() => {
    if (!isLoopPlaying) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      setHighlightedPos(null);
      return;
    }

    const msPerBeat = (60 / bpm) * 1000;
    let beatCounter = 0;

    const tick = () => {
      practiceSecondsRef.current += msPerBeat / 1000;
      if (practiceSecondsRef.current >= 60) {
        practiceSecondsRef.current -= 60;
        onAddPracticeMinutes(1);
      }

      if (activeLesson.focusMode === 'scale' && activeLesson.scaleNotes) {
        const notes = activeLesson.scaleNotes;
        const idx = beatCounter % notes.length;
        const target = notes[idx];
        guitarAudio.playFretNote(target.stringIndex, target.fret, TUNING_PRESETS[0]);
        setHighlightedPos({ stringIndex: target.stringIndex, fret: target.fret });
        setLoopStep(idx);
        setCurrentBeat(beatCounter % 4);
      } else if (
        activeLesson.focusMode === 'arpeggio' &&
        activeLesson.arpeggioSequence
      ) {
        const seq = activeLesson.arpeggioSequence;
        const prog = activeLesson.progressionIds || ['Am'];
        const chordIdx = Math.floor(beatCounter / seq.length) % prog.length;
        const noteStep = beatCounter % seq.length;
        const currentChordObj = CHORDS.find((c) => c.id === prog[chordIdx]);
        if (currentChordObj) {
          setSelectedChordId(currentChordObj.id);
          const sIdx = seq[noteStep].stringIndex;
          const chordFret = currentChordObj.frets[sIdx];
          const fretToPlay = chordFret >= 0 ? chordFret : seq[noteStep].fret;
          guitarAudio.playFretNote(sIdx, fretToPlay, TUNING_PRESETS[0]);
          setHighlightedPos({ stringIndex: sIdx, fret: fretToPlay });
        }
        setLoopStep(chordIdx);
        setCurrentBeat(noteStep);
      } else if (activeLesson.focusMode === 'open-strings') {
        const stringOrder = [0, 1, 2, 3, 4, 5];
        const idx = beatCounter % stringOrder.length;
        const sIdx = stringOrder[idx];
        guitarAudio.playFretNote(sIdx, 0, TUNING_PRESETS[0]);
        setHighlightedPos({ stringIndex: sIdx, fret: 0 });
        setCurrentBeat(idx);
      } else {
        const prog = activeLesson.progressionIds || activeLesson.chordIds;
        const barLength = 4;
        const chordIdx = Math.floor(beatCounter / barLength) % prog.length;
        const beatInBar = beatCounter % barLength;
        const targetChord = CHORDS.find((c) => c.id === prog[chordIdx]);

        setLoopStep(chordIdx);
        setCurrentBeat(beatInBar);
        if (targetChord) {
          setSelectedChordId(targetChord.id);
          guitarAudio.playMetronomeClick(beatInBar === 0);
          if (beatInBar === 0 || beatInBar === 2) {
            guitarAudio.playChord(targetChord.frets, 'down', TUNING_PRESETS[0]);
          } else {
            guitarAudio.playChord(targetChord.frets, 'up', TUNING_PRESETS[0]);
          }
        }
      }

      beatCounter++;
    };

    tick();
    timerRef.current = window.setInterval(tick, msPerBeat);

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [isLoopPlaying, bpm, activeLesson, onAddPracticeMinutes]);

  const isCompleted = completedLessonIds.includes(activeLesson.id);

  const handleSelectChord = (id: string) => {
    setSelectedChordId(id);
    const ch = CHORDS.find((c) => c.id === id);
    if (ch) {
      guitarAudio.playChord(ch.frets, 'down', TUNING_PRESETS[0]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Main Two-Zone Learning Studio */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left / Interactive Stage (65% -> 8 cols) */}
        <div className="space-y-5 lg:col-span-8">
          {/* Lesson Hero Header */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-medium text-amber-800">{activeLesson.stage}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeLesson.difficulty}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Clock className="h-3.5 w-3.5" />
                    {activeLesson.durationMinutes} daqiqa
                  </span>
                </div>
                <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]">
                  {String(activeLesson.number).padStart(2, '0')}. {activeLesson.title}
                </h1>
                <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
                  {activeLesson.summary}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onToggleComplete(activeLesson.id)}
                className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                  isCompleted
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {isCompleted ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span>Dars yakunlangan</span>
                  </>
                ) : (
                  <>
                    <Circle className="h-4 w-4 text-slate-400" />
                    <span>Yakunlandi deb belgilash</span>
                  </>
                )}
              </button>
            </div>

            {/* Chord Quick Selector Tabs inside Lesson */}
            {activeLesson.focusMode !== 'scale' &&
              activeLesson.focusMode !== 'open-strings' && (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="mr-1 text-xs font-medium text-slate-500">
                      Dars akkordlari:
                    </span>
                    <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
                      {activeLesson.chordIds.map((cId) => (
                        <button
                          key={cId}
                          type="button"
                          onClick={() => handleSelectChord(cId)}
                          className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                            selectedChordId === cId
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {cId}
                        </button>
                      ))}
                    </div>
                  </div>

                  {activeChord && (
                    <span className="text-xs text-slate-600">
                      {activeChord.fullNameUz} ·{' '}
                      <span className="font-mono text-slate-800">{activeChord.intervals}</span>
                    </span>
                  )}
                </div>
              )}
          </div>

          {/* Interactive Fretboard */}
          <Fretboard
            activeChord={activeChord}
            scaleNotes={activeLesson.scaleNotes}
            highlightedPosition={highlightedPos}
            openStringsFocus={activeLesson.focusMode === 'open-strings'}
          />

          {/* Guided Practice Loop Console */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Jonli amaliyot pleyeri
                </h2>
                <p className="text-xs text-slate-500">
                  Metronom tezligini moslang va gitara bilan birga chaling
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-3">
                  <label
                    htmlFor="lesson-bpm"
                    className="whitespace-nowrap font-mono text-xs font-medium tabular-nums text-slate-700"
                  >
                    Tezlik: {bpm} BPM
                  </label>
                  <input
                    id="lesson-bpm"
                    type="range"
                    min={45}
                    max={140}
                    value={bpm}
                    onChange={(e) => setBpm(Number(e.target.value))}
                    className="h-1.5 w-28 cursor-pointer accent-amber-700"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setIsLoopPlaying((p) => !p)}
                  className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                    isLoopPlaying
                      ? 'bg-slate-900 text-white hover:bg-slate-800'
                      : 'bg-amber-700 text-white hover:bg-amber-800'
                  }`}
                >
                  {isLoopPlaying ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-current" />
                      <span>To‘xtatish</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>Mashqni boshlash</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Visual Sequence Strip */}
            <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
              {activeLesson.focusMode === 'open-strings' && (
                <div className="flex w-full items-center justify-between gap-2">
                  {TUNING_PRESETS[0].strings.map((s, idx) => (
                    <button
                      key={s.stringNumber}
                      type="button"
                      onClick={() => {
                        guitarAudio.playFretNote(idx, 0, TUNING_PRESETS[0]);
                        setHighlightedPos({ stringIndex: idx, fret: 0 });
                      }}
                      className={`flex-1 rounded-lg border py-2.5 text-center font-mono text-xs font-semibold transition-colors ${
                        isLoopPlaying && currentBeat === idx
                          ? 'border-amber-600 bg-amber-50 text-amber-900'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {s.stringNumber}-tor ({s.label})
                    </button>
                  ))}
                </div>
              )}

              {activeLesson.focusMode === 'scale' && activeLesson.scaleNotes && (
                <div className="flex w-full flex-wrap items-center gap-1.5">
                  {activeLesson.scaleNotes.map((n, idx) => (
                    <button
                      key={`${n.stringIndex}-${n.fret}`}
                      type="button"
                      onClick={() => {
                        guitarAudio.playFretNote(n.stringIndex, n.fret);
                        setHighlightedPos({ stringIndex: n.stringIndex, fret: n.fret });
                      }}
                      className={`rounded-md border px-2.5 py-1.5 font-mono text-xs font-semibold tabular-nums transition-colors ${
                        isLoopPlaying && loopStep === idx
                          ? 'border-amber-600 bg-amber-600 text-white'
                          : n.isRoot
                          ? 'border-amber-300 bg-amber-50 text-amber-900'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {6 - n.stringIndex}t:{n.fret}
                    </button>
                  ))}
                </div>
              )}

              {(activeLesson.focusMode === 'chords' ||
                activeLesson.focusMode === 'arpeggio') && (
                <div className="flex w-full flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {(activeLesson.progressionIds || activeLesson.chordIds).map(
                      (cId, idx) => {
                        const isActiveStep = isLoopPlaying && loopStep === idx;
                        return (
                          <button
                            key={`${cId}-${idx}`}
                            type="button"
                            onClick={() => handleSelectChord(cId)}
                            className={`flex min-w-[64px] items-center justify-center rounded-lg border px-4 py-2.5 font-display text-sm font-bold transition-colors ${
                              isActiveStep
                                ? 'border-amber-700 bg-amber-700 text-white'
                                : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                            }`}
                          >
                            {cId}
                          </button>
                        );
                      }
                    )}
                  </div>

                  {/* Beat Counter */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">Zarb:</span>
                    {(activeLesson.focusMode === 'arpeggio'
                      ? [0, 1, 2, 3, 4, 5]
                      : [0, 1, 2, 3]
                    ).map((b) => (
                      <span
                        key={b}
                        className={`flex h-7 w-7 items-center justify-center rounded-md font-mono text-xs font-semibold tabular-nums transition-colors ${
                          isLoopPlaying && currentBeat === b
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {b + 1}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Control & Concept Deck (35% -> 4 cols) */}
        <div className="space-y-5 lg:col-span-4">
          {/* Active Chord Box & Technique */}
          {activeChord && (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-medium text-slate-500">Faol akkord</div>
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    {activeChord.name} — {activeChord.fullNameUz}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {activeChord.tipUz}
                  </p>
                </div>
                <div className="shrink-0">
                  <ChordDiagram chord={activeChord} size="sm" />
                </div>
              </div>
            </div>
          )}

          {/* Step-by-step Guidance */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Dars bosqichlari
            </h3>
            <div className="mt-4 space-y-4">
              {activeLesson.steps.map((step) => (
                <div key={step.title} className="space-y-1">
                  <div className="text-xs font-semibold text-slate-900">
                    {step.title}
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
              <div className="rounded-lg border border-amber-200/80 bg-amber-50/70 p-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-700" />
                  <span>Ko‘p uchraydigan xato</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-amber-900/90">
                  {activeLesson.commonMistake}
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                  <Target className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                  <span>Mashq maqsadi</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {activeLesson.practiceGoal}
                </p>
              </div>
            </div>
          </div>

          {/* Syllabus List */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-slate-900">
                O‘quv dasturi
              </h3>
              <span className="font-mono text-xs tabular-nums text-slate-500">
                {completedLessonIds.length}/{LESSONS.length}
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {LESSONS.map((lesson) => {
                const active = lesson.id === activeLesson.id;
                const done = completedLessonIds.includes(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => onSelectLesson(lesson.id)}
                    className={`flex w-full items-center justify-between gap-3 py-2.5 text-left transition-colors ${
                      active ? 'text-amber-800' : 'text-slate-700 hover:text-slate-950'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {done ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      ) : (
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-semibold tabular-nums ${
                            active
                              ? 'bg-amber-700 text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {lesson.number}
                        </span>
                      )}
                      <div className="min-w-0">
                        <div
                          className={`truncate text-xs ${
                            active ? 'font-semibold' : 'font-medium'
                          }`}
                        >
                          {lesson.title}
                        </div>
                        <div className="truncate text-[11px] text-slate-400">
                          {lesson.stage} · {lesson.durationMinutes} daq
                        </div>
                      </div>
                    </div>
                    <ChevronRight
                      className={`h-3.5 w-3.5 shrink-0 ${
                        active ? 'text-amber-700' : 'text-slate-300'
                      }`}
                    />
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
