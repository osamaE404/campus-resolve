/**
 * Adapter Pattern — Central export for all adapters
 * 
 * Swappable implementations: To switch from S3 to local storage,
 * simply change the adapter instance here. All consumers remain unchanged.
 */
export { S3StorageAdapter, LocalStorageAdapter } from './storage.adapter';
export type { IStorageAdapter, StorageUploadResult } from './storage.adapter';

export { TwilioMessagingAdapter } from './messaging.adapter';
export type { IMessagingAdapter, MessagingResult } from './messaging.adapter';

export { EntraIDAuthAdapter, getDemoUsers } from './auth.adapter';
export type { IAuthAdapter, AuthResult, TokenValidationResult } from './auth.adapter';

// Default adapter instances (Singleton-like)
import { S3StorageAdapter } from './storage.adapter';
import { TwilioMessagingAdapter } from './messaging.adapter';
import { EntraIDAuthAdapter } from './auth.adapter';

export const storageAdapter = new S3StorageAdapter();
export const messagingAdapter = new TwilioMessagingAdapter();
export const authAdapter = new EntraIDAuthAdapter();
