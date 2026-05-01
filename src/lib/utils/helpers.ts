/**
 * Utility helpers for ClassResolve
 */

export function getPriorityColor(priority: number): string {
  switch (priority) {
    case 1: return 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800';
    case 2: return 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800';
    case 3: return 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
}

export function getPriorityDot(priority: number): string {
  switch (priority) {
    case 1: return 'bg-red-500';
    case 2: return 'bg-amber-500';
    case 3: return 'bg-emerald-500';
    default: return 'bg-gray-500';
  }
}

export function getPriorityLabel(priority: number): string {
  switch (priority) {
    case 1: return 'Immediate';
    case 2: return 'Urgent';
    case 3: return 'Routine';
    default: return 'Unknown';
  }
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'open': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
    case 'assigned': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300';
    case 'in_progress': return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300';
    case 'resolved': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300';
    case 'escalated': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
    default: return 'bg-gray-100 text-gray-800';
  }
}

export function getStatusIcon(status: string): string {
  switch (status) {
    case 'open': return '🟢';
    case 'assigned': return '🟣';
    case 'in_progress': return '🟡';
    case 'resolved': return '✅';
    case 'escalated': return '🔴';
    default: return '⚪';
  }
}

// ─── TICKET TYPE HELPERS ────────────────────────────────

export const TICKET_TYPES = [
  { value: 'maintenance', label: 'Maintenance', icon: 'Wrench', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' },
  { value: 'it_support', label: 'IT Support', icon: 'Monitor', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300' },
  { value: 'safety', label: 'Safety', icon: 'ShieldAlert', color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' },
  { value: 'cleaning', label: 'Cleaning', icon: 'Sparkles', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300' },
] as const;

export function getTicketTypeLabel(type: string): string {
  const t = TICKET_TYPES.find(tt => tt.value === type);
  return t?.label ?? 'Unknown';
}

export function getTicketTypeColor(type: string): string {
  const t = TICKET_TYPES.find(tt => tt.value === type);
  return t?.color ?? 'bg-gray-100 text-gray-800';
}

export function getTicketTypeIcon(type: string): string {
  const t = TICKET_TYPES.find(tt => tt.value === type);
  return t?.icon ?? 'Tag';
}

// ─── TIME FORMATTING ───────────────────────────────────

export function formatTimeAgo(date: string | Date): string {
  const now = new Date();
  const d = new Date(date);
  const diff = now.getTime() - d.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return d.toLocaleDateString();
}

export function formatSlaRemaining(slaDeadline: string | null): { text: string; urgent: boolean } {
  if (!slaDeadline) return { text: 'No SLA', urgent: false };
  const now = new Date();
  const deadline = new Date(slaDeadline);
  const diff = deadline.getTime() - now.getTime();

  if (diff <= 0) return { text: 'SLA BREACHED', urgent: true };

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) return { text: `${hours}h ${minutes % 60}m remaining`, urgent: false };
  if (minutes <= 15) return { text: `${minutes}m remaining`, urgent: true };
  return { text: `${minutes}m remaining`, urgent: false };
}

export const KAU_ROOMS = [
  'A-101', 'A-102', 'A-103', 'A-201', 'A-202', 'A-205',
  'B-101', 'B-204', 'B-301', 'B-302', 'B-310',
  'C-102', 'C-205', 'C-301', 'C-302',
  'D-102', 'D-415', 'D-201', 'D-202',
  'E-110', 'E-210', 'E-310', 'E-401',
  'Lab-Chem-01', 'Lab-Phys-01', 'Lab-CS-01', 'Lab-Bio-01',
];

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.substring(0, length) + '...';
}
