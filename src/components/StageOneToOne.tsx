import React, { useMemo, useState } from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';

interface StageOneToOneProps {
  onNextStage: () => void;
}

const MINI_PLAIN = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
const MINI_CIPHER = ['X', 'Y', 'Z', 'W', 'P', 'Q'] as const;

const ONE_TO_ONE_MAP: Record<string, string> = {
  A: 'X',
  B: 'Y',
  C: 'Z',
  D: 'W',
  E: 'P',
  F: 'Q',
};

const COLLISION_PAIR_MAP: Record<string, string> = {
  A: 'X',
  B: 'X',
  C: 'Z',
  D: 'W',
  E: 'P',
  F: 'Q',
};

const TRIPLE_COLLISION_MAP: Record<string, string> = {
  A: 'X',
  B: 'X',
  C: 'X',
  D: 'W',
  E: 'P',
  F: 'P',
};

export const StageOneToOne: React.FC<StageOneToOneProps> = ({ onNextStage }) => {
  const [mapping, setMapping] = useState<Record<string, string>>(COLLISION_PAIR_MAP);
  const [selectedPlain, setSelectedPlain] = useState<string | null>(null);
  const [testWord, setTestWord] = useState('ABCF');

  // Count how many plain letters map to each cipher letter
  const incomingByCipher = useMemo(() => {
    const groups: Record<string, string[]> = {};
    for (const c of MINI_CIPHER) {
      groups[c] = [];
    }
    for (const p of MINI_PLAIN) {
      const target = mapping[p];
      if (groups[target]) {
        groups[target].push(p);
      }
    }
    return groups;
  }, [mapping]);

  const collisions = useMemo(() => {
    return Object.entries(incomingByCipher).filter(([, sources]) => sources.length > 1);
  }, [incomingByCipher]);

  const isOneToOne = collisions.length === 0;

  // Python reverse dict simulation: later keys overwrite earlier ones
  const { reverseDict, overwrittenLogs } = useMemo(() => {
    const rev: Record<string, string> = {};
    const logs: { cipher: string; lost: string; kept: string }[] = [];
    for (const p of MINI_PLAIN) {
      const c = mapping[p];
      if (rev[c] && rev[c] !== p) {
        logs.push({ cipher: c, lost: rev[c], kept: p });
      }
      rev[c] = p;
    }
    return { reverseDict: rev, overwrittenLogs: logs };
  }, [mapping]);

  const sanitizedTest = testWord
    .toUpperCase()
    .split('')
    .filter((ch) => MINI_PLAIN.includes(ch as (typeof MINI_PLAIN)[number]))
    .join('');

  const encryptedTest = sanitizedTest
    .split('')
    .map((ch) => mapping[ch])
    .join('');

  const decryptedTest = encryptedTest
    .split('')
    .map((ch) => reverseDict[ch] ?? '?')
    .join('');

  const roundTripMatch = sanitizedTest.length > 0 && sanitizedTest === decryptedTest;

  const handleCipherClick = (cipherLetter: string) => {
    if (!selectedPlain) return;
    setMapping((prev) => ({ ...prev, [selectedPlain]: cipherLetter }));
    setSelectedPlain(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="text-xs font-semibold text-amber-700">
            第三站 · 為什麼字典必須「一對一」？
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            兩個字母加密後變成同一個符號，會發生什麼事？
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            在 Python 裡，字典的值 (Value) 是可以重複的，但鍵 (Key) 不能重複。如果{' '}
            <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 text-xs">
              'A'
            </code>{' '}
            和{' '}
            <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 text-xs">
              'B'
            </code>{' '}
            都加密成{' '}
            <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 text-xs">
              'X'
            </code>
            ，加密看似沒事，但反轉字典解密時就會「撞車覆蓋」！
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMapping(ONE_TO_ONE_MAP);
              setSelectedPlain(null);
            }}
            className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              isOneToOne
                ? 'bg-emerald-600 border-emerald-700 text-white'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            正常一對一配對
          </button>
          <button
            type="button"
            onClick={() => {
              setMapping(COLLISION_PAIR_MAP);
              setSelectedPlain(null);
            }}
            className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              !isOneToOne && collisions.length === 1 && collisions[0][1].length === 2
                ? 'bg-amber-600 border-amber-700 text-white'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            製造撞車：A 與 B 都變 X
          </button>
          <button
            type="button"
            onClick={() => {
              setMapping(TRIPLE_COLLISION_MAP);
              setSelectedPlain(null);
            }}
            className="px-3 py-2 rounded-lg text-xs font-semibold border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            多處撞車範例
          </button>
        </div>
      </div>

      {/* Main Two-Column Lab */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive Bipartite Mapping (6 cols) */}
        <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                互動配對圖（點左邊字母，再點右邊改變連線）
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {selectedPlain
                  ? `已選取明文 '${selectedPlain}'，請點右邊任一個密文字母來重新配對`
                  : '試著讓兩個明文字母連到同一個密文字母看看'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setMapping(ONE_TO_ONE_MAP);
                setSelectedPlain(null);
              }}
              className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>還原</span>
            </button>
          </div>

          {/* Mapping Interactive Canvas */}
          <div className="relative rounded-xl bg-slate-50 border border-slate-200 p-4">
            <div className="grid grid-cols-12 items-center">
              {/* Left Column: Plaintext */}
              <div className="col-span-3 space-y-3 z-10">
                <div className="text-center text-xs font-semibold text-slate-500">
                  明文 (Key)
                </div>
                {MINI_PLAIN.map((p) => {
                  const isSelected = selectedPlain === p;
                  const target = mapping[p];
                  const isColliding = incomingByCipher[target]?.length > 1;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setSelectedPlain(isSelected ? null : p)}
                      className={`w-full h-11 rounded-lg border font-mono text-base font-bold flex items-center justify-center transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-sky-600 border-sky-700 text-white ring-2 ring-sky-300'
                          : isColliding
                          ? 'bg-amber-50 border-amber-400 text-amber-900 hover:bg-amber-100'
                          : 'bg-white border-slate-300 text-slate-900 hover:border-sky-400'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>

              {/* Center SVG Arrows */}
              <div className="col-span-5 h-full flex items-center justify-center">
                <svg viewBox="0 0 200 340" className="w-full h-[310px] overflow-visible">
                  {MINI_PLAIN.map((p, pIdx) => {
                    const target = mapping[p];
                    const cIdx = MINI_CIPHER.indexOf(target as (typeof MINI_CIPHER)[number]);
                    const y1 = 44 + pIdx * 54;
                    const y2 = 44 + cIdx * 54;
                    const isColliding = incomingByCipher[target]?.length > 1;
                    const isSelected = selectedPlain === p;

                    return (
                      <path
                        key={p}
                        d={`M 4 ${y1} C 85 ${y1}, 115 ${y2}, 196 ${y2}`}
                        fill="none"
                        stroke={
                          isSelected
                            ? '#0284C7'
                            : isColliding
                            ? '#D97706'
                            : '#059669'
                        }
                        strokeWidth={isSelected || isColliding ? 2.6 : 1.8}
                        strokeDasharray={isColliding ? 'none' : 'none'}
                        opacity={selectedPlain && !isSelected ? 0.35 : 1}
                      />
                    );
                  })}
                </svg>
              </div>

              {/* Right Column: Ciphertext */}
              <div className="col-span-4 space-y-3 z-10">
                <div className="text-center text-xs font-semibold text-slate-500">
                  密文 (Value)
                </div>
                {MINI_CIPHER.map((c) => {
                  const count = incomingByCipher[c]?.length ?? 0;
                  const isCollisionTarget = count > 1;
                  const isOrphan = count === 0;
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => handleCipherClick(c)}
                      disabled={!selectedPlain}
                      className={`w-full h-11 rounded-lg border px-2.5 flex items-center justify-between font-mono transition-all ${
                        selectedPlain
                          ? 'cursor-pointer hover:border-sky-500 hover:bg-sky-50'
                          : 'cursor-default'
                      } ${
                        isCollisionTarget
                          ? 'bg-red-50 border-red-400 text-red-900'
                          : isOrphan
                          ? 'bg-slate-100 border-dashed border-slate-300 text-slate-400'
                          : 'bg-white border-emerald-300 text-emerald-900'
                      }`}
                    >
                      <span className="text-base font-bold">{c}</span>
                      <span className="text-[11px] font-sans font-semibold">
                        {isCollisionTarget
                          ? `撞車 (${count}個)`
                          : isOrphan
                          ? '沒人用'
                          : '1 對 1'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Status Diagnosis */}
          {isOneToOne ? (
            <div className="flex items-start gap-2.5 rounded-lg bg-emerald-50 border border-emerald-200 p-3.5 text-sm text-emerald-950">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">目前是完美的「一對一」字典！</div>
                <p className="text-xs text-emerald-800 mt-0.5">
                  每個密文字母都只對應到唯一一個明文字母，反轉字典時不會有任何資料被蓋掉。
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-2.5 rounded-lg bg-red-50 border border-red-200 p-3.5 text-sm text-red-950">
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">發生「多對一」撞車！解密將會失敗</div>
                <p className="text-xs text-red-800 mt-0.5">
                  {collisions
                    .map(([cipher, plains]) => `${plains.join(' 和 ')} 都加密成 ${cipher}`)
                    .join('；')}
                  。解密時看到密文，電腦無法知道原本是哪一個！
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right: Python Dict Overwrite & Live Test (6 cols) */}
        <div className="lg:col-span-6 space-y-5">
          {/* Python Dict Comparison */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">
              Python 字典實際發生了什麼事？
            </h2>

            <div className="space-y-3">
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5">
                <div className="text-xs font-semibold text-slate-600 mb-1.5">
                  1. 建立加密字典（Value 可以重複，Python 不會報錯）
                </div>
                <code className="block font-mono text-xs text-slate-800 break-all leading-relaxed">
                  加密字典 = {'{'}
                  {MINI_PLAIN.map((p, idx) => (
                    <span
                      key={p}
                      className={
                        incomingByCipher[mapping[p]]?.length > 1
                          ? 'text-amber-700 font-bold'
                          : ''
                      }
                    >
                      '{p}': '{mapping[p]}'{idx < MINI_PLAIN.length - 1 ? ', ' : ''}
                    </span>
                  ))}
                  {'}'}
                </code>
              </div>

              <div
                className={`rounded-lg border p-3.5 ${
                  overwrittenLogs.length > 0
                    ? 'bg-red-50/70 border-red-200'
                    : 'bg-emerald-50/60 border-emerald-200'
                }`}
              >
                <div className="text-xs font-semibold text-slate-700 mb-1.5">
                  2. 反轉成解密字典（Key 不能重複，後面的會蓋掉前面的！）
                </div>
                <code className="block font-mono text-xs text-slate-900 break-all leading-relaxed">
                  解密字典 = {'{'}
                  {Object.entries(reverseDict).map(([c, p], idx, arr) => (
                    <span key={c}>
                      '{c}': '{p}'{idx < arr.length - 1 ? ', ' : ''}
                    </span>
                  ))}
                  {'}'}
                </code>
                {overwrittenLogs.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-red-200 space-y-1 text-xs text-red-800">
                    {overwrittenLogs.map((log, i) => (
                      <div key={i}>
                        • 覆蓋發生：鍵 <span className="font-mono font-bold">'{log.cipher}'</span>{' '}
                        原本對應 <span className="font-mono font-bold">'{log.lost}'</span>，被後來的{' '}
                        <span className="font-mono font-bold">'{log.kept}'</span> 蓋掉了！
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Live Encryption -> Decryption Round-trip Test */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-slate-900">
                實測：先加密、再解密，還原得回來嗎？
              </h2>
              <div className="flex items-center gap-1.5">
                {['ABCF', 'FACE', 'BAD'].map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setTestWord(w)}
                    className={`px-2.5 py-1 rounded-md font-mono text-xs font-medium cursor-pointer ${
                      sanitizedTest === w
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="roundtrip-input" className="block text-xs text-slate-500 mb-1">
                輸入測試單字（限使用 A ~ F）
              </label>
              <input
                id="roundtrip-input"
                type="text"
                maxLength={10}
                value={testWord}
                onChange={(e) => setTestWord(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-base uppercase text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <div className="text-[11px] text-slate-500">原本明文</div>
                <div className="font-mono text-lg font-bold text-slate-900 mt-1">
                  {sanitizedTest || '-'}
                </div>
              </div>
              <div className="rounded-lg border border-sky-200 bg-sky-50 p-3">
                <div className="text-[11px] text-sky-700">加密後密文</div>
                <div className="font-mono text-lg font-bold text-sky-900 mt-1">
                  {encryptedTest || '-'}
                </div>
              </div>
              <div
                className={`rounded-lg border p-3 ${
                  roundTripMatch
                    ? 'border-emerald-200 bg-emerald-50'
                    : 'border-red-300 bg-red-50'
                }`}
              >
                <div
                  className={`text-[11px] ${
                    roundTripMatch ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  解密後結果
                </div>
                <div
                  className={`font-mono text-lg font-bold mt-1 ${
                    roundTripMatch ? 'text-emerald-900' : 'text-red-900'
                  }`}
                >
                  {decryptedTest || '-'}
                </div>
              </div>
            </div>

            <div
              className={`rounded-lg px-3.5 py-2.5 text-xs font-medium flex items-center gap-2 ${
                roundTripMatch
                  ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                  : 'bg-red-50 text-red-900 border border-red-200'
              }`}
            >
              {roundTripMatch ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>完美還原！{sanitizedTest} → {encryptedTest} → {decryptedTest}</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>
                    還原錯誤！原本是 <strong>{sanitizedTest}</strong>，解密卻變成{' '}
                    <strong>{decryptedTest}</strong>（資料永久遺失了）！
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-sm font-semibold text-slate-900">
                如果換成「摩斯密碼」呢？
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                凱薩加密是一個字母換一個字母；摩斯密碼一個字母會變成好幾個點和劃，原本「一個字換一個字」的做法還行得通嗎？
              </p>
            </div>
            <button
              type="button"
              onClick={onNextStage}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>下一站：摩斯密碼</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
