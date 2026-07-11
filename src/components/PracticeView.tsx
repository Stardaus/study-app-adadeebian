import React, { useState, useEffect } from 'react';
import { useAppState } from '../context/AppContext';
import { 
  generateQuestionsForComponent, 
  shuffleArray, 
  findComponentById 
} from '../utils/questionGenerator';
import type { Question } from '../utils/questionGenerator';

interface PracticeViewProps {
  subjectId: string;
  adaptiveComponentId?: string;
  onClose: () => void;
}

export const PracticeView: React.FC<PracticeViewProps> = ({ 
  subjectId, 
  adaptiveComponentId, 
  onClose 
}) => {
  const { addPracticeLog, getAdaptiveComponent } = useAppState();
  const [componentId, setComponentId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  
  const [correctCount, setCorrectCount] = useState(0);
  const [isAnswered, setIsAnswered] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matches, setMatches] = useState<Record<string, string>>({});
  const [shuffledLeft, setShuffledLeft] = useState<string[]>([]);
  const [shuffledRight, setShuffledRight] = useState<string[]>([]);

  const [orderedItems, setOrderedItems] = useState<string[]>([]);
  const [availableItems, setAvailableItems] = useState<string[]>([]);

  useEffect(() => {
    const targetCompId = adaptiveComponentId || getAdaptiveComponent(subjectId);
    if (!targetCompId) { onClose(); return; }
    setComponentId(targetCompId);
    const generated = generateQuestionsForComponent(targetCompId, 5);
    setQuestions(generated);
  }, [subjectId, adaptiveComponentId]);

  const activeQuestion: Question | undefined = questions[currentIndex];
  const compInfo = componentId ? findComponentById(componentId) : null;

  useEffect(() => {
    if (!activeQuestion) return;
    setIsAnswered(false);
    setSelectedOption(null);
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

  if (!componentId || !activeQuestion || !compInfo) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-teal-500 border-t-transparent animate-spin" />
        <p className="text-sm text-slate-400 font-medium">Menyediakan soalan…</p>
      </div>
    );
  }

  const handleOptionSelect = (option: string) => {
    if (isAnswered) return;
    setSelectedOption(option);
    const correct = option === activeQuestion.correctAnswer;
    setIsCorrect(correct);
    if (correct) setCorrectCount(prev => prev + 1);
    setIsAnswered(true);
  };

  const handleLeftClick = (item: string) => { if (!isAnswered) setSelectedLeft(item); };

  const handleRightClick = (item: string) => {
    if (isAnswered || !selectedLeft) return;
    setMatches(prev => ({ ...prev, [selectedLeft]: item }));
    setSelectedLeft(null);
  };

  const removeMatch = (leftItem: string) => {
    if (isAnswered) return;
    setMatches(prev => { const n = { ...prev }; delete n[leftItem]; return n; });
  };

  const handleCheckMatching = () => {
    if (isAnswered) return;
    const pairs = activeQuestion.matchingPairs || [];
    const allCorrect = Object.keys(matches).length === pairs.length &&
      pairs.every(p => matches[p.left] === p.right);
    setIsCorrect(allCorrect);
    if (allCorrect) setCorrectCount(prev => prev + 1);
    setIsAnswered(true);
  };

  const handleSelectItem = (item: string) => {
    if (isAnswered) return;
    setAvailableItems(prev => prev.filter(i => i !== item));
    setOrderedItems(prev => [...prev, item]);
  };

  const handleUnselectItem = (item: string) => {
    if (isAnswered) return;
    setOrderedItems(prev => prev.filter(i => i !== item));
    setAvailableItems(prev => [...prev, item]);
  };

  const handleCheckOrdering = () => {
    if (isAnswered) return;
    const correctOrder = activeQuestion.orderItems || [];
    const allCorrect = orderedItems.length === correctOrder.length &&
      orderedItems.every((item, i) => item === correctOrder[i]);
    setIsCorrect(allCorrect);
    if (allCorrect) setCorrectCount(prev => prev + 1);
    setIsAnswered(true);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      addPracticeLog(subjectId, componentId, correctCount, questions.length);
      setIsCompleted(true);
    }
  };

  const scorePercent = Math.round((correctCount / questions.length) * 100);

  const getScoreLabel = (pct: number) => {
    if (pct >= 80) return { label: 'Mumtaz! 🌟', color: 'text-green-700 dark:text-green-400' };
    if (pct >= 60) return { label: 'Jayyid 👍', color: 'text-amber-700 dark:text-amber-400' };
    return { label: 'Teruskan Usaha 💪', color: 'text-red-600 dark:text-red-400' };
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-6 animate-fade-slide-in">
      {/* Exit Confirm Modal */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}
        >
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-sm w-full shadow-2xl animate-scale-in">
            <div className="text-4xl text-center mb-3">🚪</div>
            <h3 className="font-bold font-display text-slate-800 dark:text-slate-200 text-center mb-2">Keluar Latihan?</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 text-center mb-5">Kemajuan semasa tidak akan disimpan.</p>
            <div className="flex gap-2">
              <button 
                onClick={() => setShowExitConfirm(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
              >
                Teruskan
              </button>
              <button 
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold text-sm transition-all"
              >
                Ya, Keluar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header — only shows mode + subject, NOT component title */}
      <div className="flex justify-between items-center mb-5">
        <div className="min-w-0 flex-1 mr-3">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Latihan Pintar
          </span>
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 break-words leading-snug">
            {compInfo.subject.name}
          </h2>
        </div>
        <button 
          onClick={() => setShowExitConfirm(true)}
          className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all text-sm font-bold active:scale-90"
          aria-label="Keluar"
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
                className="h-full bg-gradient-to-r from-teal-400 to-teal-600 rounded-full transition-all duration-500 progress-bar-fill"
                style={{ width: `${((currentIndex) / questions.length) * 100}%` }}
              />
            </div>
            <span className="text-xs font-bold text-teal-600 dark:text-teal-400 shrink-0">
              {currentIndex + 1}/{questions.length}
            </span>
            <div className="flex items-center gap-1 shrink-0 bg-green-50 dark:bg-green-950/30 px-2 py-0.5 rounded-lg">
              <span className="text-[10px]">✓</span>
              <span className="text-xs font-bold text-green-700 dark:text-green-400">{correctCount}</span>
            </div>
          </div>

          {/* Question Card */}
          <div className="glass-panel p-5 rounded-3xl shadow-md mb-4 border border-slate-100 dark:border-slate-800/80">
            {/* Topic Context — clearly labelled so student knows what subject area this is about */}
            <div className="flex items-start gap-2 mb-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="text-base shrink-0 mt-0.5">📌</span>
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Topik Soalan</span>
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 break-words leading-snug block">{compInfo.component.title}</span>
              </div>
            </div>
            <span className="inline-block text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 bg-teal-50 dark:bg-teal-950/30 text-teal-600 dark:text-teal-400 rounded-lg mb-3">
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
                  let btnStyle = 'border-slate-200 dark:border-slate-700 hover:border-teal-400 dark:hover:border-teal-700 hover:bg-teal-50/50 dark:hover:bg-teal-950/10 bg-white dark:bg-slate-900/30';
                  let labelStyle = 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400';
                  let icon = null;
                  
                  if (isAnswered) {
                    if (opt === activeQuestion.correctAnswer) {
                      btnStyle = 'bg-green-50 dark:bg-green-950/30 border-green-400 dark:border-green-700';
                      labelStyle = 'bg-green-500 text-white';
                      icon = <span className="text-green-500 font-bold text-base shrink-0">✓</span>;
                    } else if (opt === selectedOption) {
                      btnStyle = 'bg-red-50 dark:bg-red-950/30 border-red-400 dark:border-red-700';
                      labelStyle = 'bg-red-500 text-white';
                      icon = <span className="text-red-500 font-bold text-base shrink-0">✗</span>;
                    } else {
                      btnStyle = 'opacity-40 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/30';
                    }
                  }
                  
                  return (
                    <button
                      key={i}
                      disabled={isAnswered}
                      onClick={() => handleOptionSelect(opt)}
                      className={`w-full p-3.5 text-left font-medium rounded-2xl border text-sm transition-all duration-150 flex items-center gap-3 ${btnStyle} active:scale-[0.99]`}
                    >
                      <span className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 transition-colors ${labelStyle}`}>
                        {label}
                      </span>
                      <span className="flex-1">{opt}</span>
                      {icon}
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
                        <button
                          key={leftItem}
                          disabled={isAnswered || isMatched}
                          onClick={() => handleLeftClick(leftItem)}
                          className={`p-3 text-center text-lg rounded-xl border transition-all duration-150 ${
                            isMatched 
                              ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700 opacity-50' 
                              : isSel 
                                ? 'bg-teal-500 text-white border-teal-500 shadow-md scale-105 ring-2 ring-teal-300 ring-offset-1' 
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-teal-400 hover:shadow-sm'
                          }`}
                        >
                          {leftItem}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">Maksud</span>
                    {shuffledRight.map(rightItem => {
                      const isMatched = Object.values(matches).includes(rightItem);
                      return (
                        <button
                          key={rightItem}
                          disabled={isAnswered || isMatched || !selectedLeft}
                          onClick={() => handleRightClick(rightItem)}
                          className={`p-3 text-center text-xs font-medium rounded-xl border transition-all duration-150 ${
                            isMatched 
                              ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700 opacity-50' 
                              : selectedLeft 
                                ? 'bg-teal-50 dark:bg-teal-950/20 border-teal-300 dark:border-teal-800 animate-soft-pulse cursor-pointer hover:border-teal-500 hover:bg-teal-100 dark:hover:bg-teal-950/40' 
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 opacity-50 cursor-not-allowed'
                          }`}
                        >
                          {rightItem}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {Object.keys(matches).length > 0 && (
                  <div className="mb-4 p-3 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Padanan Anda</h4>
                    <div className="flex flex-col gap-1.5">
                      {Object.entries(matches).map(([left, right]) => {
                        let rowStyle = 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800';
                        if (isAnswered) {
                          const pair = activeQuestion.matchingPairs?.find(p => p.left === left);
                          rowStyle = pair?.right === right
                            ? 'bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-900/30 text-green-700 dark:text-green-400'
                            : 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900/30 text-red-700 dark:text-red-400';
                        }
                        return (
                          <div key={left} className={`flex justify-between items-center px-3 py-1.5 border rounded-xl text-xs font-semibold ${rowStyle}`}>
                            <span>{left} → {right}</span>
                            {!isAnswered && (
                              <button onClick={() => removeMatch(left)} className="text-slate-300 hover:text-red-400 transition-colors ml-2">✕</button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {!isAnswered && (
                  <button
                    disabled={Object.keys(matches).length < (activeQuestion.matchingPairs?.length || 0)}
                    onClick={handleCheckMatching}
                    className="w-full py-3 rounded-xl text-white font-bold transition-all disabled:opacity-40 active:scale-[0.99]"
                    style={{ background: 'linear-gradient(135deg, #0d9488, #0891b2)' }}
                  >
                    Semak Padanan ✓
                  </button>
                )}
              </div>
            )}

            {/* Ordering */}
            {activeQuestion.type === 'ordering' && (
              <div>
                <div className="p-3 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 min-h-[80px] mb-3">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Susunan Anda</span>
                  {orderedItems.length === 0 ? (
                    <span className="text-xs text-slate-400 italic">Klik pilihan di bawah untuk menyusun…</span>
                  ) : (
                    <div className="flex flex-col gap-1.5">
                      {orderedItems.map((item, idx) => {
                        let itemStyle = 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800';
                        if (isAnswered) {
                          const isCorrectIdx = activeQuestion.orderItems?.[idx] === item;
                          itemStyle = isCorrectIdx
                            ? 'bg-green-50 dark:bg-green-950/30 border-green-300 dark:border-green-900/30 text-green-700 dark:text-green-400'
                            : 'bg-red-50 dark:bg-red-950/30 border-red-300 dark:border-red-900/30 text-red-700 dark:text-red-400';
                        }
                        return (
                          <div
                            key={idx}
                            onClick={() => handleUnselectItem(item)}
                            className={`flex items-center gap-2.5 px-3 py-2 border rounded-xl text-xs font-semibold cursor-pointer transition-all ${itemStyle}`}
                          >
                            <span className="w-5 h-5 flex items-center justify-center bg-teal-500 text-white rounded-full text-[10px] font-bold shrink-0">
                              {idx + 1}
                            </span>
                            <span className="flex-1 whitespace-pre-wrap">{item}</span>
                            {!isAnswered && <span className="text-slate-300 hover:text-red-400">✕</span>}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {!isAnswered && availableItems.length > 0 && (
                  <div className="mb-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Pilihan Tersedia</span>
                    <div className="flex flex-col gap-1.5">
                      {availableItems.map(item => (
                        <button
                          key={item}
                          onClick={() => handleSelectItem(item)}
                          className="w-full text-left p-3 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-xl text-xs font-medium hover:border-teal-400 dark:hover:border-teal-700 hover:bg-teal-50/50 dark:hover:bg-teal-950/10 transition-all select-none whitespace-pre-wrap active:scale-[0.99]"
                        >
                          + {item}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {!isAnswered && (
                  <button
                    disabled={availableItems.length > 0}
                    onClick={handleCheckOrdering}
                    className="w-full py-3 rounded-xl text-white font-bold transition-all disabled:opacity-40 active:scale-[0.99]"
                    style={{ background: 'linear-gradient(135deg, #0d9488, #0891b2)' }}
                  >
                    Semak Susunan ✓
                  </button>
                )}

                {isAnswered && !isCorrect && (
                  <div className="mt-3 p-3 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900/40 rounded-2xl">
                    <span className="text-[10px] font-bold text-green-700 dark:text-green-400 uppercase tracking-wider block mb-2">Susunan Yang Betul</span>
                    <div className="flex flex-col gap-1.5">
                      {activeQuestion.orderItems?.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-xs font-semibold text-green-800 dark:text-green-300">
                          <span className="w-5 h-5 flex items-center justify-center bg-green-500 text-white rounded-full text-[10px] font-bold">{idx + 1}</span>
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Feedback Panel */}
          {isAnswered && (
            <div className={`p-4 rounded-2xl border flex items-center justify-between gap-3 animate-slide-up ${
              isCorrect 
                ? 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900/30' 
                : 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900/30'
            }`}>
              <div className="min-w-0 flex-1">
                <div className={`font-bold text-sm flex items-center gap-1.5 ${isCorrect ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                  {isCorrect ? '🎉 Betul! Alhamdulillah!' : '😔 Kurang Tepat'}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {isCorrect ? 'Syabas! Teruskan pencapaian ini.' : 'Jangan putus asa. Cuba lagi!'}
                </p>
              </div>
              <button
                onClick={handleNext}
                className={`px-5 py-2.5 text-white font-bold rounded-xl shadow-sm text-sm transition-all active:scale-95 hover:shadow-md shrink-0 ${
                  isCorrect ? 'bg-green-600 hover:bg-green-700' : 'bg-slate-600 hover:bg-slate-700'
                }`}
              >
                {currentIndex < questions.length - 1 ? 'Seterusnya →' : 'Selesai ✓'}
              </button>
            </div>
          )}
        </>
      ) : (
        /* Completion Screen */
        <div className="glass-panel p-8 rounded-3xl shadow-xl text-center animate-scale-in">
          <div className="text-6xl mb-3 animate-bounce-in">
            {scorePercent >= 80 ? '🏆' : scorePercent >= 60 ? '👍' : '💪'}
          </div>
          <h2 className="text-2xl font-bold font-display text-slate-800 dark:text-slate-100 mb-1">
            Latihan Selesai!
          </h2>
          <p className={`text-base font-bold mb-5 ${getScoreLabel(scorePercent).color}`}>
            {getScoreLabel(scorePercent).label}
          </p>
          
          {/* SVG Score Ring */}
          <div className="relative w-28 h-28 mx-auto mb-5">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="8" className="text-slate-100 dark:text-slate-800" />
              <circle
                cx="50" cy="50" r="40" fill="none"
                stroke={scorePercent >= 80 ? '#22c55e' : scorePercent >= 60 ? '#f59e0b' : '#ef4444'}
                strokeWidth="8" strokeLinecap="round"
                strokeDasharray={`${(scorePercent / 100) * 251.3} 251.3`}
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-2xl font-extrabold" style={{ color: scorePercent >= 80 ? '#22c55e' : scorePercent >= 60 ? '#f59e0b' : '#ef4444' }}>
                {scorePercent}%
              </div>
              <div className="text-[10px] text-slate-400 font-semibold">{correctCount}/{questions.length} betul</div>
            </div>
          </div>

          <p className="text-slate-500 dark:text-slate-400 text-xs mb-6 leading-relaxed">
            Skor anda telah direkodkan untuk mengemaskini tahap penguasaan subjek secara automatik.
          </p>

          <button onClick={onClose} className="btn-primary">
            Kembali ke Subjek 🏠
          </button>
        </div>
      )}
    </div>
  );
};
