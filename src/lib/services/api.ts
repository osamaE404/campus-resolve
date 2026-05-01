/**
 * API Service — Centralized API client for ClassResolve
 * Follows the Facade pattern to provide a simple interface to the backend API.
 */

const API_BASE = '/api';

export interface Ticket {
  id: string;
  reporterId: string;
  roomId: string;
  description: string;
  priority: 1 | 2 | 3;
  status: string;
  ticketType: string;
  imageUrl: string | null;
  assignedContractorId: string | null;
  slaDeadline: string | null;
  acknowledgedAt: string | null;
  resolvedAt: string | null;
  classId: string | null;
  templateId: string | null;
  isRepeat: boolean;
  createdAt: string;
  updatedAt: string;
  reporter?: { id: string; name: string; email: string };
  assignedContractor?: { id: string; name: string; specialty: string; phone?: string };
  class?: { id: string; courseCode: string; courseName: string; roomId: string } | null;
  template?: { id: string; title: string; category: string } | null;
  notifications?: Notification[];
  escalations?: SlaEscalation[];
  comments?: TicketComment[];
  endorsements?: Endorsement[];
  _count?: { comments: number; notifications: number };
}

export interface Notification {
  id: string;
  ticketId: string;
  recipientId: string;
  channel: string;
  status: string;
  message: string | null;
  sentAt: string | null;
  createdAt: string;
}

export interface SlaEscalation {
  id: string;
  ticketId: string;
  reason: string;
  createdAt: string;
}

export interface TicketComment {
  id: string;
  ticketId: string;
  userId: string;
  content: string;
  createdAt: string;
  user?: { id: string; name: string; role: string };
}

/** @deprecated Use TicketComment to avoid collision with DOM Comment */
export type { TicketComment as Comment }

export interface Endorsement {
  id: string;
  ticketId: string;
  templateId: string;
  endorsedById: string;
  classId: string | null;
  customNotes: string | null;
  createdAt: string;
  endorser?: { id: string; name: string; email: string };
  template?: { id: string; title: string; category: string };
  class?: { id: string; courseCode: string; courseName: string; roomId: string } | null;
}

export interface DashboardStats {
  summary: {
    totalOpen: number;
    totalResolved: number;
    priority1Open: number;
    priority2Open: number;
    priority3Open: number;
    totalEscalated: number;
    slaOverdue: number;
  };
  recentTickets: Ticket[];
  roomGroups: { roomId: string; ticketCount: number }[];
}

export interface Contractor {
  id: string;
  name: string;
  email: string;
  specialty: string | null;
  phone: string | null;
  createdAt: string;
  _count: { assignedTickets: number };
}

export interface ClassItem {
  id: string;
  courseCode: string;
  courseName: string;
  building: string;
  roomId: string;
  schedule: string;
  semester: string;
  studentCount: number;
  instructorId: string;
  instructor?: { id: string; name: string; email: string };
  tickets?: Ticket[];
}

export interface TemplateItem {
  id: string;
  title: string;
  description: string;
  category: string;
  defaultPriority: number;
  suggestedSpecialty: string | null;
  isSystem: boolean;
  usageCount: number;
  createdById: string | null;
  createdBy?: { id: string; name: string; email: string } | null;
  createdAt: string;
}

export interface EndorseResult {
  success: boolean;
  ticket: Ticket;
  endorsement: Endorsement;
  similarTickets: Ticket[];
  triage: {
    priority: number;
    priorityLabel: string;
    matchedKeywords: string[];
    slaMinutes: number;
  };
}

