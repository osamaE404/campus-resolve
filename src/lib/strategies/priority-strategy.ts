/**
 * Strategy Pattern — Pluggable priority assignment algorithms
 * 
 * The triage engine uses different strategies for determining ticket priority.
 * The default is KeywordPriorityStrategy, but the system can be extended with
 * ML-based or rule-based strategies without modifying existing code.
 * 
 * Open/Closed Principle: Open for extension, closed for modification.
 */

export interface TriageResult {
  priority: 1 | 2 | 3;
  matchedKeywords: string[];
  priorityLabel: string;
  priorityColor: string;
  requiresImmediateNotification: boolean;
  slaMinutes: number;
  strategy: string; // Name of strategy used
}

export interface IPriorityStrategy {
  readonly name: string;
  analyze(description: string): TriageResult;
}

// --- Concrete Strategy: Keyword-based priority ---
const PRIORITY_1_KEYWORDS = [
  'fire', 'flood', 'flooding', 'water leak', 'spark', 'sparking',
  'smoke', 'gas leak', 'exposed wire', 'short circuit', 'electrical hazard',
  'gas', 'chemical spill', 'structural damage', 'collapse', 'broken glass',
  'sewage', 'no power', 'power outage',
  // Arabic keywords for KAU
  'حريق', 'فيضان', 'غاز', 'دخان', 'خطر'
];

const PRIORITY_2_KEYWORDS = [
  'broken', 'not working', 'damaged', 'leaking', 'overheating',
  'ac not working', 'no cooling', 'no heating', 'projector broken',
  'no internet', 'wifi down', 'door stuck', 'lock broken',
  'no lights', 'flickering', 'loud noise', 'vibration',
  // Arabic
  'معطل', 'لا يعمل', 'تالف', 'تسريب'
];

const PRIORITY_CONFIG: Record<number, { priorityLabel: string; priorityColor: string; requiresImmediateNotification: boolean; slaMinutes: number }> = {
  1: { priorityLabel: 'Immediate', priorityColor: 'red', requiresImmediateNotification: true, slaMinutes: 15 },
  2: { priorityLabel: 'Urgent', priorityColor: 'orange', requiresImmediateNotification: false, slaMinutes: 240 },
  3: { priorityLabel: 'Routine', priorityColor: 'green', requiresImmediateNotification: false, slaMinutes: 2880 },
};

export class KeywordPriorityStrategy implements IPriorityStrategy {
  readonly name = 'keyword';

  private scanKeywords(description: string, keywords: string[]): string[] {
    const normalized = description.toLowerCase().trim();
    return keywords.filter(kw => normalized.includes(kw.toLowerCase()));
  }

  analyze(description: string): TriageResult {
    const p1 = this.scanKeywords(description, PRIORITY_1_KEYWORDS);
    if (p1.length > 0) {
      return { priority: 1, matchedKeywords: p1, ...PRIORITY_CONFIG[1], strategy: this.name };
    }

    const p2 = this.scanKeywords(description, PRIORITY_2_KEYWORDS);
    if (p2.length > 0) {
      return { priority: 2, matchedKeywords: p2, ...PRIORITY_CONFIG[2], strategy: this.name };
    }

    return { priority: 3, matchedKeywords: [], ...PRIORITY_CONFIG[3], strategy: this.name };
  }
}

// --- Concrete Strategy: Schedule-aware priority (Decorator-like) ---
export class ScheduleAwarePriorityStrategy implements IPriorityStrategy {
  readonly name = 'schedule-aware';

  constructor(private baseStrategy: IPriorityStrategy) {}

  analyze(description: string): TriageResult {
    const baseResult = this.baseStrategy.analyze(description);
    // Schedule adjustment is handled in the service layer
    // This strategy marks that schedule context should be considered
    return { ...baseResult, strategy: this.name };
  }
}

// --- Context: Triage Context that uses a strategy ---
export class TriageContext {
  private strategy: IPriorityStrategy;

  constructor(strategy?: IPriorityStrategy) {
    this.strategy = strategy || new KeywordPriorityStrategy();
  }

  setStrategy(strategy: IPriorityStrategy): void {
    this.strategy = strategy;
  }

  triage(description: string): TriageResult {
    return this.strategy.analyze(description);
  }
}

// Export keyword lists for reference/testing
export { PRIORITY_1_KEYWORDS, PRIORITY_2_KEYWORDS, PRIORITY_CONFIG };
