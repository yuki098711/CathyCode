import React from 'react';
import { ALPHABET } from '../data/cipherData';

interface DictionaryInspectorProps {
  dict: Record<string, string>;
  activeKey: string | null;
  activeValue: string | null;
  mode: 'encrypt' | 'decrypt';
}

export const DictionaryInspector: React.FC<DictionaryInspectorProps> = ({
  dict,
  activeKey,
  activeValue,
  mode,
}) => {
  const isDecrypt = mode === 'decrypt';
  const keys = Object.keys(dict);
  const displayKeys = keys.length === 26 && !isDecrypt ? ALPHABET : keys;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>
          {isDecrypt ? '解密字典' : '加密字典'}（共 {keys.length} 組對應）
        </span>
        {activeKey && activeValue ? (
          <span
            className={`font-mono font-semibold ${
              isDecrypt ? 'text-emerald-700' : 'text-sky-700'
            }`}
          >
            正在查詢: '{activeKey}' → '{activeValue}'
          </span>
        ) : (
          <span>鍵 (Key) → 值 (Value)</span>
        )}
      </div>

      <div className="grid grid-cols-6 sm:grid-cols-9 md:grid-cols-13 gap-1.5">
        {displayKeys.map((k) => {
          const v = dict[k];
          const isMatch = activeKey === k;
          return (
            <div
              key={k}
              className={`flex flex-col items-center justify-center rounded-lg border py-1.5 px-1 transition-all duration-150 ${
                isMatch
                  ? isDecrypt
                    ? 'bg-emerald-600 border-emerald-700 text-white scale-105 shadow-sm'
                    : 'bg-sky-600 border-sky-700 text-white scale-105 shadow-sm'
                  : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              <span className="font-mono text-xs font-bold leading-tight">{k}</span>
              <span
                className={`text-[10px] leading-none my-0.5 ${
                  isMatch ? 'text-white/80' : 'text-slate-400'
                }`}
              >
                ↓
              </span>
              <span className="font-mono text-xs font-semibold leading-tight">{v}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
