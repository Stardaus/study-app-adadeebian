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
  
  // Answers state
  const [answers, setAnswers] = useState<Record<string, any>>({}); // questionId -> answer
  const [correctCount, setCorrectCount] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  // Matching specific state for current question
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matches, setMatches] = useState<Record<string, string>>({}); // left -> right
  const [shuffledLeft, setShuffledLeft] = useState<string[]>([]);
  const [shuffledRight, setShuffledRight] = useState<string[]>([]);

  // Ordering specific state for current question
  const [orderedItems, setOrderedItems] = useState<string[]>([]);
  const [availableItems, setAvailableItems] = useState<string[]>([]);

  // Initialize Exam
  useEffect(() => {
    const exam = generateExamForSubject(subjectId);
    setQuestions(exam);
  }, [subjectId]);

  const activeQuestion: Question | undefined = questions[currentIndex];
  const compInfo = activeQuestion ? findComponentById(activeQuestion.id.split('-mc-')[0].split('-match-')[0].split('-order-')[0].split('-gen-')[0]) : null;

  // Initialize specific structures for matching or ordering
  useEffect(() => {
    if (!activeQuestion) return;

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

  if (questions.length === 0 || !activeQuestion) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  const handleSelectOption = (opt: string) => {
    setAnswers(prev => ({
      ...prev,
      [activeQuestion.id]: opt
    }));
  };

  // Matching logic
  const handleLeftClick = (item: string) => {
    setSelectedLeft(item);
  };

  const handleRightClick = (item: string) => {
    if (!selectedLeft) return;
    
    const newMatches = {
      ...matches,
      [selectedLeft]: item
    };
    setMatches(newMatches);
    setSelectedLeft(null);

    // Save answer
    setAnswers(prev => ({
      ...prev,
      [activeQuestion.id]: newMatches
    }));
  };

  const removeMatch = (leftItem: string) => {
    const newMatches = { ...matches };
    delete newMatches[leftItem];
    setMatches(newMatches);

    // Update saved answer
    setAnswers(prev => ({
      ...prev,
      [activeQuestion.id]: newMatches
    }));
  };

  // Ordering logic
  const handleSelectItem = (item: string) => {
    const newOrdered = [...orderedItems, item];
    setOrderedItems(newOrdered);
    setAvailableItems(prev => prev.filter(i => i !== item));

    // Save answer
    setAnswers(prev => ({
      ...prev,
      [activeQuestion.id]: newOrdered
    }));
  };

  const handleUnselectItem = (item: string) => {
    const newOrdered = orderedItems.filter(i => i !== item);
    setOrderedItems(newOrdered);
    setAvailableItems(prev => [...prev, item]);

    // Update saved answer
    setAnswers(prev => ({
      ...prev,
      [activeQuestion.id]: newOrdered
    }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      // Calculate final score
      let score = 0;
      for (const q of questions) {
        const ans = answers[q.id];
        
        if (q.type === 'multiple-choice' || q.type === 'fill-in-the-blanks') {
          if (ans === q.correctAnswer) {
            score++;
          }
        } else if (q.type === 'matching' && q.matchingPairs) {
          let correctPairs = true;
          if (!ans || Object.keys(ans).length !== q.matchingPairs.length) {
            correctPairs = false;
          } else {
            for (const pair of q.matchingPairs) {
              if (ans[pair.left] !== pair.right) {
                correctPairs = false;
                break;
              }
            }
          }
          if (correctPairs) score++;
        } else if (q.type === 'ordering' && q.orderItems) {
          let correctOrder = true;
          if (!ans || ans.length !== q.orderItems.length) {
            correctOrder = false;
          } else {
            for (let i = 0; i < q.orderItems.length; i++) {
              if (ans[i] !== q.orderItems[i]) {
                correctOrder = false;
                break;
              }
            }
          }
          if (correctOrder) score++;
        }
      }
      
      setCorrectCount(score);
      addTestLog(subjectId, score, questions.length);
      setIsCompleted(true);
    }
  };

  // Get current saved answer for this question
  const currentAnswer = answers[activeQuestion.id];
  const isQuestionAnswered = 
    activeQuestion.type === 'multiple-choice' || activeQuestion.type === 'fill-in-the-blanks'
      ? !!currentAnswer
      : activeQuestion.type === 'matching'
        ? !!currentAnswer && Object.keys(currentAnswer).length === (activeQuestion.matchingPairs?.length || 0)
        : activeQuestion.type === 'ordering'
          ? !!currentAnswer && currentAnswer.length === (activeQuestion.orderItems?.length || 0)
          : false;

  // Grade details
  const getExamResult = (score: number, total: number) => {
    const pct = Math.round((score / total) * 100);
    if (pct >= 80) return { title: 'MUMTAZ (CEMERLANG)', medal: '🥇', desc: 'Luar biasa! Anda berhak mendapat pangkat Johan Kelas. Teruskan prestasi cemerlang ini!', color: 'text-green-600 dark:text-green-400' };
    if (pct >= 60) return { title: 'JAYYID JIDDAN (SANGAT BAIK)', medal: '🥈', desc: 'Syabas! Keputusan yang sangat baik. Cuma sedikit sahaja lagi untuk mencapai Mumtaz!', color: 'text-teal-600 dark:text-teal-400' };
    if (pct >= 40) return { title: 'JAYYID (BAIK/LULUS)', medal: '🥉', desc: 'Bagus! Anda lulus dengan baik. Teruskan berlatih untuk mendapat keputusan yang lebih cemerlang.', color: 'text-yellow-600 dark:text-yellow-400' };
    return { title: 'HAZAN / PERLU USAHA', medal: '🎖️', desc: 'Keputusan belum memuaskan. Mari buat ulangkaji menggunakan kad imbasan dan cuba lagi ya!', color: 'text-red-600 dark:text-red-400' };
  };

  const examResult = getExamResult(correctCount, questions.length);

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      {/* Top Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Mod Ujian Rasmi
          </span>
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            Subjek: {compInfo?.subject.name || 'Syllabus KAFA'}
          </h2>
        </div>
        <button 
          onClick={() => {
            if (confirm('Adakah anda pasti mahu membatalkan ujian? Tiada markah akan direkodkan.')) {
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
              <span className="text-[10px] px-2 py-0.5 bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400 rounded-md font-bold uppercase">Ujian Tanpa Maklum Balas</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div 
                className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Question Card */}
          <div className="glass-panel p-6 rounded-3xl shadow-md mb-6 border border-slate-100 dark:border-slate-800/80">
            <span className="text-[10px] font-extrabold uppercase tracking-widest px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded-md">
              {activeQuestion.instruction}
            </span>
            <p className="text-base font-bold text-slate-800 dark:text-slate-100 mt-3 mb-6 leading-relaxed whitespace-pre-line">
              {activeQuestion.prompt}
            </p>

            {/* Multiple Choice */}
            {activeQuestion.type === 'multiple-choice' && activeQuestion.options && (
              <div className="flex flex-col gap-3">
                {activeQuestion.options.map((opt, i) => {
                  const isSel = currentAnswer === opt;
                  return (
                    <button
                      key={i}
                      onClick={() => handleSelectOption(opt)}
                      className={`w-full p-4 text-left font-medium rounded-xl border text-sm transition-all focus:outline-none ${
                        isSel 
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-md scale-[1.01]' 
                          : 'border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/10 hover:bg-slate-50 dark:hover:bg-slate-900/60'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Matching */}
            {activeQuestion.type === 'matching' && (
              <div>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  {/* Left Column */}
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-bold text-slate-400 mb-1 text-center">Jawi / Arab</span>
                    {shuffledLeft.map(leftItem => {
                      const isMatched = !!matches[leftItem];
                      const isSel = selectedLeft === leftItem;
                      
                      return (
                        <button
                          key={leftItem}
                          disabled={isMatched}
                          onClick={() => handleLeftClick(leftItem)}
                          className={`p-3 text-center border font-sans text-lg rounded-xl transition-all ${
                            isMatched 
                              ? 'bg-slate-100 dark:bg-slate-800 text-slate-300 border-slate-200 dark:border-slate-800 opacity-50' 
                              : isSel 
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-md scale-[1.01]' 
                                : 'bg-white/50 dark:bg-slate-900/30 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
                          }`}
                        >
                          {leftItem}
                        </button>
                      );
                    })}
                  </div>

                  {/* Right Column */}
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-bold text-slate-400 mb-1 text-center">Maksud</span>
                    {shuffledRight.map(rightItem => {
                      const isMatched = Object.values(matches).includes(rightItem);
                      
                      return (
                        <button
                          key={rightItem}
                          disabled={isMatched || !selectedLeft}
                          onClick={() => handleRightClick(rightItem)}
                          className={`p-3 text-center border text-xs font-medium rounded-xl transition-all ${
                            isMatched 
                              ? 'bg-slate-100 dark:bg-slate-800 text-slate-300 border-slate-200 dark:border-slate-800 opacity-50' 
                              : selectedLeft 
                                ? 'bg-indigo-50 dark:bg-indigo-950/20 border-indigo-300 animate-soft-pulse cursor-pointer hover:border-indigo-500' 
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
                      {Object.entries(matches).map(([left, right]) => (
                        <div 
                          key={left} 
                          className="flex justify-between items-center px-3 py-2 border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg text-xs font-semibold"
                        >
                          <span className="font-sans text-sm">{left} ➔ {right}</span>
                          <button 
                            onClick={() => removeMatch(left)}
                            className="text-slate-400 hover:text-red-500 text-sm font-bold"
                          >
                            ✕
                          </button>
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
                {/* Arranged Items */}
                <div className="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 min-h-[100px] mb-4">
                  <span className="text-[10px] font-bold text-slate-400 block mb-2">Susunan Jawapan Anda:</span>
                  {orderedItems.length === 0 ? (
                    <span className="text-xs text-slate-400 italic">Klik pilihan di bawah untuk menyusun...</span>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {orderedItems.map((item, idx) => (
                        <div
                          key={idx}
                          onClick={() => handleUnselectItem(item)}
                          className="flex items-center gap-3 px-3 py-2 border border-slate-150 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg text-xs font-semibold cursor-pointer select-none"
                        >
                          <span className="bg-indigo-600 text-white w-5 h-5 flex items-center justify-center rounded-full text-[10px] font-bold">
                            {idx + 1}
                          </span>
                          <span className="flex-1 whitespace-pre-wrap">{item}</span>
                          <span className="text-slate-300">✕</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Available Choices */}
                {availableItems.length > 0 && (
                  <div className="mb-4">
                    <span className="text-[10px] font-bold text-slate-400 block mb-2">Pilihan Sedia Ada:</span>
                    <div className="flex flex-col gap-2">
                      {availableItems.map(item => (
                        <button
                          key={item}
                          onClick={() => handleSelectItem(item)}
                          className="w-full text-left p-3 border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/30 rounded-lg text-xs font-medium hover:border-indigo-500 transition-all select-none whitespace-pre-wrap"
                        >
                          ➕ {item}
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
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold rounded-2xl shadow-md transition-all transform hover:scale-[1.01]"
          >
            {currentIndex === questions.length - 1 ? 'Hantar Ujian Uji Minda' : 'Seterusnya ➡️'}
          </button>
        </div>
      ) : (
        /* Test Complete Certificate Screen */
        <div className="glass-panel p-8 rounded-3xl shadow-lg text-center border-2 border-indigo-200 dark:border-indigo-900 bg-indigo-50/10">
          <div className="text-7xl mb-4 animate-bounce">{examResult.medal}</div>
          
          <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            Sijil Pencapaian Ujian
          </span>
          
          <h2 className="text-2xl font-black font-display text-slate-800 dark:text-slate-100 mt-2 mb-4 leading-normal">
            KEPUTUSAN: {examResult.title}
          </h2>

          <div className="max-w-md mx-auto bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 mb-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center border-r border-slate-100 dark:border-slate-800">
                <span className="text-xs text-slate-400 font-bold block">SOALAN BETUL</span>
                <span className="text-3xl font-extrabold text-slate-800 dark:text-slate-200 block mt-1">
                  {correctCount} / {questions.length}
                </span>
              </div>
              <div className="text-center">
                <span className="text-xs text-slate-400 font-bold block">SKOR MARKAH</span>
                <span className={`text-3xl font-extrabold block mt-1 ${examResult.color}`}>
                  {Math.round((correctCount / questions.length) * 100)}%
                </span>
              </div>
            </div>
            
            <p className="text-slate-500 dark:text-slate-400 text-xs mt-6 border-t border-slate-100 dark:border-slate-800 pt-4 leading-relaxed italic">
              "{examResult.desc}"
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-md transition-all transform hover:scale-[1.02]"
          >
            Selesai & Kembali
          </button>
        </div>
      )}
    </div>
  );
};
