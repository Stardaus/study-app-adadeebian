import React from 'react';
import { useAppState } from '../context/AppContext';
import syllabusRaw from '../data/syllabus.json';

interface SyllabusComponent {
  id: string;
  componentNum: string;
  title: string;
  contentType: string;
}

interface SyllabusLesson {
  lessonNum: number;
  title: string;
  components: SyllabusComponent[];
}

interface SyllabusSubject {
  id: string;
  name: string;
  lessons: SyllabusLesson[];
}

const syllabus = syllabusRaw as SyllabusSubject[];

interface SubjectDetailProps {
  subjectId: string;
  onBack: () => void;
  onStartStudy: (componentId: string) => void;
  onStartPractice: (subjectId: string, adaptiveComponentId?: string) => void;
  onStartTest: (subjectId: string) => void;
}

const SUBJECT_THEMES: Record<string, { bg: string, border: string, text: string, buttonColor: string, emoji: string }> = {
  'akhlak': {
    bg: 'bg-emerald-50 dark:bg-emerald-950/20',
    border: 'border-emerald-200 dark:border-emerald-900/30',
    text: 'text-emerald-800 dark:text-emerald-400',
    buttonColor: 'bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500',
    emoji: '🌸'
  },
  'bahasaArab': {
    bg: 'bg-violet-50 dark:bg-violet-950/20',
    border: 'border-violet-200 dark:border-violet-900/30',
    text: 'text-violet-800 dark:text-violet-400',
    buttonColor: 'bg-violet-600 hover:bg-violet-700 focus:ring-violet-500',
    emoji: '🗣️'
  },
  'fiqah': {
    bg: 'bg-sky-50 dark:bg-sky-950/20',
    border: 'border-sky-200 dark:border-sky-900/30',
    text: 'text-sky-800 dark:text-sky-400',
    buttonColor: 'bg-sky-600 hover:bg-sky-700 focus:ring-sky-500',
    emoji: '💧'
  },
  'hafazan': {
    bg: 'bg-amber-50 dark:bg-amber-950/20',
    border: 'border-amber-200 dark:border-amber-900/30',
    text: 'text-amber-800 dark:text-amber-400',
    buttonColor: 'bg-amber-600 hover:bg-amber-700 focus:ring-amber-500',
    emoji: '📖'
  },
  'jawi': {
    bg: 'bg-rose-50 dark:bg-rose-950/20',
    border: 'border-rose-200 dark:border-rose-900/30',
    text: 'text-rose-800 dark:text-rose-400',
    buttonColor: 'bg-rose-600 hover:bg-rose-700 focus:ring-rose-500',
    emoji: '✍️'
  },
  'tauhid': {
    bg: 'bg-indigo-50 dark:bg-indigo-950/20',
    border: 'border-indigo-200 dark:border-indigo-900/30',
    text: 'text-indigo-800 dark:text-indigo-400',
    buttonColor: 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500',
    emoji: '🌟'
  }
};

