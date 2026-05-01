/**
 * Factory Pattern — Creates notification objects based on priority and context
 * 
 * Encapsulates the logic for determining what type of notification
 * to create based on the ticket's priority level.
 */

export interface NotificationPayload {
  ticketId: string;
  roomId: string;
  priority: number;
  description: string;
  recipientId: string;
  recipientPhone?: string;
  recipientEmail?: string;
}

export interface NotificationPlan {
  channels: Array<{ type: 'whatsapp' | 'email' | 'push'; recipient: string; message: string; urgency: 'high' | 'medium' | 'low' }>;
  priority: number;
  digestEligible: boolean;
}

export class NotificationFactory {
  /**
   * Creates a notification plan based on ticket priority
   * Priority 1 → WhatsApp + Push + Email (all channels, high urgency)
   * Priority 2 → WhatsApp + Email (medium urgency)
   * Priority 3 → Email digest only (low urgency)
   */
  static createPlan(payload: NotificationPayload): NotificationPlan {
    const { ticketId, roomId, priority, description, recipientId, recipientPhone, recipientEmail } = payload;
    const truncatedDesc = description.substring(0, 100);

    if (priority === 1) {
      return {
        channels: [
          { type: 'whatsapp', recipient: recipientPhone || '+966500000001', message: `🚨 PRIORITY 1 — Room ${roomId}: ${truncatedDesc}`, urgency: 'high' },
          { type: 'push', recipient: recipientId, message: `Room ${roomId}: ${truncatedDesc}`, urgency: 'high' },
          { type: 'email', recipient: recipientEmail || 'facilities@kau.edu.sa', message: `PRIORITY 1 ALERT — Room ${roomId}: ${description}`, urgency: 'high' },
        ],
        priority: 1,
        digestEligible: false
      };
    }

    if (priority === 2) {
      return {
        channels: [
          { type: 'whatsapp', recipient: recipientPhone || '+966500000001', message: `⚠️ PRIORITY 2 — Room ${roomId}: ${truncatedDesc}`, urgency: 'medium' },
          { type: 'email', recipient: recipientEmail || 'admin@kau.edu.sa', message: `Urgent: Room ${roomId}: ${description}`, urgency: 'medium' },
        ],
        priority: 2,
        digestEligible: false
      };
    }

    return {
      channels: [
        { type: 'email', recipient: recipientEmail || 'admin@kau.edu.sa', message: `Daily Digest: Room ${roomId}: ${truncatedDesc}`, urgency: 'low' },
      ],
      priority: 3,
      digestEligible: true
    };
  }
}
