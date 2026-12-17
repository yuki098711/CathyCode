import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { buildCaesarEncryptDict, buildCaesarTrace } from '../data/cipherData';
import { DictionaryInspector } from './DictionaryInspector';
import { PlaybackControls } from './PlaybackControls';
import { SyncedPythonSnippet } from './SyncedPythonSnippet';
import { VariableWatchPanel } from './VariableWatchPanel';

interface StageEncryptProps {
  onNextStage: () => void;
  onSendToDecrypt: (cipherText: string, shift: number) => void;
}

const PRESETS = ['HELLO', 'CAT 123', 'PYTHON!', 'SECRET'];

export const StageEncrypt: React.FC<StageEncryptProps> = ({
  onNextStage,
  onSendToDecrypt,
}) => {
  const [inputText, setInputText] = useState('HELLO');
  const [shift, setShift] = useState(3);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(1050);

  const encryptDict = useMemo(() => buildCaesarEncryptDict(shift), [shift]);
  const trace = useMemo(
    () => buildCaesarTrace(inputText, encryptDict, 'encrypt'),
    [inputText, encryptDict]
  );

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [inputText, shift]);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIdx >= trace.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, trace.length - 1));
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIdx, trace.length, speedMs]);

  const current = trace[Math.min(stepIdx, trace.length - 1)];
  const chars = inputText.toUpperCase().split('');
  const finalResult = trace[trace.length - 1]?.resultSoFar ?? '';

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (stepIdx >= trace.length - 1) {
        setStepIdx(0);
      }
      setIsPlaying(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="text-xs font-semibold text-sky-700">
            第一站 · 體驗凱薩加密
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            電腦是怎麼「一個字母、一個字母」完成凱薩加密的？
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            電腦不會「一眼看完」整句話。按下「自動執行（慢速）」或「下一步」，觀察{' '}
            <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 text-xs">
              明文
            </code>{' '}
            裡的每一個{' '}
            <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 text-xs">
              字元
            </code>{' '}
            是如何被依序拿出來查字典、並慢慢接進{' '}
            <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 text-xs">
              結果
            </code>{' '}
            裡的！
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSendToDecrypt(finalResult, shift)}
            disabled={!finalResult}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>帶這段密文去解密站測試</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Two-Zone Sandbox Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Zone: Input, Character Tape & Dictionary (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Controls Panel */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
              <div className="sm:col-span-7 space-y-1.5">
                <label
                  htmlFor="encrypt-input"
                  className="block text-sm font-semibold text-slate-800"
                >
                  輸入明文（可試試加入空白或數字！）
                </label>
                <input
                  id="encrypt-input"
                  type="text"
                  maxLength={16}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="例如 HELLO 或 CAT 123"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-base uppercase text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                />
              </div>

              <div className="sm:col-span-5 space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <label htmlFor="encrypt-shift" className="font-semibold text-slate-800">
                    向右位移格數
                  </label>
                  <span className="font-mono font-bold text-sky-700 tabular-nums">
                    +{shift} 格
                  </span>
                </div>
                <input
                  id="encrypt-shift"
                  type="range"
                  min={1}
                  max={25}
                  value={shift}
                  onChange={(e) => setShift(Number(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono text-slate-400">
                  <span>1</span>
                  <span>13</span>
                  <span>25</span>
                </div>
              </div>
            </div>

            {/* Quick Presets */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500">快速範例：</span>
              {PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setInputText(preset)}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    inputText.toUpperCase() === preset
                      ? 'bg-sky-100 text-sky-800'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            <div className="border-t border-slate-100 pt-3">
              <PlaybackControls
                isPlaying={isPlaying}
                onTogglePlay={handleTogglePlay}
                onStepBack={() => {
                  setIsPlaying(false);
                  setStepIdx((p) => Math.max(0, p - 1));
                }}
                onStepForward={() => {
                  setIsPlaying(false);
                  setStepIdx((p) => Math.min(trace.length - 1, p + 1));
                }}
                onReset={() => {
                  setIsPlaying(false);
                  setStepIdx(0);
                }}
                canStepBack={stepIdx > 0}
                canStepForward={stepIdx < trace.length - 1}
                currentStep={stepIdx}
                totalSteps={trace.length}
                speedMs={speedMs}
                onChangeSpeed={setSpeedMs}
                accent="sky"
              />
            </div>
          </div>

          {/* Character-by-Character Tape */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                逐字元處理軌道（看指針怎麼移動）
              </h2>
              <span className="text-xs font-mono text-slate-500">
                {current.pointerIndex !== null
                  ? `目前位置：第 ${current.pointerIndex + 1} 個字`
                  : current.phase === 'output'
                  ? '迴圈結束'
                  : '準備開始'}
              </span>
            </div>

            {/* Input Tape */}
            <div className="space-y-3">
              <div>
                <div className="text-xs font-medium text-slate-500 mb-1.5">
                  輸入 明文（一次拿一個 字元）
                </div>
                {chars.length === 0 ? (
                  <div className="text-sm text-slate-400 italic py-2">請在上方輸入英文字元</div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {chars.map((ch, idx) => {
                      const isCurrent = current.pointerIndex === idx;
                      const isDone =
                        current.phase === 'output' ||
                        (current.pointerIndex !== null && idx < current.pointerIndex);
                      return (
                        <div key={`${idx}-${ch}`} className="flex flex-col items-center gap-1">
                          <div
                            className={`w-11 h-12 rounded-lg border flex items-center justify-center font-mono text-lg font-bold transition-transform duration-150 ${
                              isCurrent
                                ? 'bg-sky-600 border-sky-700 text-white -translate-y-1 shadow-sm'
                                : isDone
                                ? 'bg-slate-100 border-slate-200 text-slate-500'
                                : 'bg-white border-slate-300 text-slate-900'
                            }`}
                          >
                            {ch === ' ' ? '␣' : ch}
                          </div>
                          <span
                            className={`font-mono text-[10px] ${
                              isCurrent ? 'text-sky-700 font-bold' : 'text-slate-400'
                            }`}
                          >
                            {isCurrent ? '▲ 字元' : `[${idx}]`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Result Accumulator */}
              <div className="pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium text-slate-500">
                    累積字串 結果
                  </span>
                  <span className="font-mono text-xs text-slate-600">
                    長度：{current.resultSoFar.length}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 min-h-[52px] rounded-lg bg-slate-50 border border-slate-200 px-3 py-2">
                  {current.resultSoFar.length === 0 ? (
                    <span className="font-mono text-sm text-slate-400">
                      "" （目前還是空字串）
                    </span>
                  ) : (
                    current.resultSoFar.split('').map((outCh, idx) => {
                      const isJustAdded =
                        (current.phase === 'lookup' || current.phase === 'keep') &&
                        idx === current.resultSoFar.length - 1;
                      return (
                        <div
                          key={`${idx}-${outCh}`}
                          className={`w-10 h-10 rounded-lg border flex items-center justify-center font-mono text-base font-bold transition-all duration-150 ${
                            isJustAdded
                              ? 'bg-emerald-600 border-emerald-700 text-white scale-105'
                              : 'bg-white border-slate-300 text-slate-800'
                          }`}
                        >
                          {outCh === ' ' ? '␣' : outCh}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* Live Explanation Banner */}
            <div className="rounded-lg bg-sky-50 border border-sky-200 px-4 py-3 text-sm text-sky-950">
              <span className="font-semibold mr-1.5">電腦現在在做：</span>
              <span>{current.explanation}</span>
            </div>
          </div>

          {/* Python Dictionary Inspector */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <DictionaryInspector
              dict={encryptDict}
              activeKey={current.lookupKey}
              activeValue={current.lookupValue}
              mode="encrypt"
            />
          </div>
        </div>

        {/* Right Zone: Live Variable Watch + Synced Code (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <VariableWatchPanel
            mode="encrypt"
            inputValue={inputText.toUpperCase()}
            phase={current.phase}
            currentToken={current.currentToken}
            foundInDict={current.foundInDict}
            lookupValue={current.lookupValue}
            resultSoFar={current.resultSoFar}
            accent="sky"
          />

          <SyncedPythonSnippet
            activeLine={current.codeLine}
            mode="encrypt"
            dict={encryptDict}
            accent="sky"
          />

          {/* Pedagogical Takeaway & Next Button */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-sm font-semibold text-slate-900">
                想一想：你的流程圖會怎麼畫？
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                試著觀察：哪些步驟「只做一次」，哪些步驟會在迴圈裡「一直重複做」？畫好流程圖後，再用「慢速」或「下一步」對照上面的程式執行效果！
              </p>
            </div>
            <button
              type="button"
              onClick={onNextStage}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>下一站：解密</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
