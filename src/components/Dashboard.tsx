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

const SUBJECT_THEMES: Record<string, {
  gradient: string;
  border: string;
  text: string;
  progressColor: string;
  emoji: string;
  glow: string;
  badgeBg: string;
}> = {
  'akhlak': {
    gradient: 'from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/20',
    border: 'border-emerald-100/80 dark:border-emerald-900/30',
    text: 'text-emerald-700 dark:text-emerald-400',
    progressColor: 'from-emerald-400 to-teal-500',
    emoji: '🌸',
    glow: 'hover:shadow-emerald-100 dark:hover:shadow-emerald-950/30',
    badgeBg: 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300',
  },
  'bahasaArab': {
    gradient: 'from-violet-50 to-purple-50 dark:from-violet-950/30 dark:to-purple-950/20',
    border: 'border-violet-100/80 dark:border-violet-900/30',
    text: 'text-violet-700 dark:text-violet-400',
    progressColor: 'from-violet-400 to-purple-500',
    emoji: '🗣️',
    glow: 'hover:shadow-violet-100 dark:hover:shadow-violet-950/30',
    badgeBg: 'bg-violet-100 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300',
  },
  'fiqah': {
    gradient: 'from-sky-50 to-cyan-50 dark:from-sky-950/30 dark:to-cyan-950/20',
    border: 'border-sky-100/80 dark:border-sky-900/30',
    text: 'text-sky-700 dark:text-sky-400',
    progressColor: 'from-sky-400 to-cyan-500',
    emoji: '💧',
    glow: 'hover:shadow-sky-100 dark:hover:shadow-sky-950/30',
    badgeBg: 'bg-sky-100 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300',
  },
  'hafazan': {
    gradient: 'from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/20',
    border: 'border-amber-100/80 dark:border-amber-900/30',
    text: 'text-amber-700 dark:text-amber-400',
    progressColor: 'from-amber-400 to-orange-500',
    emoji: '📖',
    glow: 'hover:shadow-amber-100 dark:hover:shadow-amber-950/30',
    badgeBg: 'bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300',
  },
  'jawi': {
    gradient: 'from-rose-50 to-pink-50 dark:from-rose-950/30 dark:to-pink-950/20',
    border: 'border-rose-100/80 dark:border-rose-900/30',
    text: 'text-rose-700 dark:text-rose-400',
    progressColor: 'from-rose-400 to-pink-500',
    emoji: '✍️',
    glow: 'hover:shadow-rose-100 dark:hover:shadow-rose-950/30',
    badgeBg: 'bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300',
  },
  'tauhid': {
    gradient: 'from-indigo-50 to-blue-50 dark:from-indigo-950/30 dark:to-blue-950/20',
    border: 'border-indigo-100/80 dark:border-indigo-900/30',
    text: 'text-indigo-700 dark:text-indigo-400',
    progressColor: 'from-indigo-400 to-blue-500',
    emoji: '🌟',
    glow: 'hover:shadow-indigo-100 dark:hover:shadow-indigo-950/30',
    badgeBg: 'bg-indigo-100 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300',
  },
};

