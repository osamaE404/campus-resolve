/**
 * Service Layer — SLA (Service Level Agreement) Management
 * 
 * Handles SLA deadline calculation and auto-escalation logic.
 * Implements the ALARP safety principle for Priority 1 incidents.
 */

import { repositories } from '@/lib/repositories';
import { messagingAdapter } from '@/lib/adapters';
import { TicketEventEmitter } from '@/lib/observers/ticket-events';

const SLA_THRESHOLDS: Record<number, number> = {
  1: 15 * 60 * 1000,      // 15 minutes
  2: 4 * 60 * 60 * 1000,  // 4 hours
  3: 2 * 24 * 60 * 60 * 1000 // 2 days
};

export function calculateSlaDeadline(priority: number): Date {
  const timeout = SLA_THRESHOLDS[priority] || SLA_THRESHOLDS[3];
  return new Date(Date.now() + timeout);
}

export function getSlaTimeRemaining(slaDeadline: string | null): { expired: boolean; minutes: number; hours: number; text: string; urgent: boolean } {
  if (!slaDeadline) return { expired: false, minutes: 0, hours: 0, text: 'No SLA', urgent: false };
  const diff = new Date(slaDeadline).getTime() - Date.now();
  if (diff <= 0) return { expired: true, minutes: 0, hours: 0, text: 'SLA BREACHED', urgent: true };

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) return { expired: false, minutes, hours, text: `${hours}h ${minutes % 60}m remaining`, urgent: false };
  if (minutes <= 15) return { expired: false, minutes, hours: 0, text: `${minutes}m remaining`, urgent: true };
  return { expired: false, minutes, hours: 0, text: `${minutes}m remaining`, urgent: false };
}

export async function checkSlaEscalations(): Promise<number> {
  const overdueTickets = await repositories.tickets.findOverdueSla();
  const emitter = TicketEventEmitter.getInstance();
  let escalatedCount = 0;

  for (const ticket of overdueTickets) {
    await repositories.tickets.update(ticket.id, { status: 'escalated' });
    await repositories.slaEscalations.create({
      ticketId: ticket.id,
      escalatedFromId: ticket.assignedContractorId || undefined,
      reason: `SLA deadline exceeded (15 minutes) for Priority 1 ticket. Auto-escalated per ALARP.`
    });

    await messagingAdapter.sendWhatsApp('+966500000002', `🔴 SLA ESCALATION — Room ${ticket.roomId}: Ticket not acknowledged within 15 min.`);
    await messagingAdapter.sendPush('admin-001', 'SLA Escalation', `Room ${ticket.roomId}: Unacknowledged P1 ticket`);
    await emitter.emit('ticket:escalated', ticket.id, { reason: 'SLA breach' });
    escalatedCount++;
  }

  return escalatedCount;
}
