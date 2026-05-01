/**
 * Adapter Pattern — Messaging adapter interface
 * 
 * Defines a common interface for sending notifications.
 * The TwilioAdapter implements WhatsApp/Email/Push (stubbed).
 */

export interface IMessagingAdapter {
  sendWhatsApp(to: string, message: string): Promise<MessagingResult>;
  sendEmail(to: string, subject: string, body: string): Promise<MessagingResult>;
  sendPush(userId: string, title: string, body: string): Promise<MessagingResult>;
}

export interface MessagingResult {
  success: boolean;
  messageId: string;
  channel: string;
  message: string;
}

// --- Concrete Adapter: Twilio (Stubbed) ---
export class TwilioMessagingAdapter implements IMessagingAdapter {
  async sendWhatsApp(to: string, message: string): Promise<MessagingResult> {
    await new Promise(resolve => setTimeout(resolve, 150));
    const messageId = `SM${Date.now()}${Math.random().toString(36).substring(2, 8)}`;
    console.log(`[Adapter:Twilio] WhatsApp to ${to}: "${message.substring(0, 50)}..." (stub)`);
    return { success: true, messageId, channel: 'whatsapp', message: 'WhatsApp sent (stub)' };
  }

  async sendEmail(to: string, subject: string, body: string): Promise<MessagingResult> {
    await new Promise(resolve => setTimeout(resolve, 100));
    const messageId = `EM${Date.now()}${Math.random().toString(36).substring(2, 8)}`;
    console.log(`[Adapter:Twilio] Email to ${to}: "${subject}" (stub)`);
    return { success: true, messageId, channel: 'email', message: 'Email sent (stub)' };
  }

  async sendPush(userId: string, title: string, body: string): Promise<MessagingResult> {
    await new Promise(resolve => setTimeout(resolve, 50));
    const messageId = `PN${Date.now()}${Math.random().toString(36).substring(2, 8)}`;
    console.log(`[Adapter:Twilio] Push to ${userId}: "${title}" (stub)`);
    return { success: true, messageId, channel: 'push', message: 'Push sent (stub)' };
  }
}
