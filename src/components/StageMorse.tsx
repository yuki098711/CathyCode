import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Volume2 } from 'lucide-react';
import {
  buildMorseDecryptTrace,
  buildMorseNaiveCharTrace,
  encodeToMorseTokens,
  findAmbiguousMorseDecodings,
  MORSE_DICT,
  MORSE_REVERSE_DICT,
} from '../data/cipherData';
import { PlaybackControls } from './PlaybackControls';
import { SyncedPythonSnippet } from './SyncedPythonSnippet';
import { VariableWatchPanel } from './VariableWatchPanel';

const MORSE_PRESETS = [
  { label: 'CAT (變 TETEETT!)', word: 'CAT' },
  { label: 'A (變 ET!)', word: 'A' },
  { label: 'U (變 EET!)', word: 'U' },
  { label: 'SOS (變 EEETTTEEE!)', word: 'SOS' },
];

export const StageMorse: React.FC = () => {
  const [plainInput, setPlainInput] = useState('CAT');
  const [useSpaceSeparator, setUseSpaceSeparator] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(1050);
  const [isBeeping, setIsBeeping] = useState(false);

  const encodedTokens = useMemo(() => encodeToMorseTokens(plainInput), [plainInput]);
  const morseWithSpaces = useMemo(
    () => encodedTokens.map((t) => t.code).join(' '),
    [encodedTokens]
  );
  const morseWithoutSpaces = useMemo(
    () => encodedTokens.map((t) => (t.code === '/' ? '' : t.code)).join(''),
    [encodedTokens]
  );

  const ambiguousOptions = useMemo(
    () => findAmbiguousMorseDecodings(morseWithoutSpaces, 12),
    [morseWithoutSpaces]
  );

  const naiveCharByCharDecrypt = useMemo(() => {
    return morseWithoutSpaces
      .split('')
      .map((ch) => (ch === '.' ? 'E' : ch === '-' ? 'T' : '?'))
      .join('');
  }, [morseWithoutSpaces]);

  const splitDecode = useMemo(
    () => buildMorseDecryptTrace(morseWithSpaces),
    [morseWithSpaces]
  );

  const naiveDecode = useMemo(
    () => buildMorseNaiveCharTrace(morseWithoutSpaces),
    [morseWithoutSpaces]
  );

  const activeTokens = useSpaceSeparator ? splitDecode.tokens : naiveDecode.tokens;
  const activeTrace = useSpaceSeparator ? splitDecode.steps : naiveDecode.steps;

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [plainInput, useSpaceSeparator]);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIdx >= activeTrace.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, activeTrace.length - 1));
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIdx, activeTrace.length, speedMs]);

  const current = activeTrace[Math.min(stepIdx, activeTrace.length - 1)];

  const handlePlayMorseAudio = async () => {
    if (isBeeping || !morseWithSpaces) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      setIsBeeping(true);

      let time = ctx.currentTime + 0.05;
      const unit = 0.085;

      for (const ch of morseWithSpaces) {
        if (ch === '.' || ch === '-') {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = 660;
          const dur = ch === '.' ? unit : unit * 3;
          gain.gain.setValueAtTime(0.001, time);
          gain.gain.exponentialRampToValueAtTime(0.16, time + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(time);
          osc.stop(time + dur + 0.01);
          time += dur + unit;
        } else if (ch === ' ') {
          time += unit * 2.5;
        } else if (ch === '/') {
          time += unit * 4;
        }
      }

      const totalMs = Math.max(300, (time - ctx.currentTime) * 1000);
      window.setTimeout(() => {
        setIsBeeping(false);
        ctx.close().catch(() => {});
      }, totalMs);
    } catch {
      setIsBeeping(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="text-xs font-semibold text-sky-700">
            第四站 · 非「一字元對一字元」的摩斯密碼
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            當一個字母變成 1～4 個符號，原本的做法為什麼會失靈？
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            凱薩密碼永遠是「1 個字元換 1 個字元」，所以解密可以寫{' '}
            <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 text-xs">
              for 字元 in 密文:
            </code>
            。但摩斯密碼每個字母長度不同，如果直接接在一起、又不改變處理方式，就會發生大混亂！
          </p>
        </div>

        <button
          type="button"
          onClick={handlePlayMorseAudio}
          disabled={isBeeping || !morseWithSpaces}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Volume2 className="w-4 h-4 text-sky-600" />
          <span>{isBeeping ? '播放摩斯音效中...' : '聽聽看摩斯密碼聲音'}</span>
        </button>
      </div>

      {/* Top Experiment: Delimiter On vs Off */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 flex-1 max-w-md">
            <label htmlFor="morse-input" className="block text-sm font-semibold text-slate-800">
              輸入英文單字來轉成摩斯密碼
            </label>
            <input
              id="morse-input"
              type="text"
              maxLength={10}
              value={plainInput}
              onChange={(e) => setPlainInput(e.target.value)}
              placeholder="例如 ET, IT, CAT, SOS"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 font-mono text-base uppercase text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-slate-500">必試陷阱題：</span>
              {MORSE_PRESETS.map((p) => (
                <button
                  key={p.word}
                  type="button"
                  onClick={() => setPlainInput(p.word)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
                    plainInput.toUpperCase() === p.word
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Toggle Switch: No Space vs Space + split */}
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-slate-600">
              選擇你的加密與解密策略：
            </div>
            <div className="inline-flex p-1 rounded-lg bg-slate-100 border border-slate-200">
              <button
                type="button"
                onClick={() => setUseSpaceSeparator(false)}
                className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  !useSpaceSeparator
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                沿用凱薩做法（不加空白分隔）
              </button>
              <button
                type="button"
                onClick={() => setUseSpaceSeparator(true)}
                className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  useSpaceSeparator
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                改良做法（加空白 + split(" ")）
              </button>
            </div>
          </div>
        </div>

        {/* Encoding Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-2.5">
            <div className="text-xs font-semibold text-slate-600">
              1. 加密時，每個字母長度都不一樣：
            </div>
            <div className="flex flex-wrap gap-2">
              {encodedTokens.length === 0 ? (
                <span className="text-xs text-slate-400">請輸入英文字母 A-Z</span>
              ) : (
                encodedTokens.map((t, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-center"
                  >
                    <div className="font-mono text-sm font-bold text-slate-900">
                      {t.char === ' ' ? '空白' : t.char}
                    </div>
                    <div className="text-[10px] text-slate-400">↓ ({t.code.length}字元)</div>
                    <div className="font-mono text-sm font-bold text-sky-700">{t.code}</div>
                  </div>
                ))
              )}
            </div>
            <div className="pt-1 text-xs text-slate-600">
              合起來的 摩斯密文 字串：
              <code className="ml-2 px-2 py-0.5 rounded bg-white border border-slate-200 font-mono font-bold text-slate-900">
                {useSpaceSeparator
                  ? `"${morseWithSpaces}"`
                  : `"${morseWithoutSpaces}"`}
              </code>
            </div>
          </div>

          {/* What happens during Decryption? */}
          {!useSpaceSeparator ? (
            <div className="rounded-lg bg-amber-50 border border-amber-200 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-950">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>2. 糟糕！沒加空白的話，解密會發生兩種災難：</span>
              </div>
              <div className="space-y-2 text-xs text-amber-900">
                <div className="rounded-md bg-white/80 border border-amber-200 p-2.5">
                  <span className="font-semibold">災難 A（沿用凱薩 1 字元迴圈）：</span>
                  如果寫 <code className="font-mono">for 字元 in "{morseWithoutSpaces}":</code>，
                  電腦一次只看一個點或劃，只能硬轉成{' '}
                  <strong className="font-mono text-red-700">"{naiveCharByCharDecrypt}"</strong>
                  （如果是輸入 A，就永遠變回 ET 了！）。
                </div>
                <div className="rounded-md bg-white/80 border border-amber-200 p-2.5">
                  <span className="font-semibold">災難 B（不知道哪裡切開）：</span>
                  光看 <code className="font-mono">"{morseWithoutSpaces}"</code>，
                  到底原本是哪幾個字？電腦算出高達{' '}
                  <strong>{ambiguousOptions.length}{ambiguousOptions.length >= 12 ? '+' : ''}</strong>{' '}
                  種可能：
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {ambiguousOptions.map((opt) => (
                      <span
                        key={opt}
                        className={`px-2 py-0.5 rounded font-mono text-xs ${
                          opt === plainInput.toUpperCase().replace(/\s+/g, '')
                            ? 'bg-emerald-100 text-emerald-900 font-bold'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {opt}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-950">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>2. 加上空白分隔後，只要多一個 split(" ") 就成功了！</span>
              </div>
              <p className="text-xs text-emerald-900 leading-relaxed">
                加密時每個字母之間多接一個空白 <code className="font-mono">" "</code>，解密時不能再「一個字元一個字元」跑，而是要先用{' '}
                <code className="font-mono font-bold bg-white px-1.5 py-0.5 rounded border border-emerald-200">
                  摩斯密文.split(" ")
                </code>{' '}
                切成一組一組的密碼串列，再去查摩斯解密字典！
              </p>
              <div className="rounded-md bg-white/80 border border-emerald-200 p-2.5 text-xs text-emerald-900">
                例如：<code className="font-mono">ET</code> → <code className="font-mono">". -"</code>（兩組）；
                <code className="font-mono ml-2">A</code> → <code className="font-mono">".-"</code>（一組），再也不會搞混！
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Morse Step-by-Step Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Token Stepper & Morse Dictionary (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                {useSpaceSeparator
                  ? '改良版摩斯解密：一次看「一組」密碼（split 之後）'
                  : '沿用凱薩做法：一次只看「一個符號」（未加空白）'}
              </h2>
              <span className="text-xs font-mono text-slate-500">
                {useSpaceSeparator
                  ? `共 ${activeTokens.length} 組密碼`
                  : `共 ${activeTokens.length} 個字元`}
              </span>
            </div>

            <PlaybackControls
              isPlaying={isPlaying}
              onTogglePlay={() => {
                if (isPlaying) {
                  setIsPlaying(false);
                } else {
                  if (stepIdx >= activeTrace.length - 1) setStepIdx(0);
                  setIsPlaying(true);
                }
              }}
              onStepBack={() => {
                setIsPlaying(false);
                setStepIdx((p) => Math.max(0, p - 1));
              }}
              onStepForward={() => {
                setIsPlaying(false);
                setStepIdx((p) => Math.min(activeTrace.length - 1, p + 1));
              }}
              onReset={() => {
                setIsPlaying(false);
                setStepIdx(0);
              }}
              canStepBack={stepIdx > 0}
              canStepForward={stepIdx < activeTrace.length - 1}
              currentStep={stepIdx}
              totalSteps={activeTrace.length}
              speedMs={speedMs}
              onChangeSpeed={setSpeedMs}
              accent={useSpaceSeparator ? 'emerald' : 'sky'}
            />

            {/* Token / Char Tape */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div>
                <div className="text-xs font-medium text-slate-500 mb-1.5">
                  {useSpaceSeparator
                    ? '經過 split(" ") 切出來的 密碼串列（for 密碼 in 密碼串列:）'
                    : '沒加空白的 摩斯密文（沿用 for 字元 in 摩斯密文:）'}
                </div>
                <div className="flex flex-wrap gap-2">
                  {activeTokens.map((tok, idx) => {
                    const isCurrent = current.pointerIndex === idx;
                    const isDone =
                      current.phase === 'output' ||
                      (current.pointerIndex !== null && idx < current.pointerIndex);
                    return (
                      <div key={`${idx}-${tok}`} className="flex flex-col items-center gap-1">
                        <div
                          className={`${
                            useSpaceSeparator ? 'min-w-[56px] px-3' : 'w-11'
                          } h-11 rounded-lg border flex items-center justify-center font-mono text-base font-bold transition-transform duration-150 ${
                            isCurrent
                              ? useSpaceSeparator
                                ? 'bg-emerald-600 border-emerald-700 text-white -translate-y-1 shadow-sm'
                                : 'bg-sky-600 border-sky-700 text-white -translate-y-1 shadow-sm'
                              : isDone
                              ? 'bg-slate-100 border-slate-200 text-slate-500'
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}
                        >
                          {tok}
                        </div>
                        <span
                          className={`font-mono text-[10px] ${
                            isCurrent
                              ? useSpaceSeparator
                                ? 'text-emerald-700 font-bold'
                                : 'text-sky-700 font-bold'
                              : 'text-slate-400'
                          }`}
                        >
                          {isCurrent
                            ? useSpaceSeparator
                              ? '▲ 密碼'
                              : '▲ 字元'
                            : `[${idx}]`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="text-xs font-medium text-slate-500 mb-1.5">
                  還原 結果
                </div>
                <div className="min-h-[48px] rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex flex-wrap items-center gap-2">
                  {current.resultSoFar.length === 0 ? (
                    <span className="font-mono text-sm text-slate-400">""</span>
                  ) : (
                    current.resultSoFar.split('').map((ch, i) => (
                      <span
                        key={i}
                        className="w-9 h-9 rounded-lg border border-slate-300 bg-white flex items-center justify-center font-mono text-base font-bold text-slate-900"
                      >
                        {ch === ' ' ? '␣' : ch}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div
              className={`rounded-lg border px-4 py-3 text-sm ${
                !useSpaceSeparator && current.phase === 'output'
                  ? 'bg-amber-50 border-amber-200 text-amber-950'
                  : 'bg-sky-50 border-sky-200 text-sky-950'
              }`}
            >
              <span className="font-semibold mr-1.5">電腦現在在做：</span>
              <span>{current.explanation}</span>
              {!useSpaceSeparator &&
                current.phase === 'output' &&
                current.resultSoFar !== plainInput.toUpperCase().replace(/\s+/g, '') && (
                  <span className="block mt-1 font-semibold text-red-700">
                    原本明文是 "{plainInput.toUpperCase()}"，沿用凱薩做法卻解成 "{current.resultSoFar}" —— 完全錯了！切換成「改良做法」試試看吧！
                  </span>
                )}
            </div>
          </div>

          {/* Reference Morse Dict */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>摩斯密碼字典對照表（長度 1~4 不固定）</span>
              <span>
                {current.lookupKey && current.lookupValue
                  ? `查詢 "${current.lookupKey}" → '${current.lookupValue}'`
                  : 'A - Z'}
              </span>
            </div>
            <div className="grid grid-cols-6 sm:grid-cols-9 gap-1.5">
              {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((letter) => {
                const code = MORSE_DICT[letter];
                const isActive = current.lookupValue === letter;
                return (
                  <div
                    key={letter}
                    className={`rounded-lg border py-1.5 px-1 text-center transition-colors ${
                      isActive
                        ? useSpaceSeparator
                          ? 'bg-emerald-600 border-emerald-700 text-white'
                          : 'bg-sky-600 border-sky-700 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                  >
                    <div className="font-mono text-xs font-bold">{letter}</div>
                    <div
                      className={`font-mono text-[11px] ${
                        isActive ? 'text-white/85' : 'text-slate-500'
                      }`}
                    >
                      {code}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Variable Watch & Synced Code (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <VariableWatchPanel
            mode={useSpaceSeparator ? 'morse' : 'morse-naive'}
            inputValue={useSpaceSeparator ? morseWithSpaces : morseWithoutSpaces}
            phase={current.phase}
            currentToken={current.currentToken}
            foundInDict={current.foundInDict}
            lookupValue={current.lookupValue}
            resultSoFar={current.resultSoFar}
            accent={useSpaceSeparator ? 'emerald' : 'sky'}
          />

          <SyncedPythonSnippet
            activeLine={current.codeLine}
            mode={useSpaceSeparator ? 'morse' : 'morse-naive'}
            dict={MORSE_REVERSE_DICT}
            accent={useSpaceSeparator ? 'emerald' : 'sky'}
          />
        </div>
      </div>
    </div>
  );
};
