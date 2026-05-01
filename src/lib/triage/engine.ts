/**
 * Triage Engine — Core business logic for ClassResolve
 * Scans incident descriptions for safety keywords and assigns priority
 * Implements the Keyword Safety Net (ALARP in Practice)
 */

// Priority 1: Life-safety, immediate danger
const PRIORITY_1_KEYWORDS = [
  'fire', 'flood', 'flooding', 'water leak', 'spark', 'sparking',
  'smoke', 'gas leak', 'exposed wire', 'short circuit', 'electrical hazard',
  'gas', 'chemical spill', 'structural damage', 'collapse', 'broken glass',
  'sewage', 'no power', 'power outage', 'حريق', 'فيضان', 'غاز', 'دخان'
];

// Priority 2: Urgent, affects teaching
const PRIORITY_2_KEYWORDS = [
  'broken', 'not working', 'damaged', 'leaking', 'overheating',
  'ac not working', 'no cooling', 'no heating', 'projector broken',
  'no internet', 'wifi down', 'door stuck', 'lock broken',
  'no lights', 'flickering', 'loud noise', 'vibration',
  'معطل', 'لا يعمل', 'تالف', 'تسريب'
];

export interface TriageResult {
  priority: 1 | 2 | 3;
  matchedKeywords: string[];
  priorityLabel: string;
  priorityColor: string;
  requiresImmediateNotification: boolean;
  slaMinutes: number;
}

/**
 * Analyze an incident description and determine priority
 */
export function triageIncident(description: string): TriageResult {
  const normalizedDescription = description.toLowerCase().trim();

  // Check Priority 1 keywords first (life-safety)
  const p1Matches = PRIORITY_1_KEYWORDS.filter(keyword =>
    normalizedDescription.includes(keyword.toLowerCase())
  );

  if (p1Matches.length > 0) {
    return {
      priority: 1,
      matchedKeywords: p1Matches,
      priorityLabel: 'Immediate',
      priorityColor: 'red',
      requiresImmediateNotification: true,
      slaMinutes: 15
    };
  }

  // Check Priority 2 keywords (urgent)
  const p2Matches = PRIORITY_2_KEYWORDS.filter(keyword =>
    normalizedDescription.includes(keyword.toLowerCase())
  );

  if (p2Matches.length > 0) {
    return {
      priority: 2,
      matchedKeywords: p2Matches,
      priorityLabel: 'Urgent',
      priorityColor: 'orange',
      requiresImmediateNotification: false,
      slaMinutes: 240 // 4 hours
    };
  }

  // Default: Priority 3 (routine)
  return {
    priority: 3,
    matchedKeywords: [],
    priorityLabel: 'Routine',
    priorityColor: 'green',
    requiresImmediateNotification: false,
    slaMinutes: 2880 // 2 days
  };
}

/**
 * Check if a room currently has an exam or class in progress
 * (Stub — would integrate with University Master Scheduling DB)
 */
export function checkRoomSchedule(roomId: string): { inUse: boolean; event: string | null } {
  // Stub: Return mock scheduling data
  console.log(`[SCHEDULING STUB] Checking schedule for room: ${roomId}`);

  // Simulate some rooms being in use
  const busyRooms = ['B-204', 'B-301', 'C-102', 'D-415', 'A-101'];
  if (busyRooms.includes(roomId.toUpperCase())) {
    return { inUse: true, event: 'Final Exam in Progress' };
  }

  return { inUse: false, event: null };
}

/**
 * Adjust priority based on room scheduling context
 * If room is in use during an exam, bump priority by one level
 */
export function adjustPriorityForSchedule(
  triageResult: TriageResult,
  roomId: string
): TriageResult {
  const schedule = checkRoomSchedule(roomId);

  if (schedule.inUse && triageResult.priority > 1) {
    // Bump priority up by one level
    const newPriority = (triageResult.priority - 1) as 1 | 2 | 3;
    const labels: Record<number, string> = { 1: 'Immediate', 2: 'Urgent', 3: 'Routine' };
    const colors: Record<number, string> = { 1: 'red', 2: 'orange', 3: 'green' };
    const slaMinutes: Record<number, number> = { 1: 15, 2: 240, 3: 2880 };

    return {
      ...triageResult,
      priority: newPriority,
      priorityLabel: `${labels[newPriority]} (Escalated — ${schedule.event})`,
      priorityColor: colors[newPriority],
      requiresImmediateNotification: newPriority === 1,
      slaMinutes: slaMinutes[newPriority]
    };
  }

  return triageResult;
}

export { PRIORITY_1_KEYWORDS, PRIORITY_2_KEYWORDS };
