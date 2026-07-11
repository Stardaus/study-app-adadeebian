const fs = require('fs');
const path = require('path');

const syllabusDir = path.join(__dirname, '../docs/syllabus-md');
const outputDir = path.join(__dirname, '../src/data');
const outputFile = path.join(outputDir, 'syllabus.json');

// Ensure output directory exists
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

const files = fs.readdirSync(syllabusDir).filter(f => f.endsWith('.md'));

const cleanText = (str) => {
  return str.replace(/\*\*+/g, '').replace(/\\/g, '').trim();
};

const syllabusData = [];

for (const file of files) {
  const filePath = path.join(syllabusDir, file);
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');

  let currentSubject = null;
  let currentLesson = null;
  let currentComponent = null;
  let currentSection = null; // 'flashcard', 'vocab', 'surah', 'questions'

  for (let line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Parse Subject
    // e.g. # **Subjek: Tauhid (Tahun 2)** or Subjek: Akhlak (Tahun 2)
    const subjectMatch = trimmed.match(/^(?:#\s*)?(?:\*\*)?Subjek:\s*([^(]+)/i);
    if (subjectMatch && !trimmed.includes('Komponen') && !trimmed.includes('Pelajaran')) {
      const subjectName = cleanText(subjectMatch[1]);
      const subjectId = file.replace('-tahun2.md', '').replace('.md', '');
      currentSubject = {
        id: subjectId,
        name: subjectName,
        lessons: []
      };
      syllabusData.push(currentSubject);
      currentLesson = null;
      currentComponent = null;
      currentSection = null;
      continue;
    }

    // Parse Lesson
    // e.g. ## **Pelajaran 1: Beriman Kepada Malaikat**
    const lessonMatch = trimmed.match(/^(?:##\s*)?(?:\*\*)?Pelajaran\s*(\d+):\s*(.+?)(?:\*\*)?$/i);
    if (lessonMatch) {
      const lessonNum = parseInt(lessonMatch[1], 10);
      const title = cleanText(lessonMatch[2]);
      currentLesson = {
        lessonNum,
        title,
        components: []
      };
      if (currentSubject) {
        currentSubject.lessons.push(currentLesson);
      }
      currentComponent = null;
      currentSection = null;
      continue;
    }

    // Parse Component
    // e.g. ### **Komponen 1.1: Pengertian Malaikat & Hukum Beriman**
    const componentMatch = trimmed.match(/^(?:###\s*)?(?:\*\*)?Komponen\s*(\d+(?:\.\d+)?):\s*(.+?)(?:\*\*)?$/i);
    if (componentMatch) {
      const componentNum = componentMatch[1];
      const title = cleanText(componentMatch[2]);
      currentComponent = {
        id: `${currentSubject ? currentSubject.id : 'subject'}-${componentNum.replace('.', '-')}`,
        componentNum,
        title,
        contentType: '',
        flashcards: [],
        vocab: [],
        surahText: [],
        questionTypes: []
      };
      if (currentLesson) {
        currentLesson.components.push(currentComponent);
      }
      currentSection = null;
      continue;
    }

    if (!currentComponent) continue;

    // Parse Component fields
    // * **Jenis Kandungan**: Fakta
    if (trimmed.startsWith('*') && trimmed.toLowerCase().includes('jenis kandungan')) {
      const parts = trimmed.split(':');
      if (parts.length > 1) {
        currentComponent.contentType = cleanText(parts[1]);
      }
      currentSection = null;
      continue;
    }

    // * **Kandungan Kad Imbasan (Flashcard Content)**:
    if (trimmed.startsWith('*') && trimmed.toLowerCase().includes('kandungan kad imbasan')) {
      currentSection = 'flashcard';
      continue;
    }

    // * **Senarai Kosa Kata & Maksud**:
    if (trimmed.startsWith('*') && (trimmed.toLowerCase().includes('senarai kosa kata') || trimmed.toLowerCase().includes('koleksi suku kata') || trimmed.toLowerCase().includes('kosa kata'))) {
      currentSection = 'vocab';
      continue;
    }

    // * **Teks Surah**:
    if (trimmed.startsWith('*') && trimmed.toLowerCase().includes('teks surah')) {
      currentSection = 'surah';
      continue;
    }

    // * **Cadangan Jenis Soalan (Recommended Question Types)**:
    if (trimmed.startsWith('*') && trimmed.toLowerCase().includes('cadangan jenis soalan')) {
      currentSection = 'questions';
      continue;
    }

    // Process lists under sections
    if (trimmed.startsWith('*') || trimmed.startsWith('-') || trimmed.match(/^\d+\./)) {
      if (currentSection === 'flashcard') {
        const bulletMatch = trimmed.match(/^[\*\-\d\.]+\s*(.+)$/);
        currentComponent.flashcards.push(cleanText(bulletMatch ? bulletMatch[1] : trimmed));
      } else if (currentSection === 'vocab') {
        const bulletMatch = trimmed.match(/^[\*\-\d\.]+\s*(.+)$/);
        const textToParse = bulletMatch ? bulletMatch[1] : trimmed;
        
        if (textToParse.includes('|')) {
          // Multi vocab on one line: **با** (ba) | **بي** (bi) | ...
          const parts = textToParse.split('|');
          for (const p of parts) {
            const cleanP = cleanText(p);
            const wordMatch = cleanP.match(/^([^\(]+)(?:\(([^)]+)\))?$/);
            if (wordMatch) {
              currentComponent.vocab.push({
                arabic: wordMatch[1].trim(),
                transliteration: wordMatch[2] ? wordMatch[2].trim() : '',
                malay: ''
              });
            }
          }
        } else {
          // Single vocab: **١٠١ - مِائَةٌ وَوَاحِدٌ** (*Miah wa wahid*) = 101 (Seratus satu)
          const eqParts = textToParse.split('=');
          if (eqParts.length > 1) {
            const left = eqParts[0].trim();
            const right = eqParts[1].trim();
            const leftClean = cleanText(left);
            const rightClean = cleanText(right);
            
            // Match Arabic and Transliteration
            const arabicMatch = leftClean.match(/^([^\(]+)(?:\(([^)]+)\))?$/);
            if (arabicMatch) {
              currentComponent.vocab.push({
                arabic: arabicMatch[1].trim(),
                transliteration: arabicMatch[2] ? arabicMatch[2].trim() : '',
                malay: rightClean
              });
            } else {
              currentComponent.vocab.push({
                arabic: leftClean,
                transliteration: '',
                malay: rightClean
              });
            }
          } else {
            currentComponent.vocab.push({
              arabic: cleanText(textToParse),
              transliteration: '',
              malay: ''
            });
          }
        }
      } else if (currentSection === 'surah') {
        const bulletMatch = trimmed.match(/^[\*\-\d\.]+\s*(.+)$/);
        currentComponent.surahText.push(cleanText(bulletMatch ? bulletMatch[1] : trimmed));
      } else if (currentSection === 'questions') {
        const bulletMatch = trimmed.match(/^[\*\-\d\.]+\s*(.+)$/);
        const questionText = bulletMatch ? bulletMatch[1] : trimmed;
        const typeMatch = questionText.match(/^([a-zA-Z0-9\-_]+)/);
        if (typeMatch) {
          currentComponent.questionTypes.push(typeMatch[1].trim());
        }
      }
    } else {
      // Plain text under section, e.g. surah text line without bullet points
      if (currentSection === 'surah') {
        currentComponent.surahText.push(cleanText(trimmed));
      } else if (currentSection === 'flashcard') {
        currentComponent.flashcards.push(cleanText(trimmed));
      }
    }
  }
}

fs.writeFileSync(outputFile, JSON.stringify(syllabusData, null, 2), 'utf-8');
console.log(`Successfully parsed syllabus files into ${outputFile}`);
