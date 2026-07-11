import { useState, useEffect } from 'react';
import { useAppState } from './context/AppContext';
import { ProfileSelect } from './components/ProfileSelect';
import { Dashboard } from './components/Dashboard';
import { SubjectDetail } from './components/SubjectDetail';
import { StudyView } from './components/StudyView';
import { PracticeView } from './components/PracticeView';
import { TestView } from './components/TestView';
import { SyncView } from './components/SyncView';

type Screen = 'dashboard' | 'subject-detail' | 'study' | 'practice' | 'test' | 'sync';

function App() {
  const { currentProfile, loading } = useAppState();
  
  const [activeScreen, setActiveScreen] = useState<Screen>('dashboard');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(null);
  const [adaptivePracticeComponentId, setAdaptivePracticeComponentId] = useState<string | undefined>(undefined);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Dark/Light Mode
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('adadeebian_theme') === 'dark' || 
      (!localStorage.getItem('adadeebian_theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('adadeebian_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('adadeebian_theme', 'light');
    }
  }, [darkMode]);

  // Animated screen transition
  const navigateTo = (screen: Screen) => {
    if (screen === activeScreen) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setActiveScreen(screen);
      setIsTransitioning(false);
    }, 200);
  };



  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#F8FAFB] dark:bg-[#060D1A]">
        <div className="relative mb-6">
          <div className="w-16 h-16 rounded-3xl overflow-hidden shadow-xl animate-soft-pulse">
            <img src="./logo.jpg" alt="Logo" className="w-full h-full object-cover" />
          </div>
          <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white dark:border-slate-900 bg-teal-500 animate-ping" />
        </div>
        <p className="text-slate-500 dark:text-slate-400 font-semibold text-sm animate-pulse">Memuatkan AdaDebian…</p>
      </div>
    );
  }

  if (!currentProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center hero-gradient">
        <ProfileSelect />
      </div>
    );
  }

  const handleSelectSubject = (subjectId: string) => {
    setSelectedSubjectId(subjectId);
    navigateTo('subject-detail');
  };

  const handleSelectComponentPractice = (componentId: string, subjectId: string) => {
    setSelectedSubjectId(subjectId);
    setAdaptivePracticeComponentId(componentId);
    navigateTo('practice');
  };

  const handleStartStudy = (componentId: string) => {
    setSelectedComponentId(componentId);
    navigateTo('study');
  };

  const handleStartPractice = (subjectId: string, adaptiveId?: string) => {
    setSelectedSubjectId(subjectId);
    setAdaptivePracticeComponentId(adaptiveId);
    navigateTo('practice');
  };

  const handleStartTest = (subjectId: string) => {
    setSelectedSubjectId(subjectId);
    navigateTo('test');
  };

  const handleBack = (screen: Screen) => {
    navigateTo(screen);
  };

  const renderScreen = () => {
    switch (activeScreen) {
      case 'dashboard':
        return (
          <Dashboard 
            onSelectSubject={handleSelectSubject}
            onSelectComponentPractice={handleSelectComponentPractice}
            onNavigateToSync={() => navigateTo('sync')}
            onNavigateToProfileSelect={() => {}}
          />
        );
      case 'subject-detail':
        return selectedSubjectId ? (
          <SubjectDetail
            subjectId={selectedSubjectId}
            onBack={() => handleBack('dashboard')}
            onStartStudy={handleStartStudy}
            onStartPractice={handleStartPractice}
            onStartTest={handleStartTest}
          />
        ) : null;
      case 'study':
        return selectedComponentId ? (
          <StudyView
            componentId={selectedComponentId}
            onClose={() => handleBack('subject-detail')}
          />
        ) : null;
      case 'practice':
        return selectedSubjectId ? (
          <PracticeView
            subjectId={selectedSubjectId}
            adaptiveComponentId={adaptivePracticeComponentId}
            onClose={() => {
              setAdaptivePracticeComponentId(undefined);
              handleBack('subject-detail');
            }}
          />
        ) : null;
      case 'test':
        return selectedSubjectId ? (
          <TestView
            subjectId={selectedSubjectId}
            onClose={() => handleBack('subject-detail')}
          />
        ) : null;
      case 'sync':
        return (
          <SyncView
            onClose={() => handleBack('dashboard')}
          />
        );
      default:
        return null;
    }
  };

  // Breadcrumb labels
  const screenLabels: Record<Screen, string> = {
    'dashboard': 'Utama',
    'subject-detail': 'Subjek',
    'study': 'Belajar',
    'practice': 'Latihan',
    'test': 'Ujian',
    'sync': 'Penyegerakan',
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFB] dark:bg-[#060D1A] transition-colors duration-300">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-[#060D1A]/90 backdrop-blur-xl border-b border-slate-100/80 dark:border-white/5 transition-colors duration-300">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          {/* Logo + Breadcrumb */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div 
              onClick={() => navigateTo('dashboard')}
              className="flex items-center gap-2 cursor-pointer group shrink-0"
            >
              <div className="w-8 h-8 rounded-xl overflow-hidden shadow-sm group-hover:shadow-md transition-shadow">
                <img src="./logo.jpg" alt="Logo" className="w-full h-full object-cover" />
              </div>
              <span className="font-display font-bold text-base text-teal-600 dark:text-teal-400 group-hover:text-teal-500 transition-colors">
                AdaDebian
              </span>
            </div>
            {activeScreen !== 'dashboard' && (
              <div className="flex items-center gap-1 text-slate-400 text-xs animate-fade-slide-in min-w-0">
                <span className="hidden sm:block">/</span>
                <span className="font-medium text-slate-600 dark:text-slate-300 truncate hidden sm:block">
                  {screenLabels[activeScreen]}
                </span>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Dark Mode Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-white/5 dark:hover:bg-white/10 border border-slate-100 dark:border-white/8 text-slate-600 dark:text-slate-300 transition-all duration-200 active:scale-90"
              aria-label="Tukar Tema"
            >
              <span className="text-sm">{darkMode ? '☀️' : '🌙'}</span>
            </button>

            {/* Profile Pill */}
            <div 
              onClick={() => { localStorage.removeItem('adadeebian_current_profile_id'); window.location.reload(); }}
              className="flex items-center gap-1.5 pl-1.5 pr-3 py-1 rounded-full bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/8 cursor-pointer hover:bg-slate-100 dark:hover:bg-white/10 transition-all duration-200 active:scale-95"
              title="Tukar profil murid"
            >
              <div className="w-6 h-6 rounded-full bg-teal-100 dark:bg-teal-900/40 flex items-center justify-center text-sm leading-none">
                {currentProfile.avatar}
              </div>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 max-w-[64px] truncate">
                {currentProfile.name}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content with transition */}
      <main
        className={`flex-1 pb-6 transition-all duration-200 ${
          isTransitioning ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'
        }`}
      >
        {renderScreen()}
      </main>

      {/* Bottom Nav (Mobile) */}
      {activeScreen === 'dashboard' && (
        <nav className="sticky bottom-0 z-30 sm:hidden bg-white/90 dark:bg-[#060D1A]/95 backdrop-blur-xl border-t border-slate-100 dark:border-white/5 safe-bottom">
          <div className="flex justify-around items-center h-14 px-4">
            <button 
              onClick={() => navigateTo('dashboard')}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all duration-200 ${
                activeScreen === 'dashboard'
                  ? 'text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/30'
                  : 'text-slate-400 dark:text-slate-500 hover:text-slate-600'
              }`}
            >
              <span className="text-lg">🏠</span>
              <span className="text-[10px] font-semibold">Utama</span>
            </button>
            <button 
              onClick={() => navigateTo('sync')}
              className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-slate-400 dark:text-slate-500 hover:text-slate-600 transition-all duration-200"
            >
              <span className="text-lg">🔄</span>
              <span className="text-[10px] font-semibold">Selaras</span>
            </button>
            <button 
              onClick={() => { localStorage.removeItem('adadeebian_current_profile_id'); window.location.reload(); }}
              className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-slate-400 dark:text-slate-500 hover:text-slate-600 transition-all duration-200"
            >
              <span className="text-lg">👤</span>
              <span className="text-[10px] font-semibold">Profil</span>
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}

export default App;
