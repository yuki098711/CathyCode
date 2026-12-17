import React, { useEffect, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { COLAB_SNIPPETS } from '../data/cipherData';

interface ColabCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'encrypt' | 'decrypt' | 'morse';
}

export const ColabCodeModal: React.FC<ColabCodeModalProps> = ({
  isOpen,
  onClose,
  defaultTab = 'encrypt',
}) => {
  const [tab, setTab] = useState<'encrypt' | 'decrypt' | 'morse'>(defaultTab);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTab(defaultTab);
    }
  }, [isOpen, defaultTab]);

  if (!isOpen) return null;

  const current = COLAB_SNIPPETS[tab];

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="colab-modal-title"
    >
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 sticky top-0 bg-white z-10">
          <div>
            <h2 id="colab-modal-title" className="text-lg font-bold text-slate-900">
              Google Colab Python 程式碼（中文變數版）
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              畫完自己的流程圖並體驗完執行效果後，可複製到 Google Colab 實際執行看看
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            aria-label="關閉視窗"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Tab Switcher */}
          <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg w-fit">
            {[
              { id: 'encrypt' as const, label: '1. 凱薩加密' },
              { id: 'decrypt' as const, label: '2. 凱薩解密' },
              { id: 'morse' as const, label: '3. 摩斯密碼' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  tab === item.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">{current.title}</h3>
            <p className="text-xs text-slate-600">{current.subtitle}</p>
          </div>

          {/* Python Colab Code */}
          <div className="rounded-xl border border-slate-200 bg-slate-900 text-slate-100 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-300">
                Google Colab 可執行 Python 程式碼
              </span>
              <button
                type="button"
                onClick={() => handleCopy(current.code)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>已複製程式碼</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>複製 Colab 程式碼</span>
                  </>
                )}
              </button>
            </div>
            <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-slate-100">
              <code>{current.code}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
