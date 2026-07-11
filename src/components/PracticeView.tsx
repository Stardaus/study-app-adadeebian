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
  
  // Scoring state
  const [correctCount, setCorrectCount] = useState(0);
  const [isAnswered, setIsAnswered] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  // Matching specific state
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matches, setMatches] = useState<Record<string, string>>({}); // left -> right
  const [shuffledLeft, setShuffledLeft] = useState<string[]>([]);
  const [shuffledRight, setShuffledRight] = useState<string[]>([]);

  // Ordering specific state
  const [orderedItems, setOrderedItems] = useState<string[]>([]);
  const [availableItems, setAvailableItems] = useState<string[]>([]);

  // Initialize practice
  useEffect(() => {
    // Select component: use passed ID or get adaptive weak one
    const targetCompId = adaptiveComponentId || getAdaptiveComponent(subjectId);
    if (!targetCompId) {
      onClose();
      return;
    }
    
    setComponentId(targetCompId);
    const generated = generateQuestionsForComponent(targetCompId, 5);
    setQuestions(generated);
  }, [subjectId, adaptiveComponentId]);

  const activeQuestion: Question | undefined = questions[currentIndex];
  const compInfo = componentId ? findComponentById(componentId) : null;

  // Initialize specific question structures when active question changes
  useEffect(() => {
    if (!activeQuestion) return;

    setIsAnswered(false);
    setSelectedOption(null);
    setSelectedLeft(null);
    setMatches({});

    if (activeQuestion.type === 'matching' && activeQuestion.matchingPairs) {
      const lefts = activeQuestion.matchingPairs.map(p => p.left);
      const rights = activeQuestion.matchingPairs.map(p => p.right);
      setShuffledLeft(shuffleArray(lefts));
      setShuffledRight(shuffleArray(rights));
    }

    if (activeQuestion.type === 'ordering' && activeQuestion.orderItems) {
      setAvailableItems(shuffleArray(activeQuestion.orderItems));
      setOrderedItems([]);
    }
  }, [currentIndex, activeQuestion]);

  if (!componentId || !activeQuestion || !compInfo) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  // Answer handling for Multiple Choice
  const handleOptionSelect = (option: string) => {
    if (isAnswered) return;
    
    setSelectedOption(option);
    const correct = option === activeQuestion.correctAnswer;
    setIsCorrect(correct);
    if (correct) {
      setCorrectCount(prev => prev + 1);
    }
    setIsAnswered(true);
  };

  // Matching logic
  const handleLeftClick = (item: string) => {
    if (isAnswered) return;
    setSelectedLeft(item);
  };

  const handleRightClick = (item: string) => {
    if (isAnswered || !selectedLeft) return;
    
    // Add match (override if already matched)
    setMatches(prev => ({
      ...prev,
      [selectedLeft]: item
    }));
    setSelectedLeft(null);
  };

  const removeMatch = (leftItem: string) => {
    if (isAnswered) return;
    setMatches(prev => {
      const next = { ...prev };
      delete next[leftItem];
      return next;
    });
  };

  const handleCheckMatching = () => {
    if (isAnswered) return;
    
    // Verify matches
    let allCorrect = true;
    const pairs = activeQuestion.matchingPairs || [];
    
    // Must match all pairs
    if (Object.keys(matches).length !== pairs.length) {
      allCorrect = false;
    } else {
      for (const pair of pairs) {
        if (matches[pair.left] !== pair.right) {
          allCorrect = false;
          break;
        }
      }
    }

    setIsCorrect(allCorrect);
    if (allCorrect) {
      setCorrectCount(prev => prev + 1);
    }
    setIsAnswered(true);
  };

  // Ordering logic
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
    let allCorrect = true;

    if (orderedItems.length !== correctOrder.length) {
      allCorrect = false;
    } else {
      for (let i = 0; i < correctOrder.length; i++) {
        if (orderedItems[i] !== correctOrder[i]) {
          allCorrect = false;
          break;
        }
      }
    }

    setIsCorrect(allCorrect);
    if (allCorrect) {
      setCorrectCount(prev => prev + 1);
    }
    setIsAnswered(true);
  };

  // Advance to next question or complete
  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      // Save practice log
      addPracticeLog(subjectId, componentId, correctCount, questions.length);
      setIsCompleted(true);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      {/* Top Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Latihan Pintar • {compInfo.subject.name}
          </span>
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[300px]">
            {compInfo.component.title}
          </h2>
        </div>
        <button 
          onClick={() => {
            if (confirm('Adakah anda pasti mahu keluar dari latihan? Kemajuan semasa tidak akan disimpan.')) {
              onClose();
            }
          }}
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
              <span>Soalan {currentIndex + 1} dari {questions.length}</span>
              <span>Betul: {correctCount}</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div 
                className="h-full bg-teal-500 rounded-full transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Question Card */}
          <div className="glass-panel p-6 rounded-3xl shadow-md mb-6 border border-slate-100 dark:border-slate-800/80">
            <span className="text-[10px] font-extrabold uppercase tracking-widest px-2 py-0.5 bg-teal-50 dark:bg-teal-950/30 text-teal-600 dark:text-teal-400 rounded-md">
              {activeQuestion.instruction}
            </span>
            <p className="text-base font-bold text-slate-800 dark:text-slate-100 mt-3 mb-6 leading-relaxed whitespace-pre-line">
              {activeQuestion.prompt}
            </p>

            {/* Render Multiple Choice */}
            {activeQuestion.type === 'multiple-choice' && activeQuestion.options && (
              <div className="flex flex-col gap-3">
                {activeQuestion.options.map((opt, i) => {
                  let btnStyle = 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/60 bg-white/40 dark:bg-slate-900/10';
                  
                  if (isAnswered) {
                    if (opt === activeQuestion.correctAnswer) {
                      btnStyle = 'bg-green-100 dark:bg-green-950/40 border-green-500 text-green-800 dark:text-green-300';
                    } else if (opt === selectedOption) {
                      btnStyle = 'bg-red-100 dark:bg-red-950/40 border-red-500 text-red-800 dark:text-red-300';
                    } else {
                      btnStyle = 'opacity-50 border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/10';
                    }
                  }
                  
                  return (
                    <button
                      key={i}
                      disabled={isAnswered}
                      onClick={() => handleOptionSelect(opt)}
                      className={`w-full p-4 text-left font-medium rounded-xl border text-sm transition-all focus:outline-none flex justify-between items-center ${btnStyle}`}
                    >
                      <span>{opt}</span>
                      {isAnswered && opt === activeQuestion.correctAnswer && <span className="text-green-500 text-base">✓</span>}
                      {isAnswered && opt === selectedOption && opt !== activeQuestion.correctAnswer && <span className="text-red-500 text-base">✗</span>}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Render Matching (Suai Padan) */}
            {activeQuestion.type === 'matching' && (
              <div>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  {/* Left Column (Arabic/Jawi) */}
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-bold text-slate-400 mb-1 text-center">Jawi / Arab</span>
                    {shuffledLeft.map(leftItem => {
                      const isMatched = !!matches[leftItem];
                      const isSel = selectedLeft === leftItem;
                      
                      return (
                        <button
                          key={leftItem}
                          disabled={isAnswered || isMatched}
                          onClick={() => handleLeftClick(leftItem)}
                          className={`p-3 text-center border font-sans text-lg rounded-xl transition-all ${
                            isMatched 
                              ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-800 opacity-60' 
                              : isSel 
                                ? 'bg-teal-500 text-white border-teal-500 shadow-md scale-[1.02]' 
                                : 'bg-white/50 dark:bg-slate-900/30 border-slate-200 dark:border-slate-800 hover:border-teal-400 dark:hover:border-teal-800'
                          }`}
                        >
                          {leftItem}
                        </button>
                      );
                    })}
                  </div>

                  {/* Right Column (Malay/Translit) */}
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-bold text-slate-400 mb-1 text-center">Maksud</span>
                    {shuffledRight.map(rightItem => {
                      const isMatched = Object.values(matches).includes(rightItem);
                      
                      return (
                        <button
                          key={rightItem}
                          disabled={isAnswered || isMatched || !selectedLeft}
                          onClick={() => handleRightClick(rightItem)}
                          className={`p-3 text-center border text-xs font-medium rounded-xl transition-all ${
                            isMatched 
                              ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-800 opacity-60' 
                              : selectedLeft 
                                ? 'bg-teal-50/50 dark:bg-teal-950/20 border-teal-300 dark:border-teal-900 animate-soft-pulse cursor-pointer hover:border-teal-500' 
                                : 'bg-white/50 dark:bg-slate-900/30 border-slate-200 dark:border-slate-800 opacity-50 cursor-not-allowed'
                          }`}
                        >
                          {rightItem}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Display Matches */}
                {Object.keys(matches).length > 0 && (
                  <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-900/40 rounded-xl">
                    <h4 className="text-xs font-bold text-slate-400 mb-2">Padanan Anda:</h4>
                    <div className="flex flex-col gap-2">
                      {Object.entries(matches).map(([left, right]) => {
                        let rowStyle = 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800/80';
                        
                        if (isAnswered) {
                          const pair = activeQuestion.matchingPairs?.find(p => p.left === left);
                          const isCorrectMatch = pair?.right === right;
                          rowStyle = isCorrectMatch 
                            ? 'bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-900/30 text-green-700 dark:text-green-400' 
                            : 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900/30 text-red-700 dark:text-red-400';
                        }
                        
                        return (
                          <div 
                            key={left} 
                            className={`flex justify-between items-center px-3 py-2 border rounded-lg text-xs font-semibold ${rowStyle}`}
                          >
                            <span className="font-sans text-sm">{left} ➔ {right}</span>
                            {!isAnswered && (
                              <button 
                                onClick={() => removeMatch(left)}
                                className="text-slate-400 hover:text-red-500 text-sm font-bold"
                              >
                                ✕
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Verify Button */}
                {!isAnswered && (
                  <button
                    disabled={Object.keys(matches).length < (activeQuestion.matchingPairs?.length || 0)}
                    onClick={handleCheckMatching}
                    className="w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-bold rounded-xl mt-4 shadow-sm"
                  >
                    Semak Padanan
                  </button>
                )}
              </div>
            )}

            {/* Render Ordering (Susun Urutan) */}
            {activeQuestion.type === 'ordering' && (
              <div>
                {/* Arranged Items Box */}
                <div className="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 min-h-[100px] mb-4">
                  <span className="text-[10px] font-bold text-slate-400 block mb-2">Susunan Jawapan Anda:</span>
                  {orderedItems.length === 0 ? (
                    <span className="text-xs text-slate-400 italic">Klik pilihan di bawah untuk menyusun...</span>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {orderedItems.map((item, idx) => {
                        let itemStyle = 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800';
                        
                        if (isAnswered) {
                          const isCorrectIndex = activeQuestion.orderItems?.[idx] === item;
                          itemStyle = isCorrectIndex
                            ? 'bg-green-50 dark:bg-green-950/30 border-green-300 dark:border-green-900/30 text-green-700 dark:text-green-400'
                            : 'bg-red-50 dark:bg-red-950/30 border-red-300 dark:border-red-900/30 text-red-700 dark:text-red-400';
                        }
                        
                        return (
                          <div
                            key={idx}
                            onClick={() => handleUnselectItem(item)}
                            className={`flex items-center gap-3 px-3 py-2 border rounded-lg text-xs font-semibold cursor-pointer select-none transition-all ${itemStyle}`}
                          >
                            <span className="bg-teal-500 text-white w-5 h-5 flex items-center justify-center rounded-full text-[10px] font-bold">
                              {idx + 1}
                            </span>
                            <span className="flex-1 whitespace-pre-wrap">{item}</span>
                            {!isAnswered && <span className="text-slate-300 hover:text-slate-500">✕</span>}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Available Shuffled Items */}
                {!isAnswered && availableItems.length > 0 && (
                  <div className="mb-4">
                    <span className="text-[10px] font-bold text-slate-400 block mb-2">Pilihan Sedia Ada:</span>
                    <div className="flex flex-col gap-2">
                      {availableItems.map(item => (
                        <button
                          key={item}
                          onClick={() => handleSelectItem(item)}
                          className="w-full text-left p-3 border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/30 rounded-lg text-xs font-medium hover:border-teal-500 transition-all select-none whitespace-pre-wrap"
                        >
                          ➕ {item}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Submit Ordering Button */}
                {!isAnswered && (
                  <button
                    disabled={availableItems.length > 0}
                    onClick={handleCheckOrdering}
                    className="w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-bold rounded-xl mt-2 shadow-sm"
                  >
                    Semak Susunan
                  </button>
                )}

                {/* Correct order guide if incorrect */}
                {isAnswered && !isCorrect && (
                  <div className="mt-4 p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-950/50 rounded-xl">
                    <span className="text-[10px] font-bold text-green-700 dark:text-green-400 block mb-2">Susunan Yang Betul:</span>
                    <div className="flex flex-col gap-2">
                      {activeQuestion.orderItems?.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3 text-xs font-semibold text-green-800 dark:text-green-300">
                          <span className="bg-green-500 text-white w-5 h-5 flex items-center justify-center rounded-full text-[10px] font-bold">{idx + 1}</span>
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Feedback & Navigation Panel */}
          {isAnswered && (
            <div className={`p-5 rounded-2xl border mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition-all ${
              isCorrect 
                ? 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900/20' 
                : 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900/20'
            }`}>
              <div>
                <h3 className={`font-bold text-sm ${isCorrect ? 'text-green-800 dark:text-green-400' : 'text-red-800 dark:text-red-400'}`}>
                  {isCorrect ? '🎉 Alhamdulillah, Betul!' : '😔 Kurang Tepat! Cubaan Yang Baik.'}
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
                  {isCorrect 
                    ? 'Syabas, anda telah menguasai maklumat ini.' 
                    : 'Jangan putus asa, mari lihat jawapan betul dan terus mencuba.'}
                </p>
              </div>
              <button
                onClick={handleNext}
                className={`py-2 px-6 text-white font-bold rounded-xl shadow-md transition-all transform hover:scale-[1.02] self-end sm:self-auto ${
                  isCorrect ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                Seterusnya ➡️
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Practice Complete Screen */
        <div className="glass-panel p-8 rounded-3xl shadow-lg text-center">
          <div className="text-6xl mb-4">🏆</div>
          <h2 className="text-2xl font-bold font-display text-slate-800 dark:text-slate-100 mb-2">
            Latihan Selesai!
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 leading-relaxed">
            Anda telah melengkapkan latihan adaptif. Skor anda telah direkodkan untuk mengemaskini tahap penguasaan subjek.
          </p>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800/80 p-4 rounded-xl">
              <div className="text-xs text-slate-400 font-semibold">SOALAN BETUL</div>
              <div className="text-3xl font-extrabold text-teal-600 dark:text-teal-400 mt-1">
                {correctCount} / {questions.length}
              </div>
            </div>
            <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800/80 p-4 rounded-xl">
              <div className="text-xs text-slate-400 font-semibold">SKOR PENILAIAN</div>
              <div className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
                {Math.round((correctCount / questions.length) * 100)}%
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-2xl shadow-md transition-all transform hover:scale-[1.02]"
          >
            Kembali ke Menu Subjek
          </button>
        </div>
      )}
    </div>
  );
};
