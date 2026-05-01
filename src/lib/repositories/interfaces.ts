import { Ticket, User, Notification, SlaEscalation, Comment, Class, TicketTemplate, TicketEndorsement } from '@prisma/client';

export interface ITicketRepository {
  findAll(filters: TicketFilters): Promise<Ticket[]>;
  findById(id: string): Promise<Ticket | null>;
  findByIdWithRelations(id: string): Promise<TicketWithRelations | null>;
  create(data: CreateTicketData): Promise<Ticket>;
  update(id: string, data: UpdateTicketData): Promise<Ticket>;
  count(filters: Partial<TicketFilters>): Promise<number>;
  groupByRoom(): Promise<{ roomId: string; count: number }[]>;
  findOverdueSla(): Promise<Ticket[]>;
}

export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findAll(filters: { role?: string }): Promise<User[]>;
  create(data: { id: string; email: string; name: string; role: string; specialty?: string; phone?: string }): Promise<User>;
  upsert(data: { id: string; email: string; name: string; role: string; specialty?: string; phone?: string }): Promise<User>;
}

export interface INotificationRepository {
  create(data: CreateNotificationData): Promise<Notification>;
  findPending(): Promise<Notification[]>;
  findFailed(): Promise<Notification[]>;
  updateStatus(id: string, status: string, sentAt?: Date): Promise<Notification>;
  findByTicketId(ticketId: string): Promise<Notification[]>;
  findByRecipientId(recipientId: string): Promise<Notification[]>;
}

export interface ICommentRepository {
  create(ticketId: string, userId: string, content: string): Promise<Comment>;
  findByTicketId(ticketId: string): Promise<CommentWithUser[]>;
}

export interface ISlaEscalationRepository {
  create(data: { ticketId: string; escalatedFromId?: string; escalatedToId?: string; reason: string }): Promise<SlaEscalation>;
  findByTicketId(ticketId: string): Promise<SlaEscalation[]>;
}

export interface IClassRepository {
  findAll(): Promise<ClassWithInstructor[]>;
  findById(id: string): Promise<ClassWithInstructor | null>;
  findByInstructorId(instructorId: string): Promise<ClassWithInstructor[]>;
  findByRoomId(roomId: string): Promise<ClassWithInstructor[]>;
  create(data: CreateClassData): Promise<any>;
  update(id: string, data: UpdateClassData): Promise<any>;
  delete(id: string): Promise<Class>;
}

export interface ITemplateRepository {
  findAll(): Promise<TemplateWithCreator[]>;
  findById(id: string): Promise<TemplateWithCreator | null>;
  findByCategory(category: string): Promise<TemplateWithCreator[]>;
  findSystemTemplates(): Promise<TemplateWithCreator[]>;
  create(data: CreateTemplateData): Promise<any>;
  incrementUsageCount(id: string): Promise<void>;
  delete(id: string): Promise<TicketTemplate>;
}

export interface IEndorsementRepository {
  create(data: CreateEndorsementData): Promise<any>;
  findByTicketId(ticketId: string): Promise<EndorsementWithRelations[]>;
  findByEndorserId(endorsedById: string): Promise<EndorsementWithRelations[]>;
  findByTemplateId(templateId: string): Promise<EndorsementWithRelations[]>;
}

// --- Data Types ---

export interface TicketFilters {
  reporterId?: string;
  status?: string;
  priority?: number;
  roomId?: string;
  ticketType?: string;
  classId?: string;
  templateId?: string;
  isRepeat?: boolean;
}

export interface TicketWithRelations extends Ticket {
  reporter: { id: string; name: string; email: string };
  assignedContractor: { id: string; name: string; specialty: string; phone?: string } | null;
  class?: { id: string; courseCode: string; courseName: string; roomId: string } | null;
  template?: { id: string; title: string; category: string } | null;
  notifications: Notification[];
  escalations: SlaEscalation[];
  comments: CommentWithUser[];
  endorsements?: EndorsementWithRelations[];
  _count?: { comments: number; notifications: number };
}

export interface CommentWithUser extends Comment {
  user: { id: string; name: string; role: string };
}

export interface CreateTicketData {
  reporterId: string;
  roomId: string;
  description: string;
  priority: number;
  imageUrl?: string;
  slaDeadline: Date;
  ticketType?: string;
  classId?: string;
  templateId?: string;
  isRepeat?: boolean;
}

export interface UpdateTicketData {
  status?: string;
  priority?: number;
  assignedContractorId?: string | null;
  acknowledgedAt?: Date;
  resolvedAt?: Date;
  imageUrl?: string;
  ticketType?: string;
  classId?: string | null;
  templateId?: string | null;
  isRepeat?: boolean;
}

export interface CreateNotificationData {
  ticketId: string;
  recipientId: string;
  channel: string;
  status: string;
  message: string;
}

export interface ClassWithInstructor extends Class {
  instructor: { id: string; name: string; email: string };
  tickets?: any[];
  endorsements?: any[];
  _count?: { tickets: number };
}

export interface TemplateWithCreator extends TicketTemplate {
  createdBy: { id: string; name: string; email: string } | null;
  tickets?: any[];
  endorsements?: any[];
  _count?: { tickets: number; endorsements: number };
}

export interface EndorsementWithRelations extends TicketEndorsement {
  ticket: {
    id: string;
    roomId: string;
    description: string;
    priority: number;
    status: string;
    ticketType: string;
    reporter: { id: string; name: string; email: string };
  };
  template: { id: string; title: string; category: string };
  endorser: { id: string; name: string; email: string };
  class: { id: string; courseCode: string; courseName: string; roomId: string } | null;
}

export interface CreateClassData {
  courseCode: string;
  courseName: string;
  building: string;
  roomId: string;
  schedule: string;
  semester?: string;
  studentCount?: number;
  instructorId: string;
}

export interface UpdateClassData {
  courseCode?: string;
  courseName?: string;
  building?: string;
  roomId?: string;
  schedule?: string;
  semester?: string;
  studentCount?: number;
  instructorId?: string;
}

export interface CreateTemplateData {
  title: string;
  description: string;
  category: string;
  defaultPriority?: number;
  suggestedSpecialty?: string;
  isSystem?: boolean;
  createdById?: string;
}

export interface CreateEndorsementData {
  ticketId: string;
  templateId: string;
  endorsedById: string;
  classId?: string;
  customNotes?: string;
}
