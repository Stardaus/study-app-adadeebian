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

interface DashboardProps {
  onSelectSubject: (subjectId: string) => void;
  onSelectComponentPractice: (componentId: string, subjectId: string) => void;
  onNavigateToSync: () => void;
  onNavigateToProfileSelect: () => void;
}

const SUBJECT_THEMES: Record<string, { bg: string, border: string, text: string, progressColor: string, emoji: string }> = {
  'akhlak': {
    bg: 'bg-emerald-50 dark:bg-emerald-950/20',
    border: 'border-emerald-100 dark:border-emerald-900/30',
    text: 'text-emerald-700 dark:text-emerald-400',
    progressColor: 'bg-emerald-500',
    emoji: '🌸'
  },
  'bahasaArab': {
    bg: 'bg-violet-50 dark:bg-violet-950/20',
    border: 'border-violet-100 dark:border-violet-900/30',
    text: 'text-violet-700 dark:text-violet-400',
    progressColor: 'bg-violet-500',
    emoji: '🗣️'
  },
  'fiqah': {
    bg: 'bg-sky-50 dark:bg-sky-950/20',
    border: 'border-sky-100 dark:border-sky-900/30',
    text: 'text-sky-700 dark:text-sky-400',
    progressColor: 'bg-sky-500',
    emoji: '💧'
  },
  'hafazan': {
    bg: 'bg-amber-50 dark:bg-amber-950/20',
    border: 'border-amber-100 dark:border-amber-900/30',
    text: 'text-amber-700 dark:text-amber-400',
    progressColor: 'bg-amber-500',
    emoji: '📖'
  },
  'jawi': {
    bg: 'bg-rose-50 dark:bg-rose-950/20',
    border: 'border-rose-100 dark:border-rose-900/30',
    text: 'text-rose-700 dark:text-rose-400',
    progressColor: 'bg-rose-500',
    emoji: '✍️'
  },
  'tauhid': {
    bg: 'bg-indigo-50 dark:bg-indigo-950/20',
    border: 'border-indigo-100 dark:border-indigo-900/30',
    text: 'text-indigo-700 dark:text-indigo-400',
    progressColor: 'bg-indigo-500',
    emoji: '🌟'
  }
};