class ApiService {
  private async fetch<T>(path: string, options?: RequestInit): Promise<T> {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers
      }
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'API request failed');
    return data;
  }

  // ─── Auth ──────────────────────────────────────────────
  async getDemoUsers() {
    return this.fetch<{ demoUsers: Array<{ email: string; name: string; role: string }> }>('/auth/login');
  }

  async login(email: string, password: string) {
    return this.fetch<{ success: boolean; user: { id: string; email: string; name: string; role: string }; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  }

  // ─── Tickets ───────────────────────────────────────────
  async getTickets(filters?: { status?: string; priority?: string; roomId?: string; ticketType?: string }) {
    const params = new URLSearchParams();
    if (filters?.status) params.set('status', filters.status);
    if (filters?.priority) params.set('priority', filters.priority);
    if (filters?.roomId) params.set('roomId', filters.roomId);
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.fetch<{ tickets: Ticket[]; count: number }>(`/tickets${query}`);
  }

  async getTicket(id: string) {
    return this.fetch<{ ticket: Ticket }>(`/tickets/${id}`);
  }

  async createTicket(data: { roomId: string; description: string; imageUrl?: string; ticketType?: string; classId?: string; templateId?: string }) {
    return this.fetch<{ success: boolean; ticket: Ticket; triage: { priority: number; priorityLabel: string; priorityColor: string; matchedKeywords: string[]; slaMinutes: number } }>('/tickets', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async updateTicket(id: string, data: { status?: string; priority?: number; assignedContractorId?: string }) {
    return this.fetch<{ success: boolean; ticket: Ticket }>(`/tickets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  async acknowledgeTicket(id: string) {
    return this.fetch<{ success: boolean; ticket: Ticket }>(`/tickets/${id}/acknowledge`, {
      method: 'POST'
    });
  }

  async assignContractor(ticketId: string, contractorId: string) {
    return this.fetch<{ success: boolean; ticket: Ticket }>(`/tickets/${ticketId}/assign`, {
      method: 'POST',
      body: JSON.stringify({ contractorId })
    });
  }

  async updateTicketStatus(ticketId: string, status: string) {
    return this.fetch<{ success: boolean; ticket: Ticket }>(`/tickets/${ticketId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    });
  }

  async getRoomTickets(roomId: string) {
    return this.fetch<{ roomId: string; tickets: Ticket[]; count: number }>(`/tickets/room/${roomId}`);
  }

  async uploadImage(ticketId: string, file: File) {
    const formData = new FormData();
    formData.append('image', file);
    const res = await fetch(`${API_BASE}/tickets/${ticketId}/image`, {
      method: 'POST',
      body: formData
    });
    return res.json();
  }

  // ─── Comments ──────────────────────────────────────────
  async getComments(ticketId: string) {
    return this.fetch<{ comments: TicketComment[] }>(`/tickets/${ticketId}/comments`);
  }

  async addComment(ticketId: string, content: string) {
    return this.fetch<{ success: boolean; comment: TicketComment }>(`/tickets/${ticketId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content })
    });
  }

  // ─── Notifications ─────────────────────────────────────
  async getNotifications(filters?: { ticketId?: string; status?: string }) {
    const params = new URLSearchParams();
    if (filters?.ticketId) params.set('ticketId', filters.ticketId);
    if (filters?.status) params.set('status', filters.status);
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.fetch<{ notifications: Notification[]; count: number }>(`/notifications${query}`);
  }

  async retryNotifications(notificationId?: string) {
    return this.fetch<{ success: boolean; retried: number }>('/notifications/retry', {
      method: 'POST',
      body: JSON.stringify({ notificationId })
    });
  }

  // ─── Contractors ───────────────────────────────────────
  async getContractors() {
    return this.fetch<{ contractors: Contractor[]; count: number }>('/users/contractors');
  }

  // ─── Dashboard ─────────────────────────────────────────
  async getDashboardStats() {
    return this.fetch<DashboardStats>('/dashboard/stats');
  }

  // ─── SLA ───────────────────────────────────────────────
  async checkSla() {
    return this.fetch<{ escalatedCount: number; message: string }>('/sla/check');
  }

  // ─── Classes ───────────────────────────────────────────
  async getClasses(instructorId?: string) {
    const params = new URLSearchParams();
    if (instructorId) params.set('instructorId', instructorId);
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.fetch<{ classes: ClassItem[]; count: number }>(`/classes${query}`);
  }

  async getClassById(id: string) {
    return this.fetch<{ class: ClassItem }>(`/classes/${id}`);
  }

  async getInstructorClasses(instructorId: string) {
    return this.fetch<{ classes: ClassItem[]; count: number }>(`/classes/instructor/${instructorId}`);
  }

  async createClass(data: { courseCode: string; courseName: string; building: string; roomId: string; schedule: string; semester?: string; studentCount?: number; instructorId: string }) {
    return this.fetch<{ success: boolean; class: ClassItem }>('/classes', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // ─── Templates ─────────────────────────────────────────
  async getTemplates(category?: string) {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.fetch<{ templates: TemplateItem[]; count: number }>(`/templates${query}`);
  }

  async getTemplateById(id: string) {
    return this.fetch<{ template: TemplateItem }>(`/templates/${id}`);
  }

  async createTemplate(data: { title: string; description: string; category: string; defaultPriority?: number; suggestedSpecialty?: string; isSystem?: boolean }) {
    return this.fetch<{ success: boolean; template: TemplateItem }>('/templates', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // ─── Endorsement ───────────────────────────────────────
  async endorseTemplate(templateId: string, classId?: string, customNotes?: string) {
    return this.fetch<EndorseResult>('/endorse', {
      method: 'POST',
      body: JSON.stringify({ templateId, classId, customNotes })
    });
  }

  async getSimilarTickets(roomId: string, category?: string) {
    const params = new URLSearchParams();
    params.set('roomId', roomId);
    if (category) params.set('category', category);
    return this.fetch<{ similarTickets: Ticket[]; count: number }>(`/endorse/similar?${params.toString()}`);
  }

  // ─── Seed ──────────────────────────────────────────────
  async seedDatabase() {
    return this.fetch<{ success: boolean; usersCreated: number }>('/seed', { method: 'POST' });
  }
}

export const api = new ApiService();
