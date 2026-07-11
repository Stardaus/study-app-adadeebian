import { useState, useEffect } from 'react';
import { useAppState } from './context/AppContext';
import { ProfileSelect } from './components/ProfileSelect';
import { Dashboard } from './components/Dashboard';
import { SubjectDetail } from './components/SubjectDetail';
import { StudyView } from './components/StudyView';
import { PracticeView } from './components/PracticeView';
import { TestView } from './components/TestView';
import { SyncView } from './components/SyncView';

function App() {
  const { currentProfile, loading } = useAppState();
  
  // Navigation State
  const [activeScreen, setActiveScreen] = useState<'dashboard' | 'subject-detail' | 'study' | 'practice' | 'test' | 'sync'>('dashboard');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(null);
  const [adaptivePracticeComponentId, setAdaptivePracticeComponentId] = useState<string | undefined>(undefined);

  // Dark/Light Mode Theme State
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

  // If loading local state, show simple loading screen
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#F8F9FA] dark:bg-[#0B0F19]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mb-4"></div>
        <span className="text-slate-500 dark:text-slate-400 font-semibold text-sm">Memuatkan data AdaDebian...</span>
      </div>
    );
  }

  // Force profile selection if no active profile exists
  if (!currentProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA] dark:bg-[#0B0F19]">
        <ProfileSelect />
      </div>
    );
  }

  // Handle selections
  const handleSelectSubject = (subjectId: string) => {
    setSelectedSubjectId(subjectId);
    setActiveScreen('subject-detail');
  };

  const handleSelectComponentPractice = (componentId: string, subjectId: string) => {
    setSelectedSubjectId(subjectId);
    setAdaptivePracticeComponentId(componentId);
    setActiveScreen('practice');
  };

  const handleStartStudy = (componentId: string) => {
    setSelectedComponentId(componentId);
    setActiveScreen('study');
  };

  const handleStartPractice = (subjectId: string, adaptiveId?: string) => {
    setSelectedSubjectId(subjectId);
    setAdaptivePracticeComponentId(adaptiveId);
    setActiveScreen('practice');
  };

  const handleStartTest = (subjectId: string) => {
    setSelectedSubjectId(subjectId);
    setActiveScreen('test');
  };

  // Render Screen
  const renderScreen = () => {
    switch (activeScreen) {
      case 'dashboard':
        return (
          <Dashboard 
            onSelectSubject={handleSelectSubject}
            onSelectComponentPractice={handleSelectComponentPractice}
            onNavigateToSync={() => setActiveScreen('sync')}
            onNavigateToProfileSelect={() => {}} // Not needed because header has direct profile switch
          />
        );
      case 'subject-detail':
        return selectedSubjectId ? (
          <SubjectDetail
            subjectId={selectedSubjectId}
            onBack={() => setActiveScreen('dashboard')}
            onStartStudy={handleStartStudy}
            onStartPractice={handleStartPractice}
            onStartTest={handleStartTest}
          />
        ) : null;
      case 'study':
        return selectedComponentId ? (
          <StudyView
            componentId={selectedComponentId}
            onClose={() => setActiveScreen('subject-detail')}
          />
        ) : null;
      case 'practice':
        return selectedSubjectId ? (
          <PracticeView
            subjectId={selectedSubjectId}
            adaptiveComponentId={adaptivePracticeComponentId}
            onClose={() => {
              setAdaptivePracticeComponentId(undefined);
              setActiveScreen('subject-detail');
            }}
          />
        ) : null;
      case 'test':
        return selectedSubjectId ? (
          <TestView
            subjectId={selectedSubjectId}
            onClose={() => setActiveScreen('subject-detail')}
          />
        ) : null;
      case 'sync':
        return (
          <SyncView
            onClose={() => setActiveScreen('dashboard')}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F8F9FA] dark:bg-[#0B0F19] transition-colors duration-200">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-[#0B0F19]/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-900/60 transition-colors duration-200">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            onClick={() => setActiveScreen('dashboard')}
            className="flex items-center gap-2 cursor-pointer"
          >
            <img src="./logo.jpg" alt="Logo" className="w-8 h-8 rounded-lg object-cover shadow-sm" />
            <span className="font-display font-bold text-lg text-teal-600 dark:text-teal-400">AdaDebian</span>
          </div>

          <div className="flex items-center gap-4">
            {/* Dark Mode Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 transition-all"
              aria-label="Tukar Tema"
            >
              {darkMode ? '☀️' : '🌙'}
            </button>

            {/* Profile Pill */}
            <div 
              onClick={() => { localStorage.removeItem('adadeebian_current_profile_id'); window.location.reload(); }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
              title="Tukar profil murid"
            >
              <span className="text-xl">{currentProfile.avatar}</span>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 max-w-[80px] truncate">{currentProfile.name}</span>
              <span className="text-[10px] text-slate-400">🔄</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 py-4">
        {renderScreen()}
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-[#0B0F19] border-t border-slate-100 dark:border-slate-900/60 py-6 transition-colors duration-200">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="text-xs font-bold text-teal-600/80 dark:text-teal-500/80 font-display">AdaDebian KAFA Tahun 2</p>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 leading-relaxed max-w-md mx-auto">
            Dibangunkan khusus untuk silabus pendidikan Islam Tahun 2 (KAFA/UPKK). Berjalan sepenuhnya secara luar talian (offline-first).
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
