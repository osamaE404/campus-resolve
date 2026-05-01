import { getDb } from '@/lib/db';
import { repositories } from '@/lib/repositories';
import { TriageContext, KeywordPriorityStrategy } from '@/lib/strategies/priority-strategy';
import { calculateSlaDeadline } from '@/lib/services/sla.service';
import { messagingAdapter } from '@/lib/adapters';
import { NotificationFactory } from '@/lib/factories/notification.factory';
import { TicketEventEmitter } from '@/lib/observers/ticket-events';

export interface EndorseTemplateResult {
  success: boolean;
  ticket: unknown;
  endorsement: unknown;
  similarTickets: unknown[];
  triage: {
    priority: number;
    priorityLabel: string;
    matchedKeywords: string[];
    slaMinutes: number;
  };
}

export class EndorsementService {
  /**
   * Endorse a template — creates a ticket from a pre-built template.
   * If a classId is provided, auto-fills the room from the class schedule.
   * This is the KEY time-saving feature: doctors can quickly endorse a pre-built
   * ticket instead of filling everything from scratch.
   */
  async endorseTemplate(
    templateId: string,
    endorsedById: string,
    classId?: string,
    customNotes?: string
  ): Promise<EndorseTemplateResult> {
    const db = getDb();

    // 1. Fetch template
    const template = await repositories.templates.findById(templateId);
    if (!template) throw new Error('Template not found');

    // 2. If classId provided, auto-fill room from class
    let roomId = '';
    let courseInfo = '';
    if (classId) {
      const classData = await repositories.classes.findById(classId);
      if (classData) {
        roomId = classData.roomId;
        courseInfo = ` [${classData.courseCode} - ${classData.courseName}]`;
      }
    }

    // If no classId or class not found, we still need a roomId
    if (!roomId) {
      roomId = 'UNSPECIFIED';
    }

    // 3. Build description from template + custom notes
    let description = template.description;
    if (courseInfo) {
      description = `${template.title}${courseInfo}: ${description}`;
    }
    if (customNotes) {
      description += ` — Additional notes: ${customNotes}`;
    }

    // 4. Run triage on the pre-filled description
    const triageContext = new TriageContext(new KeywordPriorityStrategy());
    const triageResult = triageContext.triage(description);

    // 5. Check for similar/repeat tickets in same room
    const similarTickets = await db.ticket.findMany({
      where: {
        roomId,
        ticketType: template.category,
        status: { in: ['open', 'assigned', 'in_progress'] },
      },
      take: 5,
      orderBy: { createdAt: 'desc' },
    });

    const isRepeat = similarTickets.length > 0;

    // 6. Calculate SLA deadline
    const slaDeadline = calculateSlaDeadline(triageResult.priority);

    // 7. Create the ticket with template/class links
    const ticket = await db.ticket.create({
      data: {
        reporterId: endorsedById,
        roomId,
        description,
        priority: triageResult.priority,
        ticketType: template.category,
        templateId,
        classId: classId || null,
        isRepeat,
        slaDeadline,
        status: 'open',
      },
      include: {
        reporter: { select: { id: true, name: true, email: true } },
        assignedContractor: { select: { id: true, name: true, specialty: true, phone: true } },
      },
    });

    // 8. Increment template usage count
    await repositories.templates.incrementUsageCount(templateId);

    // 9. Create endorsement record
    const endorsement = await repositories.endorsements.create({
      ticketId: ticket.id,
      templateId,
      endorsedById,
      classId: classId || undefined,
      customNotes: customNotes || undefined,
    });

    // 10. Send notifications using Factory pattern + Adapter pattern
    const notificationPlan = NotificationFactory.createPlan({
      ticketId: ticket.id,
      roomId,
      priority: triageResult.priority,
      description,
      recipientId: endorsedById,
    });
    for (const channel of notificationPlan.channels) {
      try {
        if (channel.type === 'whatsapp') await messagingAdapter.sendWhatsApp(channel.recipient, channel.message);
        else if (channel.type === 'email') await messagingAdapter.sendEmail(channel.recipient, 'ClassResolve Alert', channel.message);
        else if (channel.type === 'push') await messagingAdapter.sendPush(channel.recipient, 'ClassResolve Alert', channel.message);
      } catch (e) {
        console.error(`[EndorsementService] Notification failed for channel ${channel.type}:`, e);
      }
    }

    // 11. Emit event (Observer pattern)
    const emitter = TicketEventEmitter.getInstance();
    await emitter.emit('ticket:created', ticket.id, { priority: triageResult.priority, roomId });

    const priorityLabels: Record<number, string> = { 1: 'Immediate', 2: 'Urgent', 3: 'Routine' };

    return {
      success: true,
      ticket,
      endorsement,
      similarTickets,
      triage: {
        priority: triageResult.priority,
        priorityLabel: priorityLabels[triageResult.priority] || 'Routine',
        matchedKeywords: triageResult.matchedKeywords,
        slaMinutes: triageResult.slaMinutes,
      },
    };
  }

  /**
   * Find similar open tickets for duplicate detection.
   * Helps doctors see if the issue has already been reported before creating a new ticket.
   */
  async getSimilarTickets(roomId: string, category?: string): Promise<Record<string, unknown>[]> {
    const db = getDb();
    const where: Record<string, unknown> = {
      roomId,
      status: { in: ['open', 'assigned', 'in_progress'] },
    };
    if (category) where.ticketType = category;

    return db.ticket.findMany({
      where,
      include: {
        reporter: { select: { id: true, name: true, email: true } },
      },
      take: 10,
      orderBy: { createdAt: 'desc' },
    });
  }
}

export const endorsementService = new EndorsementService();
