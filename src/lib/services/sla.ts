/**
 * SLA Service — Handles SLA timers and auto-escalation
 */
import { getDb } from '@/lib/db';
import { sendWhatsAppMessage, sendPushNotification } from '../services/twilio';

const SLA_THRESHOLDS = {
  1: 15 * 60 * 1000,    // 15 minutes in ms
  2: 4 * 60 * 60 * 1000, // 4 hours in ms
  3: 2 * 24 * 60 * 60 * 1000 // 2 days in ms
};

export function calculateSlaDeadline(priority: number): Date {
  const timeout = SLA_THRESHOLDS[priority as keyof typeof SLA_THRESHOLDS] || SLA_THRESHOLDS[3];
  return new Date(Date.now() + timeout);
}

export async function checkSlaEscalations(): Promise<number> {
  const db = getDb();
  const now = new Date();

  // Find overdue Priority 1 tickets that haven't been acknowledged
  const overdueTickets = await db.ticket.findMany({
    where: {
      priority: 1,
      status: { in: ['open', 'escalated'] },
      slaDeadline: { lt: now },
      acknowledgedAt: null
    }
  });

  let escalatedCount = 0;

  for (const ticket of overdueTickets) {
    // Escalate the ticket
    await db.ticket.update({
      where: { id: ticket.id },
      data: { status: 'escalated' }
    });

    // Log the escalation
    await db.slaEscalation.create({
      data: {
        ticketId: ticket.id,
        escalatedFromId: ticket.assignedContractorId,
        reason: `SLA deadline exceeded (${15} minutes) for Priority 1 ticket. Auto-escalated.`
      }
    });

    // Send escalation notification (stub)
    await sendWhatsAppMessage(
      '+966500000002', // Facilities head number
      `🔴 SLA ESCALATION — Room ${ticket.roomId}: Ticket ${ticket.id.substring(0, 8)} has not been acknowledged within 15 minutes. Please respond immediately.`
    );

    await sendPushNotification(
      'admin-001',
      'SLA Escalation',
      `Room ${ticket.roomId}: Unacknowledged Priority 1 ticket escalated`
    );

    escalatedCount++;
  }

  return escalatedCount;
}

export function getSlaTimeRemaining(slaDeadline: Date | null): { expired: boolean; minutes: number; hours: number } {
  if (!slaDeadline) return { expired: false, minutes: 0, hours: 0 };

  const now = new Date();
  const diff = slaDeadline.getTime() - now.getTime();

  if (diff <= 0) {
    return { expired: true, minutes: 0, hours: 0 };
  }

  return {
    expired: false,
    minutes: Math.floor(diff / (60 * 1000)),
    hours: Math.floor(diff / (60 * 60 * 1000))
  };
}
