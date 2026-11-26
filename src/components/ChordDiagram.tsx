import React from 'react';
import { ChordDefinition } from '../types/guitar';

interface ChordDiagramProps {
  chord: ChordDefinition;
  size?: 'sm' | 'md';
}

export const ChordDiagram: React.FC<ChordDiagramProps> = ({ chord, size = 'md' }) => {
  const width = size === 'sm' ? 124 : 156;
  const height = size === 'sm' ? 148 : 182;

  const padLeft = size === 'sm' ? 20 : 24;
  const padRight = size === 'sm' ? 14 : 18;
  const padTop = size === 'sm' ? 24 : 28;
  const padBottom = 14;

  const gridWidth = width - padLeft - padRight;
  const gridHeight = height - padTop - padBottom;
  const numFrets = 4;
  const stringGap = gridWidth / 5;
  const fretGap = gridHeight / numFrets;

  const positiveFrets = chord.frets.filter((f) => f > 0);
  const maxFret = positiveFrets.length > 0 ? Math.max(...positiveFrets) : 0;
  const minFret = positiveFrets.length > 0 ? Math.min(...positiveFrets) : 1;
  const startFret = maxFret > 4 ? minFret : 1;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="select-none"
      aria-label={`${chord.name} akkord chizmasi`}
    >
      {/* Nut or starting fret label */}
      {startFret === 1 ? (
        <line
          x1={padLeft}
          y1={padTop}
          x2={width - padRight}
          y2={padTop}
          stroke="#0F172A"
          strokeWidth={4}
          strokeLinecap="round"
        />
      ) : (
        <text
          x={padLeft - 8}
          y={padTop + fretGap * 0.65}
          textAnchor="end"
          className="fill-slate-600 font-mono text-[11px] font-semibold"
        >
          {startFret}fr
        </text>
      )}

      {/* Fret horizontal lines */}
      {Array.from({ length: numFrets + 1 }).map((_, idx) => {
        const y = padTop + idx * fretGap;
        return (
          <line
            key={idx}
            x1={padLeft}
            y1={y}
            x2={width - padRight}
            y2={y}
            stroke="#CBD5E1"
            strokeWidth={idx === 0 && startFret > 1 ? 2 : 1.25}
          />
        );
      })}

      {/* 6 vertical strings (left = 6th low E, right = 1st high E) */}
      {Array.from({ length: 6 }).map((_, sIdx) => {
        const x = padLeft + sIdx * stringGap;
        const fret = chord.frets[sIdx];
        return (
          <g key={sIdx}>
            <line
              x1={x}
              y1={padTop}
              x2={x}
              y2={padTop + gridHeight}
              stroke="#64748B"
              strokeWidth={1.5 - sIdx * 0.12}
            />
            {/* Top X / O indicator */}
            {fret === -1 && (
              <text
                x={x}
                y={padTop - 8}
                textAnchor="middle"
                className="fill-rose-600 font-mono text-[11px] font-bold"
              >
                ×
              </text>
            )}
            {fret === 0 && (
              <circle
                cx={x}
                cy={padTop - 11}
                r={4}
                fill="none"
                stroke="#059669"
                strokeWidth={1.75}
              />
            )}
          </g>
        );
      })}

      {/* Barre indicator if present */}
      {chord.barre && (
        <rect
          x={padLeft + chord.barre.fromString * stringGap - 7}
          y={
            padTop +
            (chord.barre.fret - startFret + 0.5) * fretGap -
            (size === 'sm' ? 6.5 : 7.5)
          }
          width={
            (chord.barre.toString - chord.barre.fromString) * stringGap + 14
          }
          height={size === 'sm' ? 13 : 15}
          rx={7.5}
          fill="#B45309"
          opacity={0.92}
        />
      )}

      {/* Finger dots */}
      {chord.frets.map((fret, sIdx) => {
        if (fret <= 0) return null;
        const relFret = fret - startFret + 1;
        if (relFret < 1 || relFret > numFrets) return null;

        const cx = padLeft + sIdx * stringGap;
        const cy = padTop + (relFret - 0.5) * fretGap;
        const finger = chord.fingers[sIdx];

        return (
          <g key={sIdx}>
            <circle
              cx={cx}
              cy={cy}
              r={size === 'sm' ? 7 : 8.5}
              fill="#B45309"
            />
            {finger > 0 && (
              <text
                x={cx}
                y={cy + 3.5}
                textAnchor="middle"
                className="fill-white font-mono text-[10px] font-bold"
              >
                {finger}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};
