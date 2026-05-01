/**
 * Observer Pattern — Decoupled event system for ticket lifecycle
 * 
 * When a ticket is created, updated, or escalated, observers are notified.
 * This decouples the notification system from the ticket business logic.
 * 
 * Subscribers: NotificationSubscriber, AuditLogSubscriber, SLASubscriber
 */

export type TicketEventType = 
  | 'ticket:created'
  | 'ticket:updated'
  | 'ticket:acknowledged'
  | 'ticket:assigned'
  | 'ticket:escalated'
  | 'ticket:resolved';

export interface TicketEvent {
  type: TicketEventType;
  ticketId: string;
  data: Record<string, unknown>;
  timestamp: Date;
}

export interface IEventSubscriber {
  notify(event: TicketEvent): Promise<void>;
  readonly name: string;
}

export class TicketEventEmitter {
  private subscribers: Map<TicketEventType, IEventSubscriber[]> = new Map();
  private static instance: TicketEventEmitter;

  private constructor() {}

  static getInstance(): TicketEventEmitter {
    if (!TicketEventEmitter.instance) {
      TicketEventEmitter.instance = new TicketEventEmitter();
    }
    return TicketEventEmitter.instance;
  }

  subscribe(eventType: TicketEventType, subscriber: IEventSubscriber): void {
    const existing = this.subscribers.get(eventType) || [];
    existing.push(subscriber);
    this.subscribers.set(eventType, existing);
  }

  unsubscribe(eventType: TicketEventType, subscriberName: string): void {
    const existing = this.subscribers.get(eventType) || [];
    this.subscribers.set(eventType, existing.filter(s => s.name !== subscriberName));
  }

  async emit(eventType: TicketEventType, ticketId: string, data: Record<string, unknown> = {}): Promise<void> {
    const subscribers = this.subscribers.get(eventType) || [];
    const event: TicketEvent = {
      type: eventType,
      ticketId,
      data,
      timestamp: new Date()
    };

    // Fire-and-forget: don't block on subscriber errors (resilience)
    for (const subscriber of subscribers) {
      try {
        await subscriber.notify(event);
      } catch (error) {
        console.error(`[Observer] ${subscriber.name} failed for ${eventType}:`, error);
      }
    }
  }
}

// --- Concrete Subscribers ---

export class NotificationSubscriber implements IEventSubscriber {
  readonly name = 'notification';

  async notify(event: TicketEvent): Promise<void> {
    console.log(`[Observer:Notification] Event ${event.type} for ticket ${event.ticketId}`);
    // Actual notification dispatch is handled by NotificationService
    // This subscriber triggers the service
  }
}

export class AuditLogSubscriber implements IEventSubscriber {
  readonly name = 'audit-log';

  async notify(event: TicketEvent): Promise<void> {
    console.log(`[Observer:AuditLog] ${event.type} — ticket ${event.ticketId} at ${event.timestamp.toISOString()}`);
    // In production, this would write to an audit log table
  }
}

export class SLASubscriber implements IEventSubscriber {
  readonly name = 'sla-monitor';

  async notify(event: TicketEvent): Promise<void> {
    if (event.type === 'ticket:created' && event.data.priority === 1) {
      console.log(`[Observer:SLA] SLA timer started for P1 ticket ${event.ticketId}`);
    }
    if (event.type === 'ticket:acknowledged') {
      console.log(`[Observer:SLA] SLA timer stopped for ticket ${event.ticketId}`);
    }
  }
}

// Initialize default subscribers
export function initializeEventSystem(): void {
  const emitter = TicketEventEmitter.getInstance();
  
  emitter.subscribe('ticket:created', new NotificationSubscriber());
  emitter.subscribe('ticket:created', new AuditLogSubscriber());
  emitter.subscribe('ticket:created', new SLASubscriber());
  
  emitter.subscribe('ticket:acknowledged', new AuditLogSubscriber());
  emitter.subscribe('ticket:acknowledged', new SLASubscriber());
  
  emitter.subscribe('ticket:assigned', new AuditLogSubscriber());
  emitter.subscribe('ticket:assigned', new NotificationSubscriber());
  
  emitter.subscribe('ticket:escalated', new AuditLogSubscriber());
  emitter.subscribe('ticket:escalated', new NotificationSubscriber());
  
  emitter.subscribe('ticket:resolved', new AuditLogSubscriber());
  emitter.subscribe('ticket:resolved', new NotificationSubscriber());
}
