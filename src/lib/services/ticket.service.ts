/**
 * Service Layer — Ticket Business Logic
 * 
 * Orchestrates: Repository (data), Strategy (triage), Factory (notifications),
 * Observer (events), Adapter (messaging), Middleware (validation)
 * 
 * Controllers call this service. This service never touches HTTP objects.
 */

import { repositories } from '@/lib/repositories';
import { TriageContext, KeywordPriorityStrategy, ScheduleAwarePriorityStrategy, type TriageResult } from '@/lib/strategies/priority-strategy';
import { TicketEventEmitter } from '@/lib/observers/ticket-events';
import { NotificationFactory } from '@/lib/factories/notification.factory';
import { messagingAdapter } from '@/lib/adapters';
import { createTicketValidationChain, updateTicketValidationChain } from '@/lib/middleware/validation';
import { calculateSlaDeadline, checkSlaEscalations } from './sla.service';

export interface CreateTicketInput {
  reporterId: string;
  roomId: string;
  description: string;
  imageUrl?: string;
  ticketType?: string;
  classId?: string;
  templateId?: string;
  isRepeat?: boolean;
}

export interface TicketWithTriage {
  ticket: any;
  triage: TriageResult;
}

class TicketService {
  /**
   * Create a new ticket with automated triage
   * Flow: Validate → Triage → Save → Notify → Emit Event
   */
  async createTicket(input: CreateTicketInput): Promise<TicketWithTriage> {
    // 1. Validate input (Middleware/Chain of Responsibility pattern)
    const validator = createTicketValidationChain();
    const validation = validator.validate({
      roomId: input.roomId,
      description: input.description
    });
    if (!validation.valid) {
      throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
    }

    // 2. Run triage (Strategy pattern)
    const triageContext = new TriageContext(new KeywordPriorityStrategy());
    const triageResult = triageContext.triage(input.description);

    // 3. Calculate SLA deadline
    const slaDeadline = calculateSlaDeadline(triageResult.priority);

    // 4. Persist ticket (Repository pattern — ACID transaction)
    const ticket = await repositories.tickets.create({
      reporterId: input.reporterId,
      roomId: input.roomId.toUpperCase(),
      description: input.description,
      priority: triageResult.priority,
      imageUrl: input.imageUrl || undefined,
      slaDeadline,
      ticketType: input.ticketType,
      classId: input.classId,
      templateId: input.templateId,
      isRepeat: input.isRepeat,
    });

    // 5. Create notifications for admins (Factory pattern)
    const admins = await repositories.users.findAll({ role: 'admin' });
    for (const admin of admins) {
      // Create notification record
      await repositories.notifications.create({
        ticketId: ticket.id,
        recipientId: admin.id,
        channel: triageResult.priority === 1 ? 'whatsapp' : 'email',
        status: 'pending',
        message: `Room ${ticket.roomId}: ${triageResult.priorityLabel} — ${input.description.substring(0, 100)}`
      });

      // Dispatch via Factory + Adapter
      const plan = NotificationFactory.createPlan({
        ticketId: ticket.id,
        roomId: ticket.roomId,
        priority: triageResult.priority,
        description: input.description,
        recipientId: admin.id
      });

      for (const channel of plan.channels) {
        try {
          if (channel.type === 'whatsapp') await messagingAdapter.sendWhatsApp(channel.recipient, channel.message);
          else if (channel.type === 'email') await messagingAdapter.sendEmail(channel.recipient, 'ClassResolve Alert', channel.message);
          else if (channel.type === 'push') await messagingAdapter.sendPush(channel.recipient, 'ClassResolve Alert', channel.message);
        } catch (e) {
          console.error(`[TicketService] Notification failed for channel ${channel.type}:`, e);
        }
      }
    }

    // 6. Emit event (Observer pattern)
    const emitter = TicketEventEmitter.getInstance();
    await emitter.emit('ticket:created', ticket.id, { priority: triageResult.priority, roomId: input.roomId });

    return { ticket, triage: triageResult };
  }

  async getTickets(filters: { reporterId?: string; status?: string; priority?: string; roomId?: string; ticketType?: string }) {
    const parsedFilters: any = {};
    if (filters.reporterId) parsedFilters.reporterId = filters.reporterId;
    if (filters.status) parsedFilters.status = filters.status;
    if (filters.priority) parsedFilters.priority = parseInt(filters.priority);
    if (filters.roomId) parsedFilters.roomId = filters.roomId.toUpperCase();
    if (filters.ticketType) parsedFilters.ticketType = filters.ticketType;
    return repositories.tickets.findAll(parsedFilters);
  }

