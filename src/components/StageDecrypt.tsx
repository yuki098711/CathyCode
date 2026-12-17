import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, HelpCircle } from 'lucide-react';
import {
  buildCaesarEncryptDict,
  buildCaesarTrace,
  buildReverseDict,
} from '../data/cipherData';
import { DictionaryInspector } from './DictionaryInspector';
import { PlaybackControls } from './PlaybackControls';
import { SyncedPythonSnippet } from './SyncedPythonSnippet';
import { VariableWatchPanel } from './VariableWatchPanel';

interface StageDecryptProps {
  initialCipherText: string;
  initialShift: number;
  onNextStage: () => void;
}

const MYSTERY_CASES = [
  { label: '神秘任務 1 (位移 ?)', cipher: 'KHOOR ZRUOG', hintShift: 3 },
  { label: '神秘任務 2 (位移 ?)', cipher: 'UDYMTN', hintShift: 5 },
  { label: '神秘任務 3 (位移 ?)', cipher: 'EBIIL TLOIA', hintShift: 23 },
];

export const StageDecrypt: React.FC<StageDecryptProps> = ({
  initialCipherText,
  initialShift,
  onNextStage,
}) => {
  const [cipherInput, setCipherInput] = useState(initialCipherText || 'KHOOR');
  const [guessShift, setGuessShift] = useState(initialShift || 3);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(1050);

  useEffect(() => {
    if (initialCipherText) {
      setCipherInput(initialCipherText);
      setGuessShift(initialShift);
    }
  }, [initialCipherText, initialShift]);

  const encryptDict = useMemo(() => buildCaesarEncryptDict(guessShift), [guessShift]);
  const decryptDict = useMemo(() => buildReverseDict(encryptDict), [encryptDict]);

  const trace = useMemo(
    () => buildCaesarTrace(cipherInput, decryptDict, 'decrypt'),
    [cipherInput, decryptDict]
  );

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [cipherInput, guessShift]);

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
  const chars = cipherInput.toUpperCase().split('');
  const instantFullDecrypt = trace[trace.length - 1]?.resultSoFar ?? '';

  const matchingMission = MYSTERY_CASES.find(
    (m) => m.cipher === cipherInput.toUpperCase()
  );
  const isMissionSolved =
    matchingMission && matchingMission.hintShift === guessShift;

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
          <div className="text-xs font-semibold text-emerald-700">
            第二站 · 體驗解密與反轉字典
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            解密的做法其實一模一樣，只要把「字典反轉」就好！
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            加密是「明文 → 密文」，解密只要把字典的鍵 (Key) 跟值 (Value) 對調成{' '}
            <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 text-xs">
              解密字典 = {'{值: 鍵 for 鍵, 值 in 加密字典.items()}'}
            </code>
            ，就能用相同的步驟一個字元一個字元還原！試著調整位移格數破解下面的密文吧。
          </p>
        </div>

        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900 shrink-0">
          <div className="font-semibold">目前完整預覽還原結果</div>
          <div className="font-mono text-base font-bold mt-0.5 tracking-wider">
            {instantFullDecrypt || '(空白)'}
          </div>
        </div>
      </div>

      {/* Two-Zone Sandbox Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Zone (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Mission & Controls Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            {/* Mystery Presets */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-700">
                試試看破解老師留下的密文任務（猜猜當時加密位移幾格？）：
              </span>
              <div className="flex flex-wrap gap-2">
                {MYSTERY_CASES.map((m) => (
                  <button
                    key={m.cipher}
                    type="button"
                    onClick={() => {
                      setCipherInput(m.cipher);
                      setGuessShift(1);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      cipherInput.toUpperCase() === m.cipher
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {m.label}：<span className="font-mono font-bold">{m.cipher}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end pt-2 border-t border-slate-100">
              <div className="sm:col-span-7 space-y-1.5">
                <label
                  htmlFor="decrypt-input"
                  className="block text-sm font-semibold text-slate-800"
                >
                  輸入要解密的 密文
                </label>
                <input
                  id="decrypt-input"
                  type="text"
                  maxLength={18}
                  value={cipherInput}
                  onChange={(e) => setCipherInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono text-base uppercase text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>

              <div className="sm:col-span-5 space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <label htmlFor="decrypt-shift" className="font-semibold text-slate-800">
                    嘗試金鑰 (當初位移)
                  </label>
                  <span className="font-mono font-bold text-emerald-700 tabular-nums">
                    {guessShift} 格
                  </span>
                </div>
                <input
                  id="decrypt-shift"
                  type="range"
                  min={1}
                  max={25}
                  value={guessShift}
                  onChange={(e) => setGuessShift(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono text-slate-400">
                  <span>1</span>
                  <span>13</span>
                  <span>25</span>
                </div>
              </div>
            </div>

            {/* Mission Status Feedback */}
            {matchingMission && (
              <div
                className={`flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-sm ${
                  isMissionSolved
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                {isMissionSolved ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>
                      破解成功！這段密文當初就是向右位移 <strong>{guessShift}</strong> 格加密的，明文是{' '}
                      <strong className="font-mono">{instantFullDecrypt}</strong>！
                    </span>
                  </>
                ) : (
                  <>
                    <HelpCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>
                      用位移 {guessShift} 格解出來是{' '}
                      <strong className="font-mono">{instantFullDecrypt}</strong>，看起來不像正常英文單字，再拖動滑桿找找看！
                    </span>
                  </>
                )}
              </div>
            )}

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
                accent="emerald"
              />
            </div>
          </div>

          {/* Character Tape */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                逐字元解密軌道（密文 → 明文）
              </h2>
              <span className="text-xs font-mono text-slate-500">
                {current.pointerIndex !== null
                  ? `目前位置：第 ${current.pointerIndex + 1} 個字`
                  : current.phase === 'output'
                  ? '解密完成'
                  : '準備開始'}
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <div className="text-xs font-medium text-slate-500 mb-1.5">
                  輸入 密文（一次拿一個 字元）
                </div>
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
                              ? 'bg-emerald-600 border-emerald-700 text-white -translate-y-1 shadow-sm'
                              : isDone
                              ? 'bg-slate-100 border-slate-200 text-slate-500'
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}
                        >
                          {ch === ' ' ? '␣' : ch}
                        </div>
                        <span
                          className={`font-mono text-[10px] ${
                            isCurrent ? 'text-emerald-700 font-bold' : 'text-slate-400'
                          }`}
                        >
                          {isCurrent ? '▲ 字元' : `[${idx}]`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <div className="text-xs font-medium text-slate-500 mb-1.5">
                  還原 結果
                </div>
                <div className="flex flex-wrap items-center gap-2 min-h-[52px] rounded-lg bg-slate-50 border border-slate-200 px-3 py-2">
                  {current.resultSoFar.length === 0 ? (
                    <span className="font-mono text-sm text-slate-400">
                      "" （尚未還原字元）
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
                              ? 'bg-sky-600 border-sky-700 text-white scale-105'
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

            <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-950">
              <span className="font-semibold mr-1.5">電腦現在在做：</span>
              <span>{current.explanation}</span>
            </div>
          </div>

          {/* Reverse Dictionary Inspector */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <DictionaryInspector
              dict={decryptDict}
              activeKey={current.lookupKey}
              activeValue={current.lookupValue}
              mode="decrypt"
            />
          </div>
        </div>

        {/* Right Zone (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <VariableWatchPanel
            mode="decrypt"
            inputValue={cipherInput.toUpperCase()}
            phase={current.phase}
            currentToken={current.currentToken}
            foundInDict={current.foundInDict}
            lookupValue={current.lookupValue}
            resultSoFar={current.resultSoFar}
            accent="emerald"
          />

          <SyncedPythonSnippet
            activeLine={current.codeLine}
            mode="decrypt"
            dict={encryptDict}
            accent="emerald"
          />

          <div className="rounded-xl border border-slate-200 bg-white p-5 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-sm font-semibold text-slate-900">
                等一下，字典可以隨便亂配對嗎？
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                如果我們把「不同明文字母」對應到「同一個密文字母」，反轉成解密字典時會發生什麼事？
              </p>
            </div>
            <button
              type="button"
              onClick={onNextStage}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>下一站：一對一</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
