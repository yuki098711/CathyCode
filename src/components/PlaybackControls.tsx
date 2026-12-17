import React from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';

interface PlaybackControlsProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  onReset: () => void;
  canStepBack: boolean;
  canStepForward: boolean;
  currentStep: number;
  totalSteps: number;
  speedMs: number;
  onChangeSpeed: (ms: number) => void;
  accent?: 'sky' | 'emerald';
}

export const PlaybackControls: React.FC<PlaybackControlsProps> = ({
  isPlaying,
  onTogglePlay,
  onStepBack,
  onStepForward,
  onReset,
  canStepBack,
  canStepForward,
  currentStep,
  totalSteps,
  speedMs,
  onChangeSpeed,
  accent = 'sky',
}) => {
  const primaryBg =
    accent === 'emerald'
      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
      : 'bg-sky-600 hover:bg-sky-700 text-white';

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onTogglePlay}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${primaryBg}`}
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          <span>{isPlaying ? '暫停' : currentStep >= totalSteps - 1 ? '重頭播放' : '自動執行'}</span>
        </button>

        <button
          type="button"
          onClick={onStepBack}
          disabled={!canStepBack}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="上一步"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>上一步</span>
        </button>

        <button
          type="button"
          onClick={onStepForward}
          disabled={!canStepForward}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="下一步"
        >
          <span>下一步</span>
          <ChevronRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="重設"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>重設</span>
        </button>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {[
            { label: '慢速', ms: 1050 },
            { label: '正常', ms: 600 },
            { label: '快速', ms: 260 },
          ].map((opt) => (
            <button
              key={opt.ms}
              type="button"
              onClick={() => onChangeSpeed(opt.ms)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                speedMs === opt.ms
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <span className="text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
          步驟 {currentStep + 1} / {totalSteps}
        </span>
      </div>
    </div>
  );
};
