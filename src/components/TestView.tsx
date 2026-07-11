import React, { useState, useEffect } from 'react';
import { useAppState } from '../context/AppContext';
import { 
  generateExamForSubject, 
  shuffleArray, 
  findComponentById 
} from '../utils/questionGenerator';
import type { Question } from '../utils/questionGenerator';

interface TestViewProps {
  subjectId: string;
  onClose: () => void;
}

export const TestView: React.FC<TestViewProps> = ({ subjectId, onClose }) => {
  const { addTestLog } = useAppState();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [correctCount, setCorrectCount] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matches, setMatches] = useState<Record<string, string>>({});
  const [shuffledLeft, setShuffledLeft] = useState<string[]>([]);
  const [shuffledRight, setShuffledRight] = useState<string[]>([]);
  const [orderedItems, setOrderedItems] = useState<string[]>([]);
  const [availableItems, setAvailableItems] = useState<string[]>([]);

  useEffect(() => {
    const exam = generateExamForSubject(subjectId);
    setQuestions(exam);
  }, [subjectId]);

  const activeQuestion: Question | undefined = questions[currentIndex];
  const compInfo = activeQuestion ? findComponentById(
    activeQuestion.id.split('-mc-')[0].split('-match-')[0].split('-order-')[0].split('-gen-')[0]
  ) : null;

  useEffect(() => {
    if (!activeQuestion) return;
    setSelectedLeft(null);
    setMatches({});
    if (activeQuestion.type === 'matching' && activeQuestion.matchingPairs) {
      setShuffledLeft(shuffleArray(activeQuestion.matchingPairs.map(p => p.left)));
      setShuffledRight(shuffleArray(activeQuestion.matchingPairs.map(p => p.right)));
    }
    if (activeQuestion.type === 'ordering' && activeQuestion.orderItems) {
      setAvailableItems(shuffleArray(activeQuestion.orderItems));
      setOrderedItems([]);
    }
  }, [currentIndex, activeQuestion]);

  if (questions.length === 0 || !activeQuestion) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
        <p className="text-sm text-slate-400 font-medium">Menyediakan soalan ujian…</p>
      </div>
    );
  }

  const handleSelectOption = (opt: string) => {
    setAnswers(prev => ({ ...prev, [activeQuestion.id]: opt }));
  };

  const handleLeftClick = (item: string) => setSelectedLeft(item);

  const handleRightClick = (item: string) => {
    if (!selectedLeft) return;
    const newMatches = { ...matches, [selectedLeft]: item };
    setMatches(newMatches);
    setSelectedLeft(null);
    setAnswers(prev => ({ ...prev, [activeQuestion.id]: newMatches }));
  };

  const removeMatch = (leftItem: string) => {
    const newMatches = { ...matches };
    delete newMatches[leftItem];
    setMatches(newMatches);
    setAnswers(prev => ({ ...prev, [activeQuestion.id]: newMatches }));
  };

  const handleSelectItem = (item: string) => {
    const newOrdered = [...orderedItems, item];
    setOrderedItems(newOrdered);
    setAvailableItems(prev => prev.filter(i => i !== item));
    setAnswers(prev => ({ ...prev, [activeQuestion.id]: newOrdered }));
  };

  const handleUnselectItem = (item: string) => {
    const newOrdered = orderedItems.filter(i => i !== item);
    setOrderedItems(newOrdered);
    setAvailableItems(prev => [...prev, item]);
    setAnswers(prev => ({ ...prev, [activeQuestion.id]: newOrdered }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      let score = 0;
      for (const q of questions) {
        const ans = answers[q.id];
        if (q.type === 'multiple-choice' || q.type === 'fill-in-the-blanks') {
          if (ans === q.correctAnswer) score++;
        } else if (q.type === 'matching' && q.matchingPairs) {
          if (ans && Object.keys(ans).length === q.matchingPairs.length &&
            q.matchingPairs.every((p: { left: string; right: string }) => ans[p.left] === p.right)) score++;
        } else if (q.type === 'ordering' && q.orderItems) {
          if (ans && ans.length === q.orderItems.length &&
            q.orderItems.every((item: string, i: number) => ans[i] === item)) score++;
        }
      }
      setCorrectCount(score);
      addTestLog(subjectId, score, questions.length);
      setIsCompleted(true);
    }
  };

  const currentAnswer = answers[activeQuestion.id];
  const isQuestionAnswered = 
    activeQuestion.type === 'multiple-choice' || activeQuestion.type === 'fill-in-the-blanks'
      ? !!currentAnswer
      : activeQuestion.type === 'matching'
        ? !!currentAnswer && Object.keys(currentAnswer).length === (activeQuestion.matchingPairs?.length || 0)
        : activeQuestion.type === 'ordering'
          ? !!currentAnswer && currentAnswer.length === (activeQuestion.orderItems?.length || 0)
          : false;

  const getExamResult = (score: number, total: number) => {
    const pct = Math.round((score / total) * 100);
    if (pct >= 80) return { title: 'MUMTAZ', subtitle: 'Cemerlang', medal: '🥇', desc: 'Luar biasa! Anda layak mendapat pangkat Johan Kelas. Teruskan prestasi cemerlang ini!', barColor: '#22c55e', color: 'text-green-600 dark:text-green-400' };
    if (pct >= 60) return { title: 'JAYYID JIDDAN', subtitle: 'Sangat Baik', medal: '🥈', desc: 'Syabas! Keputusan yang sangat baik. Cuma sedikit sahaja lagi untuk mencapai Mumtaz!', barColor: '#0d9488', color: 'text-teal-600 dark:text-teal-400' };
    if (pct >= 40) return { title: 'JAYYID', subtitle: 'Baik / Lulus', medal: '🥉', desc: 'Bagus! Anda lulus. Teruskan berlatih untuk mendapat keputusan lebih cemerlang.', barColor: '#f59e0b', color: 'text-amber-600 dark:text-amber-400' };
    return { title: 'HAZAN', subtitle: 'Perlu Usaha', medal: '📚', desc: 'Keputusan belum memuaskan. Mari buat ulangkaji menggunakan kad imbasan dan cuba lagi ya!', barColor: '#ef4444', color: 'text-red-600 dark:text-red-400' };
  };

  const scorePercent = Math.round((correctCount / questions.length) * 100);
  const examResult = getExamResult(correctCount, questions.length);

  return (
    <div className="max-w-xl mx-auto px-4 py-6 animate-fade-slide-in">
      {/* Exit Confirm Modal */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}
        >
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-sm w-full shadow-2xl animate-scale-in">
            <div className="text-4xl text-center mb-3">⚠️</div>
            <h3 className="font-bold font-display text-slate-800 dark:text-slate-200 text-center mb-2">Batalkan Ujian?</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 text-center mb-5">Tiada markah akan direkodkan sekiranya ujian dibatalkan.</p>
            <div className="flex gap-2">
              <button 
                onClick={() => setShowExitConfirm(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
              >
                Teruskan Ujian
              </button>
              <button 
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold text-sm transition-all"
              >
                Ya, Batalkan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center mb-5">
        <div className="min-w-0 flex-1 mr-3">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Ujian Rasmi</span>
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 break-words leading-snug">
            {compInfo?.subject.name || 'Silabus KAFA'}
          </h2>
        </div>
        <button 
          onClick={() => setShowExitConfirm(true)}
          className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all text-sm font-bold active:scale-90"
          aria-label="Batalkan ujian"
        >
          ✕
        </button>
      </div>

      {!isCompleted ? (
        <>
          {/* Progress */}
          <div className="flex items-center gap-2 mb-5">
            <div className="flex-1 bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
              <div 
                className="h-full rounded-full transition-all duration-500 progress-bar-fill"
                style={{ 
                  width: `${((currentIndex) / questions.length) * 100}%`,
                  background: 'linear-gradient(90deg, #6366f1, #8b5cf6)'
                }}
              />
            </div>
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 shrink-0">{currentIndex + 1}/{questions.length}</span>
            <span className="text-[10px] px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-400 rounded-lg font-bold uppercase shrink-0">Ujian</span>
          </div>

          {/* Question Card */}
          <div className="glass-panel p-5 rounded-3xl shadow-md mb-4 border border-slate-100 dark:border-slate-800/80">
            {/* Topic Context — gives student clear frame before reading the question */}
            {compInfo && (
              <div className="flex items-start gap-2 mb-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                <span className="text-base shrink-0 mt-0.5">📌</span>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Topik Soalan</span>
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 break-words leading-snug block">{compInfo.component.title}</span>
                </div>
              </div>
            )}
            <span className="inline-block text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded-lg mb-3">
              {activeQuestion.instruction}
            </span>
            <p className="text-base font-bold text-slate-800 dark:text-slate-100 mb-5 leading-relaxed whitespace-pre-line">
              {activeQuestion.prompt}
            </p>

            {/* Multiple Choice */}
            {activeQuestion.type === 'multiple-choice' && activeQuestion.options && (
              <div className="flex flex-col gap-2.5">
                {activeQuestion.options.map((opt, i) => {
                  const label = ['A', 'B', 'C', 'D'][i];
                  const isSel = currentAnswer === opt;
                  return (
                    <button
                      key={i}
                      onClick={() => handleSelectOption(opt)}
                      className={`w-full p-3.5 text-left rounded-2xl border text-sm transition-all duration-150 flex items-center gap-3 active:scale-[0.99] ${
                        isSel 
                          ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' 
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-400 dark:hover:border-indigo-700 hover:bg-indigo-50/50'
                      }`}
                    >
                      <span className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 transition-colors ${
                        isSel ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}>
                        {label}
                      </span>
                      <span className="flex-1 font-medium">{opt}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Matching */}
            {activeQuestion.type === 'matching' && (
              <div>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">Jawi / Arab</span>
                    {shuffledLeft.map(leftItem => {
                      const isMatched = !!matches[leftItem];
                      const isSel = selectedLeft === leftItem;
                      return (
                        <button key={leftItem} disabled={isMatched} onClick={() => handleLeftClick(leftItem)}
                          className={`p-3 text-center text-lg rounded-xl border transition-all ${
                            isMatched ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 opacity-50 border-slate-200' 
                            : isSel ? 'bg-indigo-600 text-white border-indigo-600 shadow-md scale-105 ring-2 ring-indigo-300 ring-offset-1' 
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-indigo-400 hover:shadow-sm'
                          }`}
                        >{leftItem}</button>
                      );
                    })}
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">Maksud</span>
                    {shuffledRight.map(rightItem => {
                      const isMatched = Object.values(matches).includes(rightItem);
                      return (
                        <button key={rightItem} disabled={isMatched || !selectedLeft} onClick={() => handleRightClick(rightItem)}
                          className={`p-3 text-center text-xs font-medium rounded-xl border transition-all ${
                            isMatched ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 opacity-50 border-slate-200' 
                            : selectedLeft ? 'bg-indigo-50 dark:bg-indigo-950/20 border-indigo-300 animate-soft-pulse cursor-pointer hover:border-indigo-500' 
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 opacity-50 cursor-not-allowed'
                          }`}
                        >{rightItem}</button>
                      );
                    })}
                  </div>
                </div>
                {Object.keys(matches).length > 0 && (
                  <div className="p-3 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Padanan Anda</h4>
                    <div className="flex flex-col gap-1.5">
                      {Object.entries(matches).map(([left, right]) => (
                        <div key={left} className="flex justify-between items-center px-3 py-1.5 border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl text-xs font-semibold">
                          <span>{left} → {right}</span>
                          <button onClick={() => removeMatch(left)} className="text-slate-300 hover:text-red-400 transition-colors ml-2">✕</button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Ordering */}
            {activeQuestion.type === 'ordering' && (
              <div>
                <div className="p-3 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 min-h-[80px] mb-3">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Susunan Jawapan Anda</span>
                  {orderedItems.length === 0 ? (
                    <span className="text-xs text-slate-400 italic">Klik pilihan di bawah untuk menyusun…</span>
                  ) : (
                    <div className="flex flex-col gap-1.5">
                      {orderedItems.map((item, idx) => (
                        <div key={idx} onClick={() => handleUnselectItem(item)}
                          className="flex items-center gap-2.5 px-3 py-2 border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl text-xs font-semibold cursor-pointer transition-all hover:border-red-200"
                        >
                          <span className="w-5 h-5 flex items-center justify-center bg-indigo-600 text-white rounded-full text-[10px] font-bold shrink-0">{idx + 1}</span>
                          <span className="flex-1 whitespace-pre-wrap">{item}</span>
                          <span className="text-slate-300 hover:text-red-400">✕</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {availableItems.length > 0 && (
                  <div className="mb-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Pilihan Tersedia</span>
                    <div className="flex flex-col gap-1.5">
                      {availableItems.map(item => (
                        <button key={item} onClick={() => handleSelectItem(item)}
                          className="w-full text-left p-3 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-xl text-xs font-medium hover:border-indigo-400 hover:bg-indigo-50/50 transition-all select-none whitespace-pre-wrap"
                        >
                          + {item}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Next Button */}
          <button
            disabled={!isQuestionAnswered}
            onClick={handleNext}
            className="w-full py-3.5 text-white font-bold rounded-2xl shadow-md transition-all disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.99] hover:shadow-lg hover:-translate-y-0.5"
            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
          >
            {currentIndex === questions.length - 1 ? 'Hantar Ujian ✓' : 'Soalan Seterusnya →'}
          </button>
        </>
      ) : (
        /* Certificate Screen */
        <div className="animate-scale-in">
          {/* Certificate Card */}
          <div className="glass-panel rounded-3xl overflow-hidden border-2 border-indigo-200 dark:border-indigo-900/60 shadow-2xl mb-4">
            {/* Top gradient band */}
            <div className="h-2" style={{ background: `linear-gradient(90deg, #6366f1, ${examResult.barColor})` }} />
            
            <div className="p-7 text-center">
              <div className="text-7xl mb-3 animate-bounce-in">{examResult.medal}</div>
              <div className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-indigo-500 dark:text-indigo-400 mb-2">
                Sijil Pencapaian Ujian
              </div>
              <h2 className="text-2xl font-black font-display text-slate-800 dark:text-slate-100 mb-0.5">
                {examResult.title}
              </h2>
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-5">
                {examResult.subtitle}
              </p>

              {/* Score Ring */}
              <div className="relative w-28 h-28 mx-auto mb-5">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="8" className="text-slate-100 dark:text-slate-800" />
                  <circle
                    cx="50" cy="50" r="40" fill="none"
                    stroke={examResult.barColor}
                    strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={`${(scorePercent / 100) * 251.3} 251.3`}
                    className="transition-all duration-1000"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="text-2xl font-extrabold" style={{ color: examResult.barColor }}>{scorePercent}%</div>
                  <div className="text-[10px] text-slate-400 font-semibold">{correctCount}/{questions.length}</div>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 rounded-2xl px-4 py-3 mb-5 text-sm text-slate-500 dark:text-slate-400 italic leading-relaxed">
                "{examResult.desc}"
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3.5 text-white font-bold rounded-2xl shadow-md transition-all active:scale-[0.99] hover:shadow-lg hover:-translate-y-0.5"
            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
          >
            Selesai & Kembali 🏠
          </button>
        </div>
      )}
    </div>
  );
};
