import React, { useState } from 'react';
import { findComponentById } from '../utils/questionGenerator';

interface StudyViewProps {
  componentId: string;
  onClose: () => void;
}

export const StudyView: React.FC<StudyViewProps> = ({ componentId, onClose }) => {
  const match = findComponentById(componentId);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [knownCount, setKnownCount] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  if (!match) return null;

  const { subject, component } = match;

  // Prepare cards based on component content type
  interface CardItem {
    front: string;
    back: string;
    sub?: string;
  }

  const cards: CardItem[] = [];

  if (component.vocab && component.vocab.length > 0) {
    component.vocab.forEach(v => {
      cards.push({
        front: v.arabic,
        back: v.malay || 'Maksud tidak dinyatakan',
        sub: v.transliteration ? `(${v.transliteration})` : undefined
      });
    });
  } else if (component.surahText && component.surahText.length > 0) {
    component.surahText.forEach((v, idx) => {
      // If it's Bismillah and not the first verse, we skip or show it
      cards.push({
        front: v,
        back: `Ayat ${idx + 1} - Surah ${component.title.replace('Membaca dan Menghafaz', '')}`,
        sub: 'Sebut dengan tajwid yang betul'
      });
    });
  } else {
    // General flashcards
    component.flashcards.forEach((fc, idx) => {
      cards.push({
        front: `Penerangan #${idx + 1} bagi:\n${component.title}`,
        back: fc
      });
    });
  }

  const handleNext = (known: boolean) => {
    if (known) {
      setKnownCount(prev => prev + 1);
    }
    
    setIsFlipped(false);
    
    // Delay next card slightly to let flip animation reset
    setTimeout(() => {
      if (currentIndex < cards.length - 1) {
        setCurrentIndex(prev => prev + 1);
      } else {
        setIsCompleted(true);
      }
    }, 150);
  };

  const activeCard = cards[currentIndex];

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      {/* Top Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{subject.name}</span>
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-200 truncate max-w-[250px]">{component.title}</h2>
        </div>
        <button 
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg font-bold"
        >
          ✖️
        </button>
      </div>

      {!isCompleted ? (
        <div>
          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold mb-1">
              <span>Kemajuan Kad Imbasan</span>
              <span>{currentIndex + 1} / {cards.length}</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div 
                className="h-full bg-teal-500 rounded-full transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Flashcard containing 3D Flip animation */}
          <div 
            onClick={() => setIsFlipped(prev => !prev)}
            className="w-full aspect-[4/3] min-h-[250px] cursor-pointer perspective-1000 group mb-8"
          >
            <div className={`relative w-full h-full duration-500 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
              
              {/* Front Side */}
              <div className="absolute inset-0 w-full h-full rounded-3xl shadow-lg border border-slate-200/60 dark:border-slate-800/80 bg-white dark:bg-slate-900 flex flex-col justify-between p-6 backface-hidden">
                <div className="text-right text-xs font-bold text-teal-500">Soalan / Kad 💡</div>
                <div className="flex-1 flex flex-col justify-center items-center text-center p-4">
                  <p className={`font-display text-slate-800 dark:text-slate-100 font-bold leading-normal select-none whitespace-pre-line ${
                    component.vocab.length > 0 || component.surahText.length > 0
                      ? 'text-3xl font-normal font-sans text-teal-600 dark:text-teal-400' 
                      : 'text-lg'
                  }`}>
                    {activeCard.front}
                  </p>
                  {activeCard.sub && (
                    <span className="text-xs text-slate-400 dark:text-slate-500 mt-2 block">{activeCard.sub}</span>
                  )}
                </div>
                <div className="text-center text-xs text-slate-400 dark:text-slate-500 font-semibold select-none">
                  👆 Klik untuk lihat jawapan
                </div>
              </div>

              {/* Back Side */}
              <div className="absolute inset-0 w-full h-full rounded-3xl shadow-lg border border-slate-200/60 dark:border-teal-900/30 bg-teal-50/50 dark:bg-slate-950 flex flex-col justify-between p-6 backface-hidden rotate-y-180">
                <div className="text-right text-xs font-bold text-teal-600 dark:text-teal-400">Jawapan / Penerangan 🌟</div>
                <div className="flex-1 flex flex-col justify-center items-center text-center p-4">
                  <p className="text-base font-semibold text-slate-800 dark:text-slate-200 leading-relaxed select-none">
                    {activeCard.back}
                  </p>
                </div>
                <div className="text-center text-xs text-slate-400 dark:text-slate-500 font-semibold select-none">
                  👆 Klik untuk pusing semula
                </div>
              </div>

            </div>
          </div>

          {/* Self-Assessment Buttons (Only active when card is flipped or user can choose anytime) */}
          <div className="flex gap-4">
            <button
              onClick={() => handleNext(false)}
              className="flex-1 py-3.5 border-2 border-red-200 hover:border-red-400 dark:border-red-950 text-red-600 dark:text-red-400 bg-white hover:bg-red-50 dark:bg-slate-900 dark:hover:bg-red-950/20 font-bold rounded-2xl transition-all shadow-sm flex items-center justify-center gap-2"
            >
              ❌ Tidak Tahu
            </button>
            <button
              onClick={() => handleNext(true)}
              className="flex-1 py-3.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-2xl shadow-md transition-all flex items-center justify-center gap-2"
            >
              ✅ Tahu!
            </button>
          </div>
        </div>
      ) : (
        /* Completion Screen */
        <div className="glass-panel p-8 rounded-3xl shadow-lg text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold font-display text-slate-800 dark:text-slate-100 mb-2">
            Tahniah, Selesai Belajar!
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 leading-relaxed">
            Anda telah melengkapkan ulangkaji bagi kad imbasan subjek ini.
          </p>
          
          <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800/80 p-4 rounded-xl mb-6">
            <div className="text-xs text-slate-400 font-semibold">KAD YANG DIFAHAMI</div>
            <div className="text-3xl font-extrabold text-teal-600 dark:text-teal-400 mt-1">
              {knownCount} / {cards.length}
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-2xl shadow-md transition-all transform hover:scale-[1.02]"
          >
            Selesai & Kembali
          </button>
        </div>
      )}
    </div>
  );
};
