import { useState, useEffect } from 'react';
import { AppSection } from './types/guitar';
import { LESSONS } from './data/guitarData';
import { LessonsView } from './components/LessonsView';
import { ChordsView } from './components/ChordsView';
import { RhythmView } from './components/RhythmView';
import { TunerView } from './components/TunerView';

const STORAGE_KEY = 'tor_studio_progress_v1';

interface ProgressState {
  completedLessonIds: string[];
  practiceMinutes: number;
  activeLessonId: string;
}

const DEFAULT_PROGRESS: ProgressState = {
  completedLessonIds: [],
  practiceMinutes: 0,
  activeLessonId: LESSONS[0].id,
};

const NAV_ITEMS: { id: AppSection; label: string }[] = [
  { id: 'lessons', label: 'Darslar' },
  { id: 'chords', label: 'Akkordlar' },
  { id: 'rhythm', label: 'Ritm va Metronom' },
  { id: 'tuner', label: 'Tyuner' },
];

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('lessons');
  const [progress, setProgress] = useState<ProgressState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<ProgressState>;
        return {
          completedLessonIds: Array.isArray(parsed.completedLessonIds)
            ? parsed.completedLessonIds
            : [],
          practiceMinutes:
            typeof parsed.practiceMinutes === 'number'
              ? parsed.practiceMinutes
              : 0,
          activeLessonId:
            typeof parsed.activeLessonId === 'string'
              ? parsed.activeLessonId
              : LESSONS[0].id,
        };
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_PROGRESS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage errors
    }
  }, [progress]);

  const handleToggleComplete = (lessonId: string) => {
    setProgress((prev) => {
      const exists = prev.completedLessonIds.includes(lessonId);
      return {
        ...prev,
        completedLessonIds: exists
          ? prev.completedLessonIds.filter((id) => id !== lessonId)
          : [...prev.completedLessonIds, lessonId],
      };
    });
  };

  const handleAddPracticeMinutes = (minutes: number) => {
    setProgress((prev) => ({
      ...prev,
      practiceMinutes: prev.practiceMinutes + minutes,
    }));
  };

  const handleSelectLesson = (lessonId: string) => {
    setProgress((prev) => ({
      ...prev,
      activeLessonId: lessonId,
    }));
  };

  const handlePrimaryCta = () => {
    const nextUncompleted =
      LESSONS.find((l) => !progress.completedLessonIds.includes(l.id)) ||
      LESSONS[0];
    setProgress((prev) => ({
      ...prev,
      activeLessonId: nextUncompleted.id,
    }));
    setActiveSection('lessons');
  };

  const currentLesson =
    LESSONS.find((l) => l.id === progress.activeLessonId) || LESSONS[0];
  const completionPct = Math.round(
    (progress.completedLessonIds.length / LESSONS.length) * 100
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-8 px-4 py-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => setActiveSection('lessons')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Tor Studio
          </button>

          {/* Zone 2: 4 concise single-line text navigation links */}
          <nav
            aria-label="Asosiy bo'limlar"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'font-semibold text-slate-950'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-amber-700"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handlePrimaryCta}
              className="rounded-lg bg-amber-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-amber-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Amaliyotni boshlash
            </button>
          </div>
        </div>

        {/* Mobile navigation row */}
        <div className="flex md:hidden items-center gap-4 overflow-x-auto border-t border-slate-100 px-4 py-2.5">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`whitespace-nowrap shrink-0 text-xs font-medium transition-colors ${
                  active
                    ? 'font-semibold text-amber-800 underline underline-offset-4'
                    : 'text-slate-600'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {/* Clean Unboxed Progress Metadata Line */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-3.5 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-900 tabular-nums">
              {progress.completedLessonIds.length} / {LESSONS.length} dars yakunlandi
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{progress.practiceMinutes} daqiqa amaliyot</span>
            <span aria-hidden="true">·</span>
            <span>Joriy dars: {currentLesson.number}-dars</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="h-1.5 w-28 overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-amber-700 transition-all duration-200"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <span className="font-mono font-semibold tabular-nums text-slate-700">
              {completionPct}%
            </span>
          </div>
        </div>

        {/* Active Section */}
        {activeSection === 'lessons' && (
          <LessonsView
            completedLessonIds={progress.completedLessonIds}
            onToggleComplete={handleToggleComplete}
            onAddPracticeMinutes={handleAddPracticeMinutes}
            activeLessonId={progress.activeLessonId}
            onSelectLesson={handleSelectLesson}
          />
        )}
        {activeSection === 'chords' && <ChordsView />}
        {activeSection === 'rhythm' && <RhythmView />}
        {activeSection === 'tuner' && <TunerView />}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-4 py-4 text-xs text-slate-500 sm:px-6 lg:px-8">
          <span>Tor Studio — Interaktiv gitara o‘quv platformasi</span>
          <span>Standart sozlash: E2 · A2 · D3 · G3 · B3 · E4</span>
        </div>
      </footer>
    </div>
  );
}
