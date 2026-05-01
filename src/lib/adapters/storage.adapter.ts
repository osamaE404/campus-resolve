/**
 * Adapter Pattern — Storage adapter interface
 * 
 * Defines a common interface for file storage operations.
 * The S3Adapter implements this with Amazon S3 (stubbed).
 * A LocalStorageAdapter could be used for development.
 */

export interface IStorageAdapter {
  upload(fileBuffer: Buffer, fileName: string, contentType?: string): Promise<StorageUploadResult>;
  delete(key: string): Promise<boolean>;
  get(key: string): Promise<Buffer | null>;
}

export interface StorageUploadResult {
  success: boolean;
  url: string;
  key: string;
  message: string;
}

// --- Concrete Adapter: S3 (Stubbed) ---
export class S3StorageAdapter implements IStorageAdapter {
  private store = new Map<string, { data: string; contentType: string }>();

  async upload(fileBuffer: Buffer, fileName: string, contentType = 'image/jpeg'): Promise<StorageUploadResult> {
    await new Promise(resolve => setTimeout(resolve, 100)); // Simulate network
    const key = `classresolve-images/${Date.now()}-${fileName}`;
    const url = `/api/tickets/mock-image/${key}`;
    this.store.set(key, { data: fileBuffer.toString('base64'), contentType });
    console.log(`[Adapter:S3] Upload confirmed (stub): ${key}`);
    return { success: true, url, key, message: 'S3 upload confirmed (stub)' };
  }

  async delete(key: string): Promise<boolean> {
    return this.store.delete(key);
  }

  async get(key: string): Promise<Buffer | null> {
    const entry = this.store.get(key);
    return entry ? Buffer.from(entry.data, 'base64') : null;
  }
}

// --- Concrete Adapter: Local Memory (Development) ---
export class LocalStorageAdapter implements IStorageAdapter {
  private store = new Map<string, { data: string; contentType: string }>();

  async upload(fileBuffer: Buffer, fileName: string, contentType = 'image/jpeg'): Promise<StorageUploadResult> {
    const key = `local/${Date.now()}-${fileName}`;
    const url = `/uploads/${key}`;
    this.store.set(key, { data: fileBuffer.toString('base64'), contentType });
    return { success: true, url, key, message: 'Local storage upload confirmed (dev)' };
  }

  async delete(key: string): Promise<boolean> {
    return this.store.delete(key);
  }

  async get(key: string): Promise<Buffer | null> {
    const entry = this.store.get(key);
    return entry ? Buffer.from(entry.data, 'base64') : null;
  }
}
