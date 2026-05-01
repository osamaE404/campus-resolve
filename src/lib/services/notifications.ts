/**
 * Notification Worker — Processes notification queue
 * Uses Twilio stub for WhatsApp/Email/Push notifications
 */
import { sendWhatsAppMessage, sendPushNotification, sendEmailNotification } from '../services/twilio';

interface NotificationPayload {
  ticketId: string;
  roomId: string;
  priority: number;
  description: string;
  recipientPhone?: string;
  recipientEmail?: string;
  recipientId: string;
}

export async function processNotification(payload: NotificationPayload): Promise<{
  whatsapp: boolean;
  push: boolean;
  email: boolean;
  message: string;
}> {
  const results = { whatsapp: false, push: false, email: false, message: '' };

  // Priority 1: Immediate WhatsApp + Push to admin and facilities head
  if (payload.priority === 1) {
    const whatsappResult = await sendWhatsAppMessage(
      payload.recipientPhone || '+966500000001',
      `🚨 PRIORITY 1 ALERT — Room ${payload.roomId}: ${payload.description.substring(0, 100)}`
    );
    results.whatsapp = whatsappResult.success;

    const pushResult = await sendPushNotification(
      payload.recipientId,
      'Priority 1 Alert',
      `Room ${payload.roomId}: ${payload.description.substring(0, 50)}`
    );
    results.push = pushResult.success;

    const emailResult = await sendEmailNotification(
      payload.recipientEmail || 'facilities@kau.edu.sa',
      'PRIORITY 1 ALERT — ClassResolve',
      `Room ${payload.roomId} has a life-safety incident: ${payload.description}`
    );
    results.email = emailResult.success;

    results.message = 'Priority 1 notifications dispatched (stub): WhatsApp + Push + Email';
  }
  // Priority 2: WhatsApp to admin
  else if (payload.priority === 2) {
    const whatsappResult = await sendWhatsAppMessage(
      payload.recipientPhone || '+966500000001',
      `⚠️ PRIORITY 2 — Room ${payload.roomId}: ${payload.description.substring(0, 100)}`
    );
    results.whatsapp = whatsappResult.success;

    results.message = 'Priority 2 notifications dispatched (stub): WhatsApp';
  }
  // Priority 3: Daily digest (email)
  else {
    results.message = 'Priority 3: Added to daily digest (stub). No immediate notification.';
  }

  return results;
}
