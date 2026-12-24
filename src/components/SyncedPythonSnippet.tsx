import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { ALPHABET } from '../data/cipherData';

interface SyncedPythonSnippetProps {
  activeLine: number;
  mode: 'encrypt' | 'decrypt' | 'morse' | 'morse-naive';
  dict: Record<string, string>;
  accent?: 'sky' | 'emerald';
}

function formatDictLiteral(dict: Record<string, string>, orderedKeys?: string[]): string {
  const keys = orderedKeys ? orderedKeys.filter((k) => k in dict) : Object.keys(dict);
  const pairs = keys.map((k) => `'${k}': '${dict[k]}'`);
  return `{${pairs.join(', ')}}`;
}

export const SyncedPythonSnippet: React.FC<SyncedPythonSnippetProps> = ({
  activeLine,
  mode,
  dict,
  accent = 'sky',
}) => {
  const [showCode, setShowCode] = useState(true);

  const dictName =
    mode === 'decrypt'
      ? '解密字典'
      : mode === 'morse' || mode === 'morse-naive'
      ? '摩斯解密字典'
      : '加密字典';

  const inputVar =
    mode === 'decrypt'
      ? '密文'
      : mode === 'morse-naive'
      ? '摩斯密文'
      : '明文';

  const dictDeclarationText =
    mode === 'morse' || mode === 'morse-naive'
      ? `摩斯解密字典 = ${formatDictLiteral(dict)}`
      : `加密字典 = ${formatDictLiteral(dict, ALPHABET)}`;

  const lines =
    mode === 'morse'
      ? [
          { line: 1, text: dictDeclarationText, wrap: true },
          { line: 2, text: '密碼串列 = 摩斯密文.split(" ")' },
          { line: 3, text: '結果 = ""' },
          { line: 4, text: 'for 密碼 in 密碼串列:' },
          { line: 5, text: `    if 密碼 in ${dictName}:` },
          { line: 6, text: `        結果 = 結果 + ${dictName}[密碼]` },
          { line: 7, text: '    else:' },
          { line: 8, text: '        結果 = 結果 + (" " if 密碼 == "/" else "?")' },
          { line: 9, text: 'print(結果)' },
        ]
      : mode === 'morse-naive'
      ? [
          { line: 1, text: dictDeclarationText, wrap: true },
          { line: 2, text: '摩斯密文 = input("請輸入摩斯密碼：")' },
          { line: 3, text: '結果 = ""' },
          { line: 4, text: 'for 字元 in 摩斯密文:' },
          { line: 5, text: `    if 字元 in ${dictName}:` },
          { line: 6, text: `        結果 = 結果 + ${dictName}[字元]` },
          { line: 7, text: '    else:' },
          { line: 8, text: '        結果 = 結果 + 字元' },
          { line: 9, text: 'print(結果)' },
        ]
      : [
          { line: 1, text: dictDeclarationText, wrap: true },
          ...(mode === 'decrypt'
            ? [
                {
                  line: 1.5,
                  text: '解密字典 = {值: 鍵 for 鍵, 值 in 加密字典.items()}',
                },
              ]
            : []),
          { line: 2, text: `${inputVar} = input("請輸入文字：").upper()` },
          { line: 3, text: '結果 = ""' },
          { line: 4, text: `for 字元 in ${inputVar}:` },
          { line: 5, text: `    if 字元 in ${dictName}:` },
          { line: 6, text: `        結果 = 結果 + ${dictName}[字元]` },
          { line: 7, text: '    else:' },
          { line: 8, text: '        結果 = 結果 + 字元' },
          { line: 9, text: 'print(結果)' },
        ];

  const highlightCls =
    accent === 'emerald'
      ? 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-300'
      : 'bg-sky-50 text-sky-900 ring-1 ring-sky-300';

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            單步執行的 Python 程式碼（中文變數）
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {showCode
              ? '畫完流程圖後，用「慢速」或「下一步」對照每行執行的效果'
              : '已隱藏程式碼，可先純粹觀察左邊的執行結果'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCode((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {showCode ? (
            <>
              <EyeOff className="w-3.5 h-3.5" />
              <span>先隱藏程式</span>
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5" />
              <span>顯示程式碼</span>
            </>
          )}
        </button>
      </div>

      {showCode && (
        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-0.5 font-mono text-xs sm:text-[13px]">
          {lines.map((item, idx) => {
            const isActive =
              item.line === activeLine ||
              (activeLine === 2 && (item.line === 1 || item.line === 1.5));
            const displayLineNum = idx + 1;
            return (
              <div
                key={item.line}
                className={`flex items-start gap-2.5 rounded-md px-2.5 py-1.5 transition-colors duration-150 ${
                  isActive ? `${highlightCls} font-semibold` : 'text-slate-600'
                }`}
              >
                <span className="w-4 text-right text-[11px] text-slate-400 select-none shrink-0 pt-0.5">
                  {displayLineNum}
                </span>
                <span
                  className={
                    item.wrap
                      ? 'whitespace-pre-wrap break-words leading-relaxed text-[11px]'
                      : 'whitespace-pre overflow-x-auto'
                  }
                >
                  {item.text}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