export const SubjectDetail: React.FC<SubjectDetailProps> = ({
  subjectId,
  onBack,
  onStartStudy,
  onStartPractice,
  onStartTest
}) => {
  const { getSubjectMastery, getComponentMastery, getAdaptiveComponent } = useAppState();
  const subject = syllabus.find(s => s.id === subjectId);

  if (!subject) return null;

  const theme = SUBJECT_THEMES[subjectId] || SUBJECT_THEMES['akhlak'];
  const subjectMastery = getSubjectMastery(subjectId);

  // Check if there is an adaptive component to practice
  const adaptiveComponentId = getAdaptiveComponent(subjectId);

  const getMasteryColor = (score: number) => {
    if (score >= 80) return 'bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-900/20';
    if (score >= 40) return 'bg-yellow-100 dark:bg-yellow-950/30 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-900/20';
    return 'bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-900/20';
  };

  const getContentTypeEmoji = (type: string) => {
    switch (type.toLowerCase()) {
      case 'fakta': return '📚';
      case 'amalan': return '✅';
      case 'hafazan': return '🎤';
      case 'tatabahasa': return '✏️';
      default: return '📖';
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      {/* Back Button */}
      <button 
        onClick={onBack}
        className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-medium mb-6 transition-colors text-sm"
      >
        ⬅️ Kembali ke Menu Utama
      </button>

      {/* Hero Banner */}
      <div className={`p-6 border ${theme.border} ${theme.bg} rounded-3xl shadow-sm mb-6 flex flex-col sm:flex-row items-center justify-between gap-6`}>
        <div className="flex items-center gap-4 text-center sm:text-left flex-col sm:flex-row">
          <span className="text-6xl p-2 bg-white dark:bg-slate-900 rounded-2xl shadow-sm">{theme.emoji}</span>
          <div>
            <h1 className={`text-2xl font-bold font-display ${theme.text}`}>{subject.name}</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">Tahun 2 Islamic School (KAFA/UPKK)</p>
          </div>
        </div>
        <div className="text-center sm:text-right">
          <div className="text-3xl font-extrabold text-teal-600 dark:text-teal-400">{subjectMastery}%</div>
          <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-1">Purata Penguasaan</div>
        </div>
      </div>

      {/* Play Modes Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {/* Practice Mode (Adaptive) */}
        <div className="glass-panel p-5 rounded-2xl shadow-sm flex flex-col justify-between border border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              🎯 Mod Latihan (Adaptif)
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-xs mt-2 leading-relaxed">
              Mula latihan pintar di mana sistem akan memilih topik yang paling lemah secara automatik untuk mempertingkat skor penguasaan anda.
            </p>
          </div>
          <button 
            onClick={() => onStartPractice(subjectId, adaptiveComponentId || undefined)}
            className={`w-full py-3 text-white font-medium rounded-xl mt-4 shadow-md transition-all transform hover:scale-[1.02] ${theme.buttonColor}`}
          >
            Mula Latihan Pintar ⚡
          </button>
        </div>

        {/* Test Mode */}
        <div className="glass-panel p-5 rounded-2xl shadow-sm flex flex-col justify-between border border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              🏆 Mod Ujian Subjek
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-xs mt-2 leading-relaxed">
              Ambil ujian rasmi yang merangkumi semua topik dalam subjek ini. Uji minda anda dan dapatkan sijil pencapaian!
            </p>
          </div>
          <button 
            onClick={() => onStartTest(subjectId)}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl mt-4 shadow-md transition-all transform hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            Ambil Ujian 📝
          </button>
        </div>
      </div>

      {/* Curriculum Outline */}
      <h2 className="text-lg font-bold font-display text-slate-800 dark:text-slate-200 mb-4">
        📚 Senarai Pelajaran & Bahagian
      </h2>

      <div className="flex flex-col gap-6">
        {subject.lessons.map(lesson => (
          <div key={lesson.lessonNum} className="glass-panel p-5 rounded-2xl shadow-sm border border-slate-200/55 dark:border-slate-800/40">
            <h3 className="text-base font-bold text-teal-600 dark:text-teal-400 border-b border-slate-100 dark:border-slate-800/80 pb-2 mb-3">
              Pelajaran {lesson.lessonNum}: {lesson.title}
            </h3>
            
            <div className="flex flex-col gap-4">
              {lesson.components.map(comp => {
                const mastery = getComponentMastery(comp.id);
                return (
                  <div 
                    key={comp.id}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 rounded-xl hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-all border border-transparent hover:border-slate-100 dark:hover:border-slate-800/60"
                  >
                    <div className="flex gap-2.5 items-start">
                      <span className="text-base mt-0.5">{getContentTypeEmoji(comp.contentType)}</span>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-semibold text-slate-400">Bahagian {comp.componentNum}</span>
                          <span className="text-[10px] px-1.5 py-0.2 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-md font-bold uppercase tracking-wider">
                            {comp.contentType}
                          </span>
                        </div>
                        <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-sm mt-0.5">{comp.title}</h4>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 mt-3 sm:mt-0 justify-between sm:justify-end">
                      <div className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg border text-xs font-bold ${getMasteryColor(mastery)}`}>
                        <span>{mastery}%</span>
                        <span className="text-[10px] opacity-75">Kefahaman</span>
                      </div>
                      
                      <button
                        onClick={() => onStartStudy(comp.id)}
                        className={`px-4 py-1.5 text-xs text-white font-semibold rounded-lg shadow-sm transition-all transform hover:scale-[1.03] ${theme.buttonColor}`}
                      >
                        📖 Belajar
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
