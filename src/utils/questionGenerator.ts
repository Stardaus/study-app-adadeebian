import syllabusRaw from '../data/syllabus.json';

export interface Question {
  id: string;
  type: 'multiple-choice' | 'matching' | 'ordering' | 'fill-in-the-blanks';
  instruction: string;
  prompt: string;
  options?: string[]; // for multiple-choice & fill-in-the-blanks
  correctAnswer?: string; // for multiple-choice & fill-in-the-blanks
  matchingPairs?: { left: string; right: string }[]; // for matching
  orderItems?: string[]; // for ordering (correct sequence)
}

interface SyllabusComponent {
  id: string;
  componentNum: string;
  title: string;
  contentType: string;
  flashcards: string[];
  vocab: { arabic: string; transliteration: string; malay: string }[];
  surahText: string[];
  questionTypes: string[];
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

// Helper to shuffle arrays
export function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Find a component by ID
export function findComponentById(componentId: string): { subject: SyllabusSubject, lesson: SyllabusLesson, component: SyllabusComponent } | null {
  for (const subject of syllabus) {
    for (const lesson of subject.lessons) {
      const comp = lesson.components.find(c => c.id === componentId);
      if (comp) {
        return { subject, lesson, component: comp };
      }
    }
  }
  return null;
}

// Standard distractors for key Islamic words
const KEYWORD_OPTIONS: Record<string, string[]> = {
  'wajib': ['wajib', 'sunat', 'harus', 'makruh'],
  'dosa': ['dosa', 'pahala', 'sia-sia', 'makruh'],
  'pahala': ['pahala', 'dosa', 'keberkatan', 'kecelakaan'],
  'nur': ['nur (cahaya)', 'api', 'tanah', 'angin'],
  'cahaya': ['cahaya', 'api', 'tanah', 'angin'],
  'tanah': ['tanah', 'cahaya', 'nur', 'api'],
  'kanan': ['tangan kanan', 'tangan kiri', 'kedua-dua tangan', 'mana-mana tangan'],
  'kiri': ['tangan kiri', 'tangan kanan', 'dua-dua tangan', 'mana-mana tangan'],
  'syurga': ['syurga', 'neraka', 'mahsyar', 'dunia'],
  'neraka': ['neraka', 'syurga', 'kubur', 'dunia'],
  'sah': ['sah', 'tidak sah', 'batal', 'harus'],
  'tidak sah': ['tidak sah', 'sah', 'makruh', 'dibenarkan'],
  'bersih': ['bersih', 'kotor', 'najis', 'berbau'],
  'kotor': ['kotor', 'bersih', 'suci', 'wangi'],
  'ghaib': ['ghaib (tidak nyata)', 'nyata (fizikal)', 'hidup', 'mati'],
  'nyata': ['nyata', 'ghaib', 'tidak kelihatan', 'palsu'],
  'bismillahi': ['Bismillahi fi awwalihi wa akhirihi', 'Alhamdulillah', 'Subhanallah', 'Allahu Akbar'],
  'alhamdulillah': ['Alhamdulillah', 'Bismillah', 'Astaghfirullah', 'Innalillah']
};

export function generateQuestionsForComponent(componentId: string, count: number = 5): Question[] {
  const match = findComponentById(componentId);
  if (!match) return [];
  
  const { component } = match;
  const questions: Question[] = [];
  const questionTypes = component.questionTypes.length > 0 ? component.questionTypes : ['multiple-choice'];
  
  // 1. Generate Vocab-based questions if component has vocab
  if (component.vocab && component.vocab.length > 0) {
    // Generate Multiple Choice for Vocab
    if (questionTypes.includes('multiple-choice') || questionTypes.includes('fill-in-the-blanks')) {
      const shuffledVocab = shuffleArray(component.vocab);
      
      for (let i = 0; i < Math.min(shuffledVocab.length, count); i++) {
        const item = shuffledVocab[i];
        
        // 50% chance translation Arab -> Malay, 50% Malay -> Arab
        if (Math.random() > 0.5 && item.malay) {
          // Arabic -> Malay
          const correct = item.malay;
          const otherVocab = component.vocab.filter(v => v.malay !== correct);
          const distractors = shuffleArray(otherVocab.map(v => v.malay)).slice(0, 3);
          while (distractors.length < 3) {
            distractors.push('Tiada di atas');
          }
          const options = shuffleArray([correct, ...distractors]);
          
          questions.push({
            id: `${component.id}-mc-v-${i}`,
            type: 'multiple-choice',
            instruction: 'Pilih maksud perkataan Bahasa Arab / Jawi berikut:',
            prompt: `Apakah maksud bagi perkataan: "${item.arabic}" ?`,
            options,
            correctAnswer: correct
          });
        } else {
          // Malay -> Arabic
          const correct = item.arabic;
          const otherVocab = component.vocab.filter(v => v.arabic !== correct);
          const distractors = shuffleArray(otherVocab.map(v => v.arabic)).slice(0, 3);
          while (distractors.length < 3) {
            distractors.push('ـ');
          }
          const options = shuffleArray([correct, ...distractors]);
          
          questions.push({
            id: `${component.id}-mc-v-rev-${i}`,
            type: 'multiple-choice',
            instruction: 'Pilih perkataan Arab / Jawi yang betul:',
            prompt: `Apakah perkataan Jawi/Arab bagi: "${item.malay || item.transliteration}" ?`,
            options,
            correctAnswer: correct
          });
        }
      }
    }
    
    // Generate Matching for Vocab
    if (questionTypes.includes('matching') && component.vocab.length >= 3) {
      const items = shuffleArray(component.vocab).slice(0, 4);
      const matchingPairs = items.map(v => ({
        left: v.arabic,
        right: v.malay || v.transliteration
      }));
      
      questions.push({
        id: `${component.id}-match-v`,
        type: 'matching',
        instruction: 'Padankan perkataan Jawi/Arab berikut dengan maksudnya yang betul:',
        prompt: 'Suai padankan jawapan di bawah:',
        matchingPairs
      });
    }
  }
  
  // 2. Generate Surah-based questions if component has surahText
  if (component.surahText && component.surahText.length > 0) {
    // Collect all verses (filter out Bismillah if it's the title line)
    const verses = component.surahText.filter(v => !v.includes('بِسْمِ'));
    
    // Generate ordering question for surah verses
    if (questionTypes.includes('ordering') && verses.length >= 3) {
      const itemsToOrder = verses.slice(0, 5); // Take up to 5 verses
      questions.push({
        id: `${component.id}-order-s`,
        type: 'ordering',
        instruction: 'Susun potongan ayat surah berikut mengikut urutan yang betul:',
        prompt: 'Susun ayat berikut:',
        orderItems: itemsToOrder
      });
    }
    
    // Generate multiple choice for surah
    if (questionTypes.includes('multiple-choice') && verses.length >= 2) {
      for (let i = 0; i < Math.min(verses.length - 1, 2); i++) {
        const currentVerse = verses[i];
        const nextVerse = verses[i + 1];
        
        const otherVerses = verses.filter(v => v !== nextVerse && v !== currentVerse);
        const distractors = shuffleArray(otherVerses).slice(0, 3);
        while (distractors.length < 3) {
          distractors.push('Sadaqallahul-Azim');
        }
        const options = shuffleArray([nextVerse, ...distractors]);
        
        questions.push({
          id: `${component.id}-mc-s-${i}`,
          type: 'multiple-choice',
          instruction: 'Apakah ayat yang menyusuli (selepas) ayat di bawah?',
          prompt: `Sambung ayat ini: "${currentVerse}"`,
          options,
          correctAnswer: nextVerse
        });
      }
    }
  }
  
  // 3. Generate general questions from flashcards statements
  if (component.flashcards && component.flashcards.length > 0) {
    const flashcards = shuffleArray(component.flashcards);
    
    let genCount = 0;
    for (const card of flashcards) {
      if (questions.length >= count) break;
      
      // Look for key terms to create a fill-in-the-blank / multiple choice
      let keywordFound = false;
      const lowerCard = card.toLowerCase();
      
      for (const kw of Object.keys(KEYWORD_OPTIONS)) {
        if (lowerCard.includes(` ${kw}`) || lowerCard.includes(` ${kw} `) || lowerCard.startsWith(kw) || lowerCard.includes(` ${kw}.`)) {
          // Replace keyword with blank
          // We find the case-insensitive match
          const regex = new RegExp(`\\b${kw}\\b`, 'i');
          const promptText = card.replace(regex, '______');
          const correct = kw;
          const options = shuffleArray(KEYWORD_OPTIONS[kw]);
          
          questions.push({
            id: `${component.id}-gen-mc-${genCount++}`,
            type: 'multiple-choice',
            instruction: 'Isi tempat kosong dengan jawapan yang paling tepat:',
            prompt: promptText,
            options,
            correctAnswer: correct
          });
          keywordFound = true;
          break;
        }
      }
      
      // If no keyword found, generate a True/False question
      if (!keywordFound && card.length < 150) {
        const isTrue = Math.random() > 0.4; // 60% chance True, 40% chance False (we mutate it)
        let promptText = card;
        let correctAnswer = 'Betul';
        
        if (!isTrue) {
          // Let's negate it by adding "tidak" or replacing a word
          if (card.includes('adalah wajib') || card.includes('hukumnya wajib') || card.includes('hukumnya adalah wajib')) {
            promptText = card.replace(/wajib/i, 'sunat');
            correctAnswer = 'Salah';
          } else if (card.includes('sentiasa patuh') || card.includes('sentiasa taat')) {
            promptText = card.replace(/patuh|taat/g, 'derhaka');
            correctAnswer = 'Salah';
          } else if (card.includes('dicipta daripada nur') || card.includes('dicipta daripada cahaya')) {
            promptText = card.replace(/nur|cahaya/g, 'api');
            correctAnswer = 'Salah';
          } else if (card.includes('menggunakan tangan kanan')) {
            promptText = card.replace(/tangan kanan/g, 'tangan kiri');
            correctAnswer = 'Salah';
          } else if (card.includes('diberkati') || card.includes('disukai')) {
            promptText = card.replace(/diberkati|disukai/g, 'dimurkai');
            correctAnswer = 'Salah';
          } else {
            promptText = `Adakah ini salah: "${card}"?`;
            correctAnswer = 'Salah'; // Negation check
          }
        } else {
          promptText = `Adakah penyataan ini betul: "${card}"`;
        }
        
        questions.push({
          id: `${component.id}-gen-tf-${genCount++}`,
          type: 'multiple-choice',
          instruction: 'Tentukan sama ada pernyataan berikut BETUL atau SALAH:',
          prompt: promptText,
          options: ['Betul', 'Salah'],
          correctAnswer
        });
      }
    }
    
    // Generate Ordering for Steps (if Akhlak / Fiqah and has list of bullet points)
    if (questionTypes.includes('ordering') && component.flashcards.length >= 3 && questions.filter(q => q.type === 'ordering').length === 0) {
      // Pick up to 4 clean steps
      const steps = component.flashcards.slice(0, 4).map(s => {
        // Strip leading numbers if any
        return s.replace(/^\d+\.\s*/, '');
      });
      
      questions.push({
        id: `${component.id}-order-steps`,
        type: 'ordering',
        instruction: 'Susun langkah-langkah atau amalan berikut mengikut urutan yang betul:',
        prompt: 'Susun langkah berikut:',
        orderItems: steps
      });
    }
  }
  
  // Guarantee we return at least a few shuffled questions up to count
  return shuffleArray(questions).slice(0, count);
}

// Generate an Exam (Test Mode)
// Pulls 1 random question from each component across the selected subject
export function generateExamForSubject(subjectId: string): Question[] {
  const subj = syllabus.find(s => s.id === subjectId);
  if (!subj) return [];
  
  const examQuestions: Question[] = [];
  
  for (const lesson of subj.lessons) {
    for (const component of lesson.components) {
      const questions = generateQuestionsForComponent(component.id, 1);
      if (questions.length > 0) {
        examQuestions.push(questions[0]);
      }
    }
  }
  
  return shuffleArray(examQuestions);
}
