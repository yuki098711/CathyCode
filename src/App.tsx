import { useState } from 'react';
import { Code2 } from 'lucide-react';
import { ColabCodeModal } from './components/ColabCodeModal';
import { StageDecrypt } from './components/StageDecrypt';
import { StageEncrypt } from './components/StageEncrypt';
import { StageMorse } from './components/StageMorse';
import { StageOneToOne } from './components/StageOneToOne';
import { StageId } from './data/cipherData';

const STAGES: { id: StageId; label: string }[] = [
  { id: 'encrypt', label: '1. 體驗加密' },
  { id: 'decrypt', label: '2. 體驗解密' },
  { id: 'one-to-one', label: '3. 一對一陷阱' },
  { id: 'morse', label: '4. 摩斯密碼' },
];

export default function App() {
  const [activeStage, setActiveStage] = useState<StageId>('encrypt');
  const [decryptSeedText, setDecryptSeedText] = useState('KHOOR');
  const [decryptSeedShift, setDecryptSeedShift] = useState(3);
  const [isColabOpen, setIsColabOpen] = useState(false);

  const handleSendToDecrypt = (cipherText: string, shift: number) => {
    setDecryptSeedText(cipherText);
    setDecryptSeedShift(shift);
    setActiveStage('decrypt');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwitchStage = (stage: StageId) => {
    setActiveStage(stage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const modalDefaultTab: 'encrypt' | 'decrypt' | 'morse' =
    activeStage === 'decrypt'
      ? 'decrypt'
      : activeStage === 'morse'
      ? 'morse'
      : 'encrypt';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Three-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleSwitchStage('encrypt')}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            凱薩密碼與字典實驗室
          </button>

          {/* Zone 2: 4 Clean Single-Line Navigation Links */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium"
            aria-label="學習關卡導覽"
          >
            {STAGES.map((stage) => {
              const isActive = activeStage === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => handleSwitchStage(stage.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    isActive
                      ? 'border-sky-600 text-slate-900 font-semibold'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {stage.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsColabOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Code2 className="w-4 h-4" />
              <span>Colab 程式碼</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Mobile Stage Selector */}
        <div className="md:hidden mb-6 overflow-x-auto pb-1">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            {STAGES.map((stage) => {
              const isActive = activeStage === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => handleSwitchStage(stage.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {stage.label}
                </button>
              );
            })}
          </div>
        </div>

        {activeStage === 'encrypt' && (
          <StageEncrypt
            onNextStage={() => handleSwitchStage('decrypt')}
            onSendToDecrypt={handleSendToDecrypt}
          />
        )}
        {activeStage === 'decrypt' && (
          <StageDecrypt
            initialCipherText={decryptSeedText}
            initialShift={decryptSeedShift}
            onNextStage={() => handleSwitchStage('one-to-one')}
          />
        )}
        {activeStage === 'one-to-one' && (
          <StageOneToOne onNextStage={() => handleSwitchStage('morse')} />
        )}
        {activeStage === 'morse' && <StageMorse />}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>國中資訊科技 · Python 字典互動實驗室</span>
          <button
            type="button"
            onClick={() => setIsColabOpen(true)}
            className="text-slate-700 hover:text-sky-700 font-medium cursor-pointer"
          >
            查看完整 Google Colab 範例程式
          </button>
        </div>
      </footer>

      <ColabCodeModal
        isOpen={isColabOpen}
        onClose={() => setIsColabOpen(false)}
        defaultTab={modalDefaultTab}
      />
    </div>
  );
}
