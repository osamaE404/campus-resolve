/**
 * Twilio WhatsApp Service Stub — Mimics Twilio API operations
 * Returns confirmation messages without actual WhatsApp activity
 */

interface TwilioMessageResult {
  success: boolean;
  messageId: string;
  to: string;
  channel: string;
  message: string;
}

// In-memory notification queue (simulates Redis queue)
const notificationQueue: Array<{
  id: string;
  to: string;
  message: string;
  status: 'pending' | 'sent' | 'failed';
  attempts: number;
  createdAt: Date;
}> = [];

export async function sendWhatsAppMessage(
  to: string,
  message: string
): Promise<TwilioMessageResult> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 150));

  const messageId = `SM${Date.now()}${Math.random().toString(36).substring(2, 8)}`;

  console.log(`[TWILIO STUB] WhatsApp message sent to ${to}: "${message.substring(0, 50)}..."`);

  // Add to queue log
  notificationQueue.push({
    id: messageId,
    to,
    message,
    status: 'sent',
    attempts: 1,
    createdAt: new Date()
  });

  return {
    success: true,
    messageId,
    to,
    channel: 'whatsapp',
    message: 'Twilio WhatsApp message confirmed (stub). No actual message was sent.'
  };
}

export async function sendEmailNotification(
  to: string,
  subject: string,
  body: string
): Promise<TwilioMessageResult> {
  await new Promise(resolve => setTimeout(resolve, 100));

  const messageId = `EM${Date.now()}${Math.random().toString(36).substring(2, 8)}`;

  console.log(`[TWILIO STUB] Email sent to ${to}: Subject "${subject}"`);

  return {
    success: true,
    messageId,
    to,
    channel: 'email',
    message: 'Email notification confirmed (stub). No actual email was sent.'
  };
}

export async function sendPushNotification(
  to: string,
  title: string,
  body: string
): Promise<TwilioMessageResult> {
  await new Promise(resolve => setTimeout(resolve, 50));

  const messageId = `PN${Date.now()}${Math.random().toString(36).substring(2, 8)}`;

  console.log(`[TWILIO STUB] Push notification sent to ${to}: "${title}"`);

  return {
    success: true,
    messageId,
    to,
    channel: 'push',
    message: 'Push notification confirmed (stub). No actual notification was sent.'
  };
}

export function getNotificationQueue() {
  return [...notificationQueue];
}

export function clearNotificationQueue() {
  notificationQueue.length = 0;
}
