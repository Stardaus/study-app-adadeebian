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

const SUBJECT_THEMES: Record<string, { 
  gradient: string; border: string; text: string;
  buttonStyle: string; emoji: string; badgeBg: string;
  headerGradient: string;
}> = {
  'akhlak': {
    gradient: 'from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/20',
    border: 'border-emerald-200/70 dark:border-emerald-900/30',
    text: 'text-emerald-700 dark:text-emerald-400',
    buttonStyle: 'from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700',
    emoji: '🌸',
    badgeBg: 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300',
    headerGradient: 'from-emerald-500 to-teal-600',
  },
  'bahasaArab': {
    gradient: 'from-violet-50 to-purple-50 dark:from-violet-950/30 dark:to-purple-950/20',
    border: 'border-violet-200/70 dark:border-violet-900/30',
    text: 'text-violet-700 dark:text-violet-400',
    buttonStyle: 'from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700',
    emoji: '🗣️',
    badgeBg: 'bg-violet-100 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300',
    headerGradient: 'from-violet-500 to-purple-600',
  },
  'fiqah': {
    gradient: 'from-sky-50 to-cyan-50 dark:from-sky-950/30 dark:to-cyan-950/20',
    border: 'border-sky-200/70 dark:border-sky-900/30',
    text: 'text-sky-700 dark:text-sky-400',
    buttonStyle: 'from-sky-500 to-cyan-600 hover:from-sky-600 hover:to-cyan-700',
    emoji: '💧',
    badgeBg: 'bg-sky-100 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300',
    headerGradient: 'from-sky-500 to-cyan-600',
  },
  'hafazan': {
    gradient: 'from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/20',
    border: 'border-amber-200/70 dark:border-amber-900/30',
    text: 'text-amber-700 dark:text-amber-400',
    buttonStyle: 'from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700',
    emoji: '📖',
    badgeBg: 'bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300',
    headerGradient: 'from-amber-500 to-orange-600',
  },
  'jawi': {
    gradient: 'from-rose-50 to-pink-50 dark:from-rose-950/30 dark:to-pink-950/20',
    border: 'border-rose-200/70 dark:border-rose-900/30',
    text: 'text-rose-700 dark:text-rose-400',
    buttonStyle: 'from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700',
    emoji: '✍️',
    badgeBg: 'bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300',
    headerGradient: 'from-rose-500 to-pink-600',
  },
  'tauhid': {
    gradient: 'from-indigo-50 to-blue-50 dark:from-indigo-950/30 dark:to-blue-950/20',
    border: 'border-indigo-200/70 dark:border-indigo-900/30',
    text: 'text-indigo-700 dark:text-indigo-400',
    buttonStyle: 'from-indigo-500 to-blue-600 hover:from-indigo-600 hover:to-blue-700',
    emoji: '🌟',
    badgeBg: 'bg-indigo-100 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300',
    headerGradient: 'from-indigo-500 to-blue-600',
  },
};

