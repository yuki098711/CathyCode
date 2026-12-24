import React from 'react';
import { StepPhase } from '../data/cipherData';

interface VariableWatchPanelProps {
  mode: 'encrypt' | 'decrypt' | 'morse' | 'morse-naive';
  inputValue: string;
  phase: StepPhase;
  currentToken: string | null;
  foundInDict: boolean | null;
  lookupValue: string | null;
  resultSoFar: string;
  accent?: 'sky' | 'emerald';
}

export const VariableWatchPanel: React.FC<VariableWatchPanelProps> = ({
  mode,
  inputValue,
  phase,
  currentToken,
  foundInDict,
  lookupValue,
  resultSoFar,
  accent = 'sky',
}) => {
  const inputVar =
    mode === 'decrypt'
      ? '密文'
      : mode === 'morse' || mode === 'morse-naive'
      ? '摩斯密文'
      : '明文';
  const loopVar = mode === 'morse' ? '密碼' : '字元';
  const dictVar =
    mode === 'decrypt'
      ? '解密字典'
      : mode === 'morse' || mode === 'morse-naive'
      ? '摩斯解密字典'
      : '加密字典';

  const phaseLabel: Record<StepPhase, string> = {
    input: '1. 讀取輸入資料',
    init: '2. 初始化空的 結果',
    loop_check: `3. 迴圈抓取下一個 ${loopVar}`,
    check_dict: `4. 檢查 ${loopVar} 是否在 ${dictVar}`,
    lookup: `5. 查 ${dictVar} 並接到 結果 後面`,
    keep: '5. 不在字典裡，保留原樣接到 結果 後面',
    output: '6. 迴圈結束，輸出最終 結果',
  };

  const accentBadge =
    accent === 'emerald'
      ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
      : 'text-sky-800 bg-sky-50 border-sky-200';

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-slate-900">
          變數即時觀察盒（看電腦記憶體的變化）
        </h2>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-md border ${accentBadge}`}>
          {phaseLabel[phase]}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="text-xs text-slate-500">{inputVar}</div>
          <div className="font-mono text-sm font-bold text-slate-900 mt-1 truncate">
            "{inputValue}"
          </div>
        </div>

        <div
          className={`rounded-lg border p-3 transition-colors ${
            currentToken !== null
              ? accent === 'emerald'
                ? 'border-emerald-300 bg-emerald-50/70'
                : 'border-sky-300 bg-sky-50/70'
              : 'border-slate-200 bg-slate-50'
          }`}
        >
          <div className="text-xs text-slate-500">目前 {loopVar}</div>
          <div className="font-mono text-sm font-bold text-slate-900 mt-1">
            {currentToken === null
              ? '（尚未取出）'
              : currentToken === ' '
              ? "' ' (空白)"
              : `'${currentToken}'`}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="text-xs text-slate-500">
            {loopVar} in {dictVar} ？
          </div>
          <div className="font-mono text-sm font-bold mt-1">
            {foundInDict === null ? (
              <span className="text-slate-400">尚未判斷</span>
            ) : foundInDict ? (
              <span className="text-emerald-700">
                True → '{lookupValue}'
              </span>
            ) : (
              <span className="text-amber-700">
                False → 保留 '{currentToken === ' ' ? '空白' : currentToken}'
              </span>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="text-xs text-slate-500">累積 結果</div>
          <div className="font-mono text-sm font-bold text-slate-900 mt-1 truncate">
            "{resultSoFar}"
          </div>
        </div>
      </div>
    </div>
  );
};