  async getTicketById(id: string, userId?: string, userRole?: string) {
    const ticket = await repositories.tickets.findByIdWithRelations(id);
    if (!ticket) return null;
    // Reporters can only see their own tickets
    if (userRole === 'reporter' && ticket.reporterId !== userId) return null;
    return ticket;
  }

  async updateTicket(id: string, data: any, adminOnly = true) {
    if (adminOnly && data.status) {
      const validator = updateTicketValidationChain();
      const validation = validator.validate(data);
      if (!validation.valid) throw new Error(`Validation: ${validation.errors.join(', ')}`);
    }
    return repositories.tickets.update(id, data);
  }

  async acknowledgeTicket(id: string) {
    const ticket = await repositories.tickets.update(id, { acknowledgedAt: new Date() });
    const emitter = TicketEventEmitter.getInstance();
    await emitter.emit('ticket:acknowledged', id, {});
    return ticket;
  }

  async assignContractor(ticketId: string, contractorId: string) {
    const contractor = await repositories.users.findById(contractorId);
    if (!contractor || contractor.role !== 'contractor') {
      throw new Error('Invalid contractor');
    }

    const ticket = await repositories.tickets.update(ticketId, {
      assignedContractorId: contractorId,
      status: 'assigned'
    });

    // Notify contractor
    await messagingAdapter.sendWhatsApp(
      contractor.phone || '+966500000000',
      `📋 New assignment — Room ${ticket.roomId}: ${ticket.description?.substring(0, 80)}`
    );

    const emitter = TicketEventEmitter.getInstance();
    await emitter.emit('ticket:assigned', ticketId, { contractorId });
    return ticket;
  }

  async updateTicketStatus(ticketId: string, status: string) {
    const validStatuses = ['open', 'assigned', 'in_progress', 'resolved', 'escalated'];
    if (!validStatuses.includes(status)) throw new Error(`Invalid status: ${status}`);

    const updateData: any = { status };
    if (status === 'resolved') updateData.resolvedAt = new Date();

    const ticket = await repositories.tickets.update(ticketId, updateData);

    if (status === 'resolved') {
      const emitter = TicketEventEmitter.getInstance();
      await emitter.emit('ticket:resolved', ticketId, {});
    }

    return ticket;
  }

  async getRoomTickets(roomId: string) {
    return repositories.tickets.findAll({ roomId: roomId.toUpperCase() });
  }

  async getDashboardStats() {
    // Fetch all counts in parallel
    const [
      openCount, assignedCount, inProgressCount,
      resolvedCount,
      p1OpenCount, p2OpenCount, p3OpenCount,
      escalatedCount,
      recentTickets,
      roomGroups
    ] = await Promise.all([
      repositories.tickets.count({ status: 'open' } as any),
      repositories.tickets.count({ status: 'assigned' } as any),
      repositories.tickets.count({ status: 'in_progress' } as any),
      repositories.tickets.count({ status: 'resolved' } as any),
      repositories.tickets.count({ priority: 1, status: 'open' } as any),
      repositories.tickets.count({ priority: 2, status: 'open' } as any),
      repositories.tickets.count({ priority: 3, status: 'open' } as any),
      repositories.tickets.count({ status: 'escalated' } as any),
      repositories.tickets.findAll({ status: 'open' } as any),
      repositories.tickets.groupByRoom()
    ]);

    const totalOpen = openCount + assignedCount + inProgressCount;
    const slaOverdue = (await repositories.tickets.findOverdueSla()).length;

    return {
      summary: { totalOpen, totalResolved: resolvedCount, priority1Open: p1OpenCount, priority2Open: p2OpenCount, priority3Open: p3OpenCount, totalEscalated: escalatedCount, slaOverdue },
      recentTickets: recentTickets.slice(0, 10),
      roomGroups
    };
  }

  async addComment(ticketId: string, userId: string, content: string) {
    if (!content?.trim()) throw new Error('Comment content is required');
    return repositories.comments.create(ticketId, userId, content);
  }

  async getComments(ticketId: string) {
    return repositories.comments.findByTicketId(ticketId);
  }

  async checkSlaEscalations() {
    return checkSlaEscalations();
  }
}

export const ticketService = new TicketService();