export const Dashboard: React.FC<DashboardProps> = ({ 
  onSelectSubject, 
  onSelectComponentPractice,
  onNavigateToSync, 
  onNavigateToProfileSelect 
}) => {
  const { currentProfile, logs, getSubjectMastery, getComponentMastery } = useAppState();

  if (!currentProfile) return null;

  // Calculate some stats
  const profileLogs = logs[currentProfile.id] || [];
  const totalPractices = profileLogs.filter(l => l.type === 'practice').length;
  const totalTests = profileLogs.filter(l => l.type === 'test').length;
  
  // Calculate average test score
  const tests = profileLogs.filter(l => l.type === 'test');
  const avgTestScore = tests.length > 0 
    ? Math.round(tests.reduce((sum, t) => sum + (t.correctQuestions / t.totalQuestions), 0) / tests.length * 100)
    : 0;

  // Find weak components (mastery < 80%) across all subjects
  const weakComponents: { id: string; title: string; subjectId: string; subjectName: string; mastery: number }[] = [];
  
  for (const subject of syllabus) {
    for (const lesson of subject.lessons) {
      for (const comp of lesson.components) {
        const mastery = getComponentMastery(comp.id);
        if (mastery < 80) {
          weakComponents.push({
            id: comp.id,
            title: comp.title,
            subjectId: subject.id,
            subjectName: subject.name,
            mastery
          });
        }
      }
    }
  }

  // Sort weak components ascending by mastery to prioritize the absolute weakest
  const topWeakComponents = [...weakComponents]
    .sort((a, b) => a.mastery - b.mastery)
    .slice(0, 3);

  // Get mastery level text and badge styling
  const getMasteryLevel = (score: number) => {
    if (score >= 80) return { label: 'Mumtaz (Cemerlang)', color: 'bg-green-100 text-green-800 dark:bg-green-950/30 dark:text-green-400' };
    if (score >= 40) return { label: 'Jayyid (Sederhana)', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950/30 dark:text-yellow-400' };
    return { label: 'Dhaif (Perlu Usaha)', color: 'bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-400' };
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Welcome Banner */}
      <div className="glass-panel p-6 rounded-3xl shadow-lg mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4 text-center md:text-left flex-col md:flex-row">
          <div className="text-6xl bg-teal-50 dark:bg-teal-950/30 p-3 rounded-2xl shadow-sm">{currentProfile.avatar}</div>
          <div>
            <h1 className="text-2xl font-bold font-display text-slate-800 dark:text-slate-100">
              Assalamualaikum, {currentProfile.name}! 👋
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
              Mari kita belajar bersungguh-sungguh hari ini untuk menjadi murid yang pintar!
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={onNavigateToSync}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/20 dark:hover:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 font-medium rounded-xl border border-indigo-100 dark:border-indigo-900/30 transition-all text-sm"
          >
            🔄 Penyelarasan P2P
          </button>
          <button 
            onClick={onNavigateToProfileSelect}
            className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium rounded-xl transition-all text-sm"
          >
            👤 Tukar Profil
          </button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="glass-panel p-4 rounded-2xl shadow-sm text-center">
          <div className="text-2xl font-bold text-teal-600 dark:text-teal-400">{totalPractices}</div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">Latihan Selesai</div>
        </div>
        <div className="glass-panel p-4 rounded-2xl shadow-sm text-center">
          <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">{totalTests}</div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">Ujian Diambil</div>
        </div>
        <div className="glass-panel p-4 rounded-2xl shadow-sm text-center">
          <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{avgTestScore}%</div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">Purata Ujian</div>
        </div>
      </div>

      {/* Weaknesses Section (Adaptive Learning Suggestion) */}
      {topWeakComponents.length > 0 && (
        <div className="glass-panel p-6 rounded-3xl shadow-sm mb-8 border border-amber-200 dark:border-amber-950/20 bg-amber-50/20 dark:bg-amber-950/5">
          <h2 className="text-lg font-bold font-display text-amber-800 dark:text-amber-400 flex items-center gap-2 mb-3">
            ⚠️ Cabaran Hari Ini (Syor Latihan Terarah)
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-xs mb-4">
            Kami mengesan bahagian ini perlu diulangkaji untuk mempertingkatkan penguasaan anda:
          </p>
          <div className="flex flex-col gap-3">
            {topWeakComponents.map(comp => (
              <div 
                key={comp.id}
                onClick={() => onSelectComponentPractice(comp.id, comp.subjectId)}
                className="flex items-center justify-between p-3 bg-white dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-800 rounded-xl cursor-pointer hover:shadow-sm transition-all"
              >
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">{comp.subjectName}</span>
                  <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm mt-0.5">{comp.title}</h3>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400 px-2 py-0.5 rounded-lg">
                    Penguasaan: {comp.mastery}%
                  </span>
                  <span className="text-lg">🎯 Latih</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Grid of Subjects */}
      <h2 className="text-xl font-bold font-display text-slate-800 dark:text-slate-200 mb-4">
        📚 Pilih Subjek Untuk Belajar
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {syllabus.map(subject => {
          const mastery = getSubjectMastery(subject.id);
          const theme = SUBJECT_THEMES[subject.id] || SUBJECT_THEMES['akhlak'];
          const level = getMasteryLevel(mastery);
          
          return (
            <div
              key={subject.id}
              onClick={() => onSelectSubject(subject.id)}
              className={`p-5 border ${theme.border} ${theme.bg} rounded-2xl hover:shadow-md cursor-pointer transition-all transform hover:scale-[1.01]`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className="text-3xl p-1 bg-white dark:bg-slate-900 rounded-xl shadow-sm">{theme.emoji}</span>
                  <div>
                    <h3 className={`font-bold font-display text-lg ${theme.text}`}>{subject.name}</h3>
                    <span className="text-slate-400 text-xs font-medium">Tahun 2</span>
                  </div>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${level.color}`}>
                  {level.label}
                </span>
              </div>

              {/* Progress Bar */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  <span>Purata Penguasaan</span>
                  <span>{mastery}%</span>
                </div>
                <div className="w-full bg-slate-200/60 dark:bg-slate-950/40 rounded-full h-2.5 overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${theme.progressColor} transition-all duration-500`}
                    style={{ width: `${mastery}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
