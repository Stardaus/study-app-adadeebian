export interface StudentProfile {
  id: string;
  name: string;
  avatar: string;
  createdAt: number;
}

export interface ActivityLogEntry {
  id: string;
  timestamp: number;
  type: 'practice' | 'test';
  subjectId: string;
  componentId?: string; // Optional for test, required for practice
  correctQuestions: number;
  totalQuestions: number;
}

const SUBJECT_MAP: Record<string, string> = {
  'akhlak': 'a',
  'bahasaArab': 'b',
  'fiqah': 'f',
  'hafazan': 'h',
  'jawi': 'j',
  'tauhid': 't'
};

const REVERSE_SUBJECT_MAP: Record<string, string> = {
  'a': 'akhlak',
  'b': 'bahasaArab',
  'f': 'fiqah',
  'h': 'hafazan',
  'j': 'jawi',
  't': 'tauhid'
};

const EPOCH = 1767225600000; // Jan 1, 2026 in ms

const toEpochMinutes = (ts: number): number => {
  return Math.floor((ts - EPOCH) / 60000);
};

const fromEpochMinutes = (minutes: number): number => {
  return minutes * 60000 + EPOCH;
};

/**
 * Compresses profiles and logs into a compact string payload suitable for QR codes (<3KB).
 */
export function compressData(profiles: StudentProfile[], logs: Record<string, ActivityLogEntry[]>): string {
  const profileStrings = profiles.map(p => {
    const pLogs = logs[p.id] || [];
    const logStrings = pLogs.map(l => {
      const min = toEpochMinutes(l.timestamp);
      const typeCode = l.type === 'practice' ? 'p' : 't';
      const subCode = SUBJECT_MAP[l.subjectId] || l.subjectId;
      const compCode = l.componentId || '';
      return `${min},${typeCode},${subCode},${compCode},${l.correctQuestions},${l.totalQuestions}`;
    }).join(';');
    
    return `${p.id}|${encodeURIComponent(p.name)}|${encodeURIComponent(p.avatar)}|${toEpochMinutes(p.createdAt)}|${logStrings}`;
  });
  return 'AD1|' + profileStrings.join('||');
}

/**
 * Decompresses a sync string payload back into profiles and logs.
 */
export function decompressData(payload: string): { profiles: StudentProfile[], logs: Record<string, ActivityLogEntry[]> } {
  const result: { profiles: StudentProfile[], logs: Record<string, ActivityLogEntry[]> } = {
    profiles: [],
    logs: {}
  };
  
  if (!payload.startsWith('AD1|')) {
    throw new Error('Format kod sync tidak sah. Sila pastikan anda mengimbas kod QR AdaDebian.');
  }
  
  const body = payload.substring(4);
  if (!body) return result;
  
  const profileBlocks = body.split('||');
  for (const block of profileBlocks) {
    if (!block) continue;
    const parts = block.split('|');
    if (parts.length < 4) continue;
    
    const id = parts[0];
    const name = decodeURIComponent(parts[1]);
    const avatar = decodeURIComponent(parts[2]);
    const createdAt = fromEpochMinutes(parseInt(parts[3], 10));
    
    const profile: StudentProfile = { id, name, avatar, createdAt };
    result.profiles.push(profile);
    
    const logString = parts[4] || '';
    const pLogs: ActivityLogEntry[] = [];
    
    if (logString) {
      const logEntries = logString.split(';');
      for (const entry of logEntries) {
        if (!entry) continue;
        const [minStr, typeCode, subCode, compCode, correctStr, totalStr] = entry.split(',');
        const timestamp = fromEpochMinutes(parseInt(minStr, 10));
        const type = typeCode === 'p' ? 'practice' : 'test';
        const subjectId = REVERSE_SUBJECT_MAP[subCode] || subCode;
        const componentId = compCode || undefined;
        const correctQuestions = parseInt(correctStr, 10);
        const totalQuestions = parseInt(totalStr, 10);
        
        const entryId = `${timestamp}-${type}-${subjectId}-${componentId || 'all'}`;
        
        pLogs.push({
          id: entryId,
          timestamp,
          type,
          subjectId,
          componentId,
          correctQuestions,
          totalQuestions
        });
      }
    }
    
    result.logs[id] = pLogs;
  }
  
  return result;
}

/**
 * Merges incoming profiles and logs with local state.
 * De-duplicates entries by timestamp + type + subject + component and sorts chronologically.
 */
export function mergeSyncData(
  localProfiles: StudentProfile[],
  localLogs: Record<string, ActivityLogEntry[]>,
  incomingProfiles: StudentProfile[],
  incomingLogs: Record<string, ActivityLogEntry[]>
): { mergedProfiles: StudentProfile[], mergedLogs: Record<string, ActivityLogEntry[]> } {
  const mergedProfiles = [...localProfiles];
  const mergedLogs = { ...localLogs };
  
  // 1. Merge profiles
  for (const incP of incomingProfiles) {
    const existingIdx = mergedProfiles.findIndex(p => p.id === incP.id);
    if (existingIdx === -1) {
      mergedProfiles.push(incP);
    } else {
      // Keep oldest creation time
      if (incP.createdAt < mergedProfiles[existingIdx].createdAt) {
        mergedProfiles[existingIdx].createdAt = incP.createdAt;
      }
    }
  }
  
  // 2. Merge logs
  const allProfileIds = new Set([
    ...localProfiles.map(p => p.id),
    ...incomingProfiles.map(p => p.id)
  ]);
  
  for (const pId of allProfileIds) {
    const lLogs = localLogs[pId] || [];
    const iLogs = incomingLogs[pId] || [];
    
    const seen = new Set<string>();
    const combined: ActivityLogEntry[] = [];
    
    // Combine logs
    for (const log of [...lLogs, ...iLogs]) {
      const signature = `${log.timestamp}-${log.type}-${log.subjectId}-${log.componentId || 'all'}`;
      if (!seen.has(signature)) {
        seen.add(signature);
        combined.push(log);
      }
    }
    
    // Sort chronologically
    combined.sort((a, b) => a.timestamp - b.timestamp);
    mergedLogs[pId] = combined;
  }
  
  return { mergedProfiles, mergedLogs };
}
