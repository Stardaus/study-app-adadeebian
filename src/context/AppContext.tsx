import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  compressData, 
  decompressData, 
  mergeSyncData 
} from '../utils/syncEngine';
import type { StudentProfile, ActivityLogEntry } from '../utils/syncEngine';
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

interface AppContextProps {
  profiles: StudentProfile[];
  currentProfile: StudentProfile | null;
  logs: Record<string, ActivityLogEntry[]>;
  loading: boolean;
  createProfile: (name: string, avatar: string) => string;
  deleteProfile: (id: string) => void;
  selectProfile: (id: string) => void;
  addPracticeLog: (subjectId: string, componentId: string, correct: number, total: number) => void;
  addTestLog: (subjectId: string, correct: number, total: number) => void;
  getComponentMastery: (componentId: string) => number;
  getSubjectMastery: (subjectId: string) => number;
  getAdaptiveComponent: (subjectId: string) => string | null;
  getSyncString: () => string;
  mergeSyncString: (payload: string) => boolean;
  clearAllData: () => void;
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profiles, setProfiles] = useState<StudentProfile[]>([]);
  const [currentProfileId, setCurrentProfileId] = useState<string | null>(null);
  const [logs, setLogs] = useState<Record<string, ActivityLogEntry[]>>({});
  const [loading, setLoading] = useState(true);

  // Load from local storage on mount
  useEffect(() => {
    try {
      const storedProfiles = localStorage.getItem('adadeebian_profiles');
      const storedCurrentId = localStorage.getItem('adadeebian_current_profile_id');
      const storedLogs = localStorage.getItem('adadeebian_logs');

      if (storedProfiles) {
        setProfiles(JSON.parse(storedProfiles));
      }
      if (storedCurrentId) {
        setCurrentProfileId(storedCurrentId);
      }
      if (storedLogs) {
        setLogs(JSON.parse(storedLogs));
      }
    } catch (e) {
      console.error('Failed to load state from localStorage:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  // Save profiles, currentProfileId, and logs whenever they change
  useEffect(() => {
    if (loading) return;
    localStorage.setItem('adadeebian_profiles', JSON.stringify(profiles));
    if (currentProfileId) {
      localStorage.setItem('adadeebian_current_profile_id', currentProfileId);
    } else {
      localStorage.removeItem('adadeebian_current_profile_id');
    }
    localStorage.setItem('adadeebian_logs', JSON.stringify(logs));
  }, [profiles, currentProfileId, logs, loading]);

  const currentProfile = profiles.find(p => p.id === currentProfileId) || null;

  const createProfile = (name: string, avatar: string): string => {
    const id = 'p-' + Math.random().toString(36).substring(2, 9) + '-' + Date.now();
    const newProfile: StudentProfile = {
      id,
      name,
      avatar,
      createdAt: Date.now()
    };
    setProfiles(prev => [...prev, newProfile]);
    setLogs(prev => ({
      ...prev,
      [id]: []
    }));
    setCurrentProfileId(id);
    return id;
  };

  const deleteProfile = (id: string) => {
    setProfiles(prev => prev.filter(p => p.id !== id));
    setLogs(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    if (currentProfileId === id) {
      const remaining = profiles.filter(p => p.id !== id);
      setCurrentProfileId(remaining.length > 0 ? remaining[0].id : null);
    }
  };

  const selectProfile = (id: string) => {
    setCurrentProfileId(id);
  };

  const addPracticeLog = (subjectId: string, componentId: string, correct: number, total: number) => {
    if (!currentProfileId) return;
    const timestamp = Date.now();
    const newEntry: ActivityLogEntry = {
      id: `${timestamp}-practice-${subjectId}-${componentId}`,
      timestamp,
      type: 'practice',
      subjectId,
      componentId,
      correctQuestions: correct,
      totalQuestions: total
    };
    setLogs(prev => ({
      ...prev,
      [currentProfileId]: [...(prev[currentProfileId] || []), newEntry]
    }));
  };

  const addTestLog = (subjectId: string, correct: number, total: number) => {
    if (!currentProfileId) return;
    const timestamp = Date.now();
    const newEntry: ActivityLogEntry = {
      id: `${timestamp}-test-${subjectId}-all`,
      timestamp,
      type: 'test',
      subjectId,
      correctQuestions: correct,
      totalQuestions: total
    };
    setLogs(prev => ({
      ...prev,
      [currentProfileId]: [...(prev[currentProfileId] || []), newEntry]
    }));
  };

  /**
   * Calculates component mastery based on practice history.
   * Uses the average score of the last 3 practices. If no practices, returns 0.
   */
  const getComponentMastery = (componentId: string): number => {
    if (!currentProfileId) return 0;
    const pLogs = logs[currentProfileId] || [];
    const compPractices = pLogs.filter(l => l.type === 'practice' && l.componentId === componentId);
    
    if (compPractices.length === 0) return 0;
    
    // Sort descending by timestamp to get latest practices first
    const sorted = [...compPractices].sort((a, b) => b.timestamp - a.timestamp);
    const latest = sorted.slice(0, 3);
    const totalScore = latest.reduce((sum, item) => sum + (item.correctQuestions / item.totalQuestions), 0);
    
    return Math.round((totalScore / latest.length) * 100);
  };

  /**
   * Calculates subject mastery as the average of all its component masteries.
   */
  const getSubjectMastery = (subjectId: string): number => {
    const subject = syllabus.find(s => s.id === subjectId);
    if (!subject) return 0;
    
    let totalMastery = 0;
    let componentCount = 0;
    
    for (const lesson of subject.lessons) {
      for (const comp of lesson.components) {
        totalMastery += getComponentMastery(comp.id);
        componentCount++;
      }
    }
    
    return componentCount > 0 ? Math.round(totalMastery / componentCount) : 0;
  };

  /**
   * Weighted random selection of component:
   * Probability of selection is inversely proportional to component mastery.
   * Weight = (100 - mastery) + 10 (guarantees a baseline 10% chance of selection even if fully mastered)
   */
  const getAdaptiveComponent = (subjectId: string): string | null => {
    const subject = syllabus.find(s => s.id === subjectId);
    if (!subject) return null;
    
    const components: { id: string; weight: number }[] = [];
    
    for (const lesson of subject.lessons) {
      for (const comp of lesson.components) {
        const mastery = getComponentMastery(comp.id);
        const weight = (100 - mastery) + 10;
        components.push({ id: comp.id, weight });
      }
    }
    
    if (components.length === 0) return null;
    
    const totalWeight = components.reduce((sum, c) => sum + c.weight, 0);
    let rand = Math.random() * totalWeight;
    
    for (const c of components) {
      rand -= c.weight;
      if (rand <= 0) {
        return c.id;
      }
    }
    
    return components[0].id;
  };

  /**
   * Compresses the entire app's profiles and logs to a sync string.
   */
  const getSyncString = (): string => {
    return compressData(profiles, logs);
  };

  /**
   * Decodes an incoming sync string, merges it with local data, and saves.
   */
  const mergeSyncString = (payload: string): boolean => {
    try {
      const incoming = decompressData(payload);
      const merged = mergeSyncData(profiles, logs, incoming.profiles, incoming.logs);
      
      setProfiles(merged.mergedProfiles);
      setLogs(merged.mergedLogs);
      
      // If no profile was selected, select the first merged one
      if (!currentProfileId && merged.mergedProfiles.length > 0) {
        setCurrentProfileId(merged.mergedProfiles[0].id);
      }
      return true;
    } catch (e) {
      console.error('Failed to merge sync string:', e);
      return false;
    }
  };

  const clearAllData = () => {
    setProfiles([]);
    setCurrentProfileId(null);
    setLogs({});
    localStorage.removeItem('adadeebian_profiles');
    localStorage.removeItem('adadeebian_current_profile_id');
    localStorage.removeItem('adadeebian_logs');
  };

  return (
    <AppContext.Provider value={{
      profiles,
      currentProfile,
      logs,
      loading,
      createProfile,
      deleteProfile,
      selectProfile,
      addPracticeLog,
      addTestLog,
      getComponentMastery,
      getSubjectMastery,
      getAdaptiveComponent,
      getSyncString,
      mergeSyncString,
      clearAllData
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppState = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppState must be used within an AppProvider');
  }
  return context;
};
