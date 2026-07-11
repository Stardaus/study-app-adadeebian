import React, { useState } from 'react';
import { findComponentById } from '../utils/questionGenerator';
import { useAppState } from '../context/AppContext';

interface StudyViewProps {
  componentId: string;
  onClose: () => void;
}

export const StudyView: React.FC<StudyViewProps> = ({ componentId, onClose }) => {
  const { addPracticeLog } = useAppState();
  const match = findComponentById(componentId);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [knownCount, setKnownCount] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [cardKey, setCardKey] = useState(0); // for re-mount animation

  if (!match) return null;
  const { subject, component } = match;

  interface CardItem { front: string; back: string; sub?: string; }
  const cards: CardItem[] = [];

  if (component.vocab && component.vocab.length > 0) {
    component.vocab.forEach(v => {
      cards.push({
        front: v.arabic,
        back: v.malay || 'Maksud tidak dinyatakan',
        sub: v.transliteration ? `(${v.transliteration})` : undefined,
      });
    });
  } else if (component.surahText && component.surahText.length > 0) {
    component.surahText.forEach((v, idx) => {
      cards.push({
        front: v,
        back: `Ayat ${idx + 1} — ${component.title.replace('Membaca dan Menghafaz', '').trim()}`,
        sub: 'Sebut dengan tajwid yang betul',
      });
    });
  } else {
    component.flashcards.forEach((fc, idx) => {
      cards.push({
        front: `Penerangan #${idx + 1} bagi:\n${component.title}`,
        back: fc,
      });
    });
  }

  const handleNext = (known: boolean) => {
    if (known) setKnownCount(prev => prev + 1);
    setIsFlipped(false);
    setTimeout(() => {
      if (currentIndex < cards.length - 1) {
        setCurrentIndex(prev => prev + 1);
        setCardKey(prev => prev + 1);
      } else {
        // Save progress: knownCount+1 because we haven't incremented yet at this point
        const finalKnown = known ? knownCount + 1 : knownCount;
        addPracticeLog(subject.id, component.id, finalKnown, cards.length);
        setIsCompleted(true);
      }
    }, 200);
  };

  const handleFlip = () => setIsFlipped(prev => !prev);

  const activeCard = cards[currentIndex];
  const progress = ((currentIndex + (isFlipped ? 0.5 : 0)) / cards.length) * 100;
  const isArabic = component.vocab.length > 0 || component.surahText.length > 0;

  return (
    <div className="max-w-md mx-auto px-4 py-6 animate-fade-slide-in">
      {/* Top Header */}
      <div className="flex justify-between items-start mb-5">
        <div className="min-w-0 flex-1 mr-3">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{subject.name} · Kad Imbasan</span>
          <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200 leading-snug break-words">{component.title}</h2>
        </div>
        <button 
          onClick={onClose}
          className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-700 dark:hover:text-slate-200 transition-all text-sm font-bold active:scale-90 shrink-0"
          aria-label="Tutup"
        >
          ✕
        </button>
      </div>

      {!isCompleted ? (
        <>
          {/* Progress */}
          <div className="mb-5">
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold mb-1.5">
              <span>Kad Imbasan</span>
              <span className="font-bold text-teal-600 dark:text-teal-400">{currentIndex + 1} / {cards.length}</span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-teal-400 to-teal-600 rounded-full transition-all duration-500 progress-bar-fill"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Flashcard */}
          <div 
            key={cardKey}
            onClick={handleFlip}
            className="w-full aspect-[4/3] min-h-[240px] cursor-pointer perspective-1000 mb-6 animate-card-appear"
            role="button"
            aria-label={isFlipped ? "Klik untuk kembali ke soalan" : "Klik untuk lihat jawapan"}
          >
            <div className={`relative w-full h-full duration-500 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
              
              {/* Front */}
              <div className="absolute inset-0 w-full h-full rounded-3xl shadow-lg border border-slate-200/60 dark:border-slate-700/40 bg-white dark:bg-slate-900 flex flex-col justify-between p-6 backface-hidden">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-teal-500">Soalan</span>
                  <div className="flex gap-1">
                    {cards.map((_, i) => (
                      <div key={i} className={`w-1.5 h-1.5 rounded-full transition-colors ${i === currentIndex ? 'bg-teal-500' : i < currentIndex ? 'bg-teal-200' : 'bg-slate-200 dark:bg-slate-700'}`} />
                    ))}
                  </div>
                </div>
                <div className="flex-1 flex flex-col justify-center items-center text-center px-2">
                  <p className={`font-bold leading-normal select-none whitespace-pre-line ${
                    isArabic 
                      ? 'text-4xl text-teal-600 dark:text-teal-400 font-normal' 
                      : 'text-lg text-slate-800 dark:text-slate-100 font-display'
                  }`}>
                    {activeCard.front}
                  </p>
                  {activeCard.sub && (
                    <span className="text-xs text-slate-400 dark:text-slate-500 mt-2 italic">{activeCard.sub}</span>
                  )}
                </div>
                <div className="flex items-center justify-center gap-1.5 text-xs text-slate-300 dark:text-slate-600 font-medium select-none">
                  <span className="animate-soft-pulse inline-block">👆</span>
                  <span>Sentuh untuk balikkan</span>
                </div>
              </div>

              {/* Back */}
              <div className="absolute inset-0 w-full h-full rounded-3xl shadow-lg border border-teal-200/50 dark:border-teal-800/30 flex flex-col justify-between p-6 backface-hidden rotate-y-180"
                style={{ background: 'linear-gradient(135deg, #f0fdfa 0%, #e0f2fe 100%)' }}
              >
                <div className="dark:hidden" />
                <div className="hidden dark:block absolute inset-0 rounded-3xl" style={{ background: 'linear-gradient(135deg, #042f2e 0%, #0c1a2e 100%)' }} />
                <div className="relative">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">Jawapan ✨</span>
                </div>
                <div className="relative flex-1 flex flex-col justify-center items-center text-center px-2">
                  <p className="text-base font-semibold text-slate-800 dark:text-slate-100 leading-relaxed select-none">
                    {activeCard.back}
                  </p>
                </div>
                <div className="relative text-center text-xs text-teal-600/60 dark:text-teal-400/60 font-medium select-none">
                  👆 Sentuh untuk kembali
                </div>
              </div>

            </div>
          </div>

          {/* Self-Assessment — shown only after flip */}
          <div className={`flex gap-3 transition-all duration-300 ${isFlipped ? 'opacity-100 translate-y-0' : 'opacity-30 pointer-events-none translate-y-2'}`}>
            <button
              onClick={() => handleNext(false)}
              className="btn-danger flex items-center justify-center gap-2 text-sm"
              disabled={!isFlipped}
            >
              <span>❌</span> Tidak Tahu
            </button>
            <button
              onClick={() => handleNext(true)}
              className="btn-success flex items-center justify-center gap-2 text-sm"
              disabled={!isFlipped}
            >
              <span>✅</span> Tahu!
            </button>
          </div>
          {!isFlipped && (
            <p className="text-center text-[10px] text-slate-300 dark:text-slate-600 mt-2 font-medium">Balikkan kad dahulu sebelum menilai</p>
          )}
        </>
      ) : (
        /* Completion Screen */
        <div className="glass-panel p-8 rounded-3xl shadow-xl text-center animate-scale-in">
          <div className="text-6xl mb-4 animate-bounce-in">🎉</div>
          <h2 className="text-2xl font-bold font-display text-slate-800 dark:text-slate-100 mb-2">
            Tahniah!
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 leading-relaxed">
            Kamu telah melengkapkan semua kad imbasan untuk bahagian ini.
          </p>
          
          {/* Score ring */}
          <div className="relative w-28 h-28 mx-auto mb-6">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="8" className="text-slate-100 dark:text-slate-800" />
              <circle
                cx="50" cy="50" r="40" fill="none"
                stroke="url(#scoreGrad)" strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${(knownCount / cards.length) * 251.3} 251.3`}
                className="transition-all duration-1000"
              />
              <defs>
                <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0d9488" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-2xl font-extrabold text-teal-600 dark:text-teal-400">{knownCount}</div>
              <div className="text-[10px] text-slate-400 font-semibold">/ {cards.length} tahu</div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="btn-primary"
          >
            Selesai & Kembali 🏠
          </button>
        </div>
      )}
    </div>
  );
};
