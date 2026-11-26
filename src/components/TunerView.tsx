import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  CheckCircle2,
  ArrowUpCircle,
  ArrowDownCircle,
  AlertTriangle,
} from 'lucide-react';
import { TUNING_PRESETS } from '../data/guitarData';
import { TuningPreset } from '../types/guitar';
import {
  analyzeDetectedFrequency,
  detectPitchAutocorrelation,
  guitarAudio,
} from '../utils/guitarAudio';

export const TunerView: React.FC = () => {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    TUNING_PRESETS[0].id
  );
  const [isMicActive, setIsMicActive] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [lockedStringNum, setLockedStringNum] = useState<number | null>(null);
  const [lastRefString, setLastRefString] = useState<number | null>(null);

  const [pitchReading, setPitchReading] = useState<{
    frequency: number;
    detectedNote: string;
    cents: number;
    closestStringNum: number;
    closestStringLabel: string;
    centsFromString: number;
  } | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const smoothCentsRef = useRef<number>(0);

  const activePreset: TuningPreset =
    TUNING_PRESETS.find((t) => t.id === selectedPresetId) || TUNING_PRESETS[0];

  const stopMicrophone = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    analyserRef.current = null;
    setIsMicActive(false);
  };

  useEffect(() => {
    return () => {
      stopMicrophone();
    };
  }, []);

  const startMicrophone = async () => {
    setMicError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setMicError(
          'Brauzeringiz mikrofon orqali ovoz yozishni qo‘llab-quvvatlamaydi. Quloq bilan sozlash tugmalaridan foydalaning.'
        );
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      streamRef.current = stream;

      const ctx = guitarAudio.getContext();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      analyserRef.current = analyser;
      setIsMicActive(true);

      const buffer = new Float32Array(analyser.fftSize);
      const sampleRate = ctx.sampleRate;

      const updatePitch = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getFloatTimeDomainData(buffer);
        const freq = detectPitchAutocorrelation(buffer, sampleRate);

        if (freq > 0) {
          const analysis = analyzeDetectedFrequency(freq, activePreset);
          const targetString =
            lockedStringNum !== null
              ? activePreset.strings.find(
                  (s) => s.stringNumber === lockedStringNum
                ) || analysis.closestString
              : analysis.closestString;

          const rawCents = Math.round(
            1200 * Math.log2(freq / targetString.frequency)
          );
          const clampedCents = Math.max(-50, Math.min(50, rawCents));
          smoothCentsRef.current =
            smoothCentsRef.current * 0.65 + clampedCents * 0.35;

          setPitchReading({
            frequency: freq,
            detectedNote: analysis.detectedNote,
            cents: Math.round(smoothCentsRef.current),
            closestStringNum: targetString.stringNumber,
            closestStringLabel: targetString.note,
            centsFromString: Math.round(smoothCentsRef.current),
          });
        }

        rafRef.current = requestAnimationFrame(updatePitch);
      };

      rafRef.current = requestAnimationFrame(updatePitch);
    } catch {
      setMicError(
        'Mikrofonga ruxsat berilmadi yoki qurilma topilmadi. Brauzer sozlamalaridan ruxsat bering yoki pastdagi tovush namunalari orqali sozlang.'
      );
      stopMicrophone();
    }
  };

  // Rebind loop if preset or locked string changes while mic is running
  useEffect(() => {
    if (!isMicActive || !analyserRef.current) return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    const analyser = analyserRef.current;
    const buffer = new Float32Array(analyser.fftSize);
    const sampleRate = guitarAudio.getContext().sampleRate;

    const updatePitch = () => {
      if (!analyserRef.current) return;
      analyserRef.current.getFloatTimeDomainData(buffer);
      const freq = detectPitchAutocorrelation(buffer, sampleRate);
      if (freq > 0) {
        const analysis = analyzeDetectedFrequency(freq, activePreset);
        const targetString =
          lockedStringNum !== null
            ? activePreset.strings.find(
                (s) => s.stringNumber === lockedStringNum
              ) || analysis.closestString
            : analysis.closestString;

        const rawCents = Math.round(
          1200 * Math.log2(freq / targetString.frequency)
        );
        const clampedCents = Math.max(-50, Math.min(50, rawCents));
        smoothCentsRef.current =
          smoothCentsRef.current * 0.65 + clampedCents * 0.35;

        setPitchReading({
          frequency: freq,
          detectedNote: analysis.detectedNote,
          cents: Math.round(smoothCentsRef.current),
          closestStringNum: targetString.stringNumber,
          closestStringLabel: targetString.note,
          centsFromString: Math.round(smoothCentsRef.current),
        });
      }
      rafRef.current = requestAnimationFrame(updatePitch);
    };

    rafRef.current = requestAnimationFrame(updatePitch);
  }, [isMicActive, activePreset, lockedStringNum]);

  const handlePlayReference = (stringNumber: number, freq: number, idx: number) => {
    setLastRefString(stringNumber);
    guitarAudio.playFretNote(idx, 0, activePreset);
    guitarAudio.playReferenceTone(freq, 2.2);
  };

  const cents = pitchReading?.centsFromString ?? 0;
  const isInTune = pitchReading !== null && Math.abs(cents) <= 5;
  const isFlat = pitchReading !== null && cents < -5;
  const isSharp = pitchReading !== null && cents > 5;

  // Map -50..+50 cents to 0%..100% slider bar position
  const gaugePercent = Math.max(2, Math.min(98, ((cents + 50) / 100) * 100));

  return (
    <div className="space-y-6">
      {/* Header & Tuning Preset Switcher */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Gitara tyuneri
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Mikrofon orqali avtomatik sozlang yoki har bir torning toza tovushini eshitib tekshiring.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            {TUNING_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setSelectedPresetId(preset.id);
                  setLockedStringNum(null);
                }}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  selectedPresetId === preset.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Two-Zone Tuner Stage */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Live Microphone Gauge */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-slate-500">
                Jonli chastota o‘lchagich
              </div>
              <div className="mt-0.5 text-sm font-semibold text-slate-900">
                {activePreset.description}
              </div>
            </div>

            <button
              type="button"
              onClick={isMicActive ? stopMicrophone : startMicrophone}
              className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors ${
                isMicActive
                  ? 'bg-slate-900 text-white hover:bg-slate-800'
                  : 'bg-amber-700 text-white hover:bg-amber-800'
              }`}
            >
              {isMicActive ? (
                <>
                  <MicOff className="h-4 w-4" />
                  <span>Mikrofonni o‘chirish</span>
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4" />
                  <span>Mikrofonni yoqish</span>
                </>
              )}
            </button>
          </div>

          {micError && (
            <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <span>{micError}</span>
            </div>
          )}

          {/* Pitch Meter Stage */}
          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-950 p-6 text-white">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-slate-400">
                {lockedStringNum
                  ? `Tanlangan tor: ${lockedStringNum}-tor`
                  : 'Avtomatik aniqlash'}
              </span>
              <span className="font-mono text-xs tabular-nums text-slate-400">
                {pitchReading
                  ? `${pitchReading.frequency.toFixed(1)} Hz`
                  : '— Hz'}
              </span>
            </div>

            {/* Big Note Readout */}
            <div className="my-6 flex flex-col items-center text-center">
              <div className="font-mono text-6xl font-bold tracking-tight tabular-nums text-white">
                {pitchReading ? pitchReading.closestStringLabel : '—'}
              </div>
              <div className="mt-2 text-xs text-slate-400">
                {pitchReading
                  ? `${pitchReading.closestStringNum}-tor (Aniqlangan: ${pitchReading.detectedNote})`
                  : isMicActive
                  ? 'Gitaraning biror torini chaling...'
                  : 'Boshlash uchun «Mikrofonni yoqish» tugmasini bosing'}
              </div>
            </div>

            {/* Linear Precision Gauge (-50 .. 0 .. +50 cents) */}
            <div className="relative mx-auto max-w-md pt-2">
              <div className="mb-2 flex justify-between font-mono text-[11px] tabular-nums text-slate-400">
                <span>-50 Past</span>
                <span className="font-semibold text-emerald-400">0 Aniq</span>
                <span>+50 Baland</span>
              </div>
              <div className="relative h-4 w-full overflow-hidden rounded-full bg-slate-800">
                {/* Center green target zone */}
                <div className="absolute inset-y-0 left-[45%] w-[10%] bg-emerald-500/25" />
                <div className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-emerald-400" />

                {/* Moving Needle Indicator */}
                {pitchReading && (
                  <div
                    className={`absolute top-0.5 bottom-0.5 w-3 -translate-x-1/2 rounded-full transition-all duration-75 ${
                      isInTune
                        ? 'bg-emerald-400'
                        : isFlat
                        ? 'bg-amber-400'
                        : 'bg-rose-400'
                    }`}
                    style={{ left: `${gaugePercent}%` }}
                  />
                )}
              </div>

              {/* Dual-coded explicit status readout (icon + text, never hue-only) */}
              <div className="mt-5 flex min-h-[32px] items-center justify-center">
                {pitchReading ? (
                  isInTune ? (
                    <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Aniq sozlangan ({cents > 0 ? `+${cents}` : cents} sent)</span>
                    </div>
                  ) : isFlat ? (
                    <div className="inline-flex items-center gap-2 text-sm font-semibold text-amber-300">
                      <ArrowUpCircle className="h-4 w-4" />
                      <span>Past — quloqchinni biroz torting ({cents} sent)</span>
                    </div>
                  ) : isSharp ? (
                    <div className="inline-flex items-center gap-2 text-sm font-semibold text-rose-300">
                      <ArrowDownCircle className="h-4 w-4" />
                      <span>Baland — biroz bo‘shating (+{cents} sent)</span>
                    </div>
                  ) : null
                ) : (
                  <span className="text-xs text-slate-500">
                    Signal kutilmoqda
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right: 6-String Reference Tone Generator & String Lock */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Quloq bilan sozlash
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Namuna tovushni eshitish uchun tor tugmasini bosing
              </p>
            </div>
            {lockedStringNum !== null && (
              <button
                type="button"
                onClick={() => setLockedStringNum(null)}
                className="text-xs font-semibold text-amber-700 hover:underline"
              >
                Avtomatikka qaytish
              </button>
            )}
          </div>

          <div className="mt-4 divide-y divide-slate-100">
            {activePreset.strings.map((s, idx) => {
              const isLocked = lockedStringNum === s.stringNumber;
              const isDetected =
                isMicActive &&
                pitchReading?.closestStringNum === s.stringNumber;
              return (
                <div
                  key={s.stringNumber}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setLockedStringNum(isLocked ? null : s.stringNumber)
                      }
                      className={`flex h-9 w-9 items-center justify-center rounded-lg border font-mono text-sm font-bold transition-colors ${
                        isLocked || isDetected
                          ? 'border-amber-600 bg-amber-50 text-amber-800'
                          : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                      }`}
                      title="Mikrofonni shu torga qulflash"
                    >
                      {s.stringNumber}
                    </button>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display text-base font-bold text-slate-900">
                          {s.note}
                        </span>
                        {isLocked && (
                          <span className="text-[11px] font-semibold text-amber-700">
                            Tanlangan
                          </span>
                        )}
                      </div>
                      <div className="font-mono text-xs tabular-nums text-slate-500">
                        {s.frequency.toFixed(2)} Hz
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handlePlayReference(s.stringNumber, s.frequency, idx)
                    }
                    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                      lastRefString === s.stringNumber
                        ? 'border-amber-600 bg-amber-50 text-amber-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Tinglash</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