export const Dashboard: React.FC<DashboardProps> = ({ 
  onSelectSubject, 
  onSelectComponentPractice,
  onNavigateToSync,
}) => {
  const { currentProfile, logs, getSubjectMastery, getComponentMastery } = useAppState();

  if (!currentProfile) return null;

  const profileLogs = logs[currentProfile.id] || [];
  const totalPractices = profileLogs.filter(l => l.type === 'practice').length;
  const totalTests = profileLogs.filter(l => l.type === 'test').length;
  const tests = profileLogs.filter(l => l.type === 'test');
  const avgTestScore = tests.length > 0 
    ? Math.round(tests.reduce((sum, t) => sum + (t.correctQuestions / t.totalQuestions), 0) / tests.length * 100)
    : 0;

  // Weak components
  const weakComponents: { id: string; title: string; subjectId: string; subjectName: string; mastery: number }[] = [];
  for (const subject of syllabus) {
    for (const lesson of subject.lessons) {
      for (const comp of lesson.components) {
        const mastery = getComponentMastery(comp.id);
        if (mastery < 80) {
          weakComponents.push({ id: comp.id, title: comp.title, subjectId: subject.id, subjectName: subject.name, mastery });
        }
      }
    }
  }
  const topWeakComponents = [...weakComponents].sort((a, b) => a.mastery - b.mastery).slice(0, 3);

  const getMasteryLevel = (score: number) => {
    if (score >= 80) return { label: 'Mumtaz', dot: 'bg-green-500', color: 'text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-950/30' };
    if (score >= 40) return { label: 'Jayyid', dot: 'bg-amber-400', color: 'text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30' };
    return { label: 'Dhaif', dot: 'bg-red-400', color: 'text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30' };
  };

  const isNewUser = totalPractices === 0 && totalTests === 0;

  // Greeting based on time
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Selamat Pagi' : hour < 17 ? 'Selamat Tengah Hari' : hour < 20 ? 'Selamat Petang' : 'Selamat Malam';

  return (
    <div className="max-w-4xl mx-auto px-4 pt-5 pb-8">

      {/* Welcome Banner */}
      <div className="relative overflow-hidden glass-panel p-5 rounded-3xl mb-6 animate-fade-slide-in"
        style={{ background: 'linear-gradient(135deg, rgba(13,148,136,0.08) 0%, rgba(99,102,241,0.06) 100%)' }}
      >
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-100 to-indigo-100 dark:from-teal-900/40 dark:to-indigo-900/40 flex items-center justify-center text-3xl shadow-sm">
              {currentProfile.avatar}
            </div>
            {!isNewUser && (
              <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-green-400 border-2 border-white dark:border-slate-900 animate-soft-pulse" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-teal-600/70 dark:text-teal-400/70 mb-0.5">{greeting}!</p>
            <h1 className="text-xl font-bold font-display text-slate-800 dark:text-slate-100 truncate">
              {currentProfile.name} 👋
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
              {isNewUser 
                ? 'Selamat datang! Pilih subjek untuk mula belajar.' 
                : 'Teruskan usaha yang baik! Kamu boleh!'}
            </p>
          </div>
          <button 
            onClick={onNavigateToSync}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-white/60 dark:bg-white/5 hover:bg-white/90 dark:hover:bg-white/10 text-indigo-600 dark:text-indigo-400 font-semibold rounded-xl border border-indigo-100/80 dark:border-indigo-900/30 transition-all text-xs shrink-0"
          >
            🔄 Selaras
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-3 mb-6 animate-slide-up delay-100">
        {[
          { value: totalPractices, label: 'Latihan', emoji: '🎯', color: 'text-teal-600 dark:text-teal-400' },
          { value: totalTests, label: 'Ujian', emoji: '📝', color: 'text-amber-600 dark:text-amber-400' },
          { value: `${avgTestScore}%`, label: 'Purata Ujian', emoji: '⭐', color: 'text-indigo-600 dark:text-indigo-400' },
        ].map((stat, i) => (
          <div key={i} className="glass-panel p-3 rounded-2xl text-center group hover:shadow-md transition-all duration-200">
            <div className="text-lg mb-0.5">{stat.emoji}</div>
            <div className={`text-xl font-bold font-display ${stat.color}`}>{stat.value}</div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500 font-medium mt-0.5">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Adaptive Challenges */}
      {topWeakComponents.length > 0 && (
        <div className="glass-panel rounded-3xl p-5 mb-6 border border-amber-200/60 dark:border-amber-900/20 animate-slide-up delay-200"
          style={{ background: 'linear-gradient(135deg, rgba(251,191,36,0.05) 0%, rgba(249,115,22,0.04) 100%)' }}
        >
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold font-display text-amber-700 dark:text-amber-400 flex items-center gap-2">
              ⚡ Cabaran Hari Ini
            </h2>
            <span className="text-[10px] font-semibold text-amber-600/70 dark:text-amber-500/70 bg-amber-50 dark:bg-amber-950/20 px-2 py-0.5 rounded-full border border-amber-100 dark:border-amber-900/30">
              Syor Pintar
            </span>
          </div>
          <div className="flex flex-col gap-2">
            {topWeakComponents.map((comp, i) => (
              <button 
                key={comp.id}
                onClick={() => onSelectComponentPractice(comp.id, comp.subjectId)}
                className="flex items-center justify-between p-3 bg-white/80 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 hover:border-amber-300 dark:hover:border-amber-800 rounded-2xl cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm text-left w-full group animate-slide-up"
                style={{ animationDelay: `${0.25 + i * 0.08}s` }}
              >
                <div className="min-w-0 flex-1 mr-3">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">{comp.subjectName}</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 text-sm mt-0.5 truncate">{comp.title}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex items-center gap-1">
                    <div className={`w-1.5 h-1.5 rounded-full ${comp.mastery < 40 ? 'bg-red-400' : 'bg-amber-400'}`} />
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{comp.mastery}%</span>
                  </div>
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 px-2.5 py-1 rounded-xl border border-amber-100 dark:border-amber-900/30 group-hover:bg-amber-100 dark:group-hover:bg-amber-950/50 transition-colors">
                    Latih →
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* New User empty state */}
      {isNewUser && (
        <div className="glass-panel p-5 rounded-3xl mb-6 text-center border border-dashed border-teal-200 dark:border-teal-900/40 animate-slide-up delay-200">
          <div className="text-4xl mb-3">🚀</div>
          <h3 className="font-bold font-display text-teal-700 dark:text-teal-400 mb-1">Mula Perjalanan Belajarmu!</h3>
          <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed max-w-xs mx-auto">
            Pilih mana-mana subjek di bawah dan mula latihan. Sistem akan menjejaki kemajuan kamu secara automatik.
          </p>
        </div>
      )}

      {/* Subjects Grid */}
      <div className="mb-4 flex items-center justify-between animate-slide-up delay-300">
        <h2 className="text-base font-bold font-display text-slate-800 dark:text-slate-200">
          📚 Pilih Subjek
        </h2>
        <span className="text-xs text-slate-400 font-medium">{syllabus.length} subjek</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {syllabus.map((subject, i) => {
          const mastery = getSubjectMastery(subject.id);
          const theme = SUBJECT_THEMES[subject.id] || SUBJECT_THEMES['akhlak'];
          const level = getMasteryLevel(mastery);
          const totalComponents = subject.lessons.reduce((acc, l) => acc + l.components.length, 0);
          
          return (
            <button
              key={subject.id}
              onClick={() => onSelectSubject(subject.id)}
              className={`subject-card text-left p-4 border bg-gradient-to-br ${theme.gradient} ${theme.border} rounded-2xl cursor-pointer shadow-sm ${theme.glow} animate-slide-up`}
              style={{ animationDelay: `${0.35 + i * 0.06}s` }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 bg-white dark:bg-slate-900 rounded-2xl flex items-center justify-center text-2xl shadow-sm shrink-0">
                    {theme.emoji}
                  </div>
                  <div className="min-w-0">
                    <h3 className={`font-bold font-display text-base ${theme.text} leading-tight`}>{subject.name}</h3>
                    <span className="text-[10px] text-slate-400 font-medium">{totalComponents} bahagian</span>
                  </div>
                </div>
                <div className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${level.color} shrink-0`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${level.dot}`} />
                  {level.label}
                </div>
              </div>

              {/* Progress Bar */}
              <div>
                <div className="flex justify-between text-[10px] font-semibold text-slate-400 mb-1.5">
                  <span>Penguasaan</span>
                  <span className={`font-bold ${theme.text}`}>{mastery}%</span>
                </div>
                <div className="w-full bg-white/60 dark:bg-black/20 rounded-full h-2 overflow-hidden">
                  <div 
                    className={`h-full rounded-full bg-gradient-to-r ${theme.progressColor} progress-bar-fill transition-all duration-700`}
                    style={{ width: `${mastery}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