export const SubjectDetail: React.FC<SubjectDetailProps> = ({
  subjectId,
  onBack,
  onStartStudy,
  onStartPractice,
  onStartTest,
}) => {
  const { getSubjectMastery, getComponentMastery, getAdaptiveComponent } = useAppState();
  const subject = syllabus.find(s => s.id === subjectId);
  if (!subject) return null;

  const theme = SUBJECT_THEMES[subjectId] || SUBJECT_THEMES['akhlak'];
  const subjectMastery = getSubjectMastery(subjectId);
  const adaptiveComponentId = getAdaptiveComponent(subjectId);
  const totalComponents = subject.lessons.reduce((acc, l) => acc + l.components.length, 0);

  const getMasteryStyle = (score: number) => {
    if (score >= 80) return { bar: 'from-green-400 to-emerald-500', label: 'Mumtaz', badge: 'text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-950/30 border-green-100 dark:border-green-900/30' };
    if (score >= 40) return { bar: 'from-amber-400 to-orange-500', label: 'Jayyid', badge: 'text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 border-amber-100 dark:border-amber-900/30' };
    return { bar: 'from-red-400 to-rose-500', label: 'Dhaif', badge: 'text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border-red-100 dark:border-red-900/30' };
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

  const masteryStyle = getMasteryStyle(subjectMastery);

  return (
    <div className="max-w-3xl mx-auto px-4 pt-4 pb-8 animate-fade-slide-in">
      {/* Back Button */}
      <button 
        onClick={onBack}
        className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 font-semibold mb-5 transition-colors text-sm group"
      >
        <span className="group-hover:-translate-x-1 transition-transform duration-150 inline-block">←</span>
        Kembali
      </button>

      {/* Hero Banner */}
      <div className={`relative overflow-hidden p-5 rounded-3xl shadow-sm mb-5 border ${theme.border} bg-gradient-to-br ${theme.gradient} animate-scale-in`}>
        {/* Decorative circle */}
        <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full opacity-10"
          style={{ background: `linear-gradient(135deg, var(--tw-gradient-stops))` }}
        />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white dark:bg-slate-900 rounded-2xl flex items-center justify-center text-3xl shadow-sm">
              {theme.emoji}
            </div>
            <div>
              <h1 className={`text-xl font-bold font-display ${theme.text} leading-tight`}>{subject.name}</h1>
              <p className="text-slate-400 text-xs mt-0.5">Tahun 2 · {totalComponents} bahagian</p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className={`text-3xl font-extrabold font-display ${theme.text}`}>{subjectMastery}%</div>
            <div className="text-[10px] text-slate-400 font-semibold mt-0.5">Penguasaan</div>
          </div>
        </div>
        {/* Progress bar */}
        <div className="mt-4">
          <div className="w-full bg-white/40 dark:bg-black/20 rounded-full h-2 overflow-hidden">
            <div 
              className={`h-full rounded-full bg-gradient-to-r ${masteryStyle.bar} progress-bar-fill`}
              style={{ width: `${subjectMastery}%` }}
            />
          </div>
        </div>
      </div>

      {/* Action Modes */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <button 
          onClick={() => onStartPractice(subjectId, adaptiveComponentId || undefined)}
          className="glass-panel p-4 rounded-2xl border border-slate-100 dark:border-slate-800 text-left hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group animate-slide-up delay-100"
        >
          <div className="text-2xl mb-2 group-hover:scale-110 transition-transform duration-200">⚡</div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-1">Latihan Pintar</h3>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed">Sistem pilih topik paling lemah untuk kamu latih</p>
          <div className={`mt-3 w-full py-2 rounded-xl text-white text-xs font-bold text-center bg-gradient-to-r ${theme.buttonStyle} shadow-sm transition-all active:scale-95`}>
            Mula Latihan →
          </div>
        </button>

        <button
          onClick={() => onStartTest(subjectId)}
          className="glass-panel p-4 rounded-2xl border border-slate-100 dark:border-slate-800 text-left hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group animate-slide-up delay-150"
        >
          <div className="text-2xl mb-2 group-hover:scale-110 transition-transform duration-200">🏆</div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-1">Ujian Subjek</h3>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed">Ambil ujian penuh semua topik dalam subjek ini</p>
          <div className="mt-3 w-full py-2 rounded-xl text-white text-xs font-bold text-center bg-gradient-to-r from-indigo-500 to-violet-600 shadow-sm transition-all active:scale-95">
            Ambil Ujian →
          </div>
        </button>
      </div>

      {/* Lesson & Components List */}
      <h2 className="text-base font-bold font-display text-slate-800 dark:text-slate-200 mb-3 animate-slide-up delay-200">
        📋 Senarai Pelajaran
      </h2>

      <div className="flex flex-col gap-3">
        {subject.lessons.map((lesson, li) => (
          <div
            key={lesson.lessonNum}
            className="glass-panel rounded-2xl border border-slate-200/50 dark:border-slate-800/40 overflow-hidden animate-slide-up"
            style={{ animationDelay: `${0.25 + li * 0.07}s` }}
          >
            {/* Lesson header */}
            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800/60 flex items-center gap-3">
              <div className={`w-7 h-7 rounded-xl bg-gradient-to-br ${theme.buttonStyle} flex items-center justify-center text-white text-xs font-bold shadow-sm shrink-0`}>
                {lesson.lessonNum}
              </div>
              <h3 className="font-bold text-slate-700 dark:text-slate-300 text-sm flex-1 min-w-0 truncate">
                {lesson.title}
              </h3>
            </div>
            
            <div className="divide-y divide-slate-50 dark:divide-slate-800/40">
              {lesson.components.map(comp => {
                const mastery = getComponentMastery(comp.id);
                const ms = getMasteryStyle(mastery);
                return (
                  <div 
                    key={comp.id}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50/70 dark:hover:bg-slate-900/30 transition-colors"
                  >
                    <span className="text-base shrink-0">{getContentTypeEmoji(comp.contentType)}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-800 dark:text-slate-200 text-sm truncate">{comp.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex-1 bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden max-w-[80px]">
                          <div 
                            className={`h-full rounded-full bg-gradient-to-r ${ms.bar}`}
                            style={{ width: `${mastery}%` }}
                          />
                        </div>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${ms.badge}`}>
                          {mastery}%
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => onStartStudy(comp.id)}
                      className={`px-3 py-1.5 text-xs text-white font-bold rounded-xl bg-gradient-to-r ${theme.buttonStyle} shadow-sm transition-all active:scale-95 hover:shadow-md shrink-0`}
                    >
                      📖 Belajar
                    </button>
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
