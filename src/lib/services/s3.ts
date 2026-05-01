/**
 * S3 Service Stub — Mimics Amazon S3 operations
 * Returns confirmation messages without actual S3 activity
 */

interface S3UploadResult {
  success: boolean;
  url: string;
  key: string;
  message: string;
}

interface S3DeleteResult {
  success: boolean;
  message: string;
}

// In-memory store for "uploaded" images (simulates S3 bucket)
const imageStore = new Map<string, { data: string; contentType: string; uploadedAt: Date }>();

export async function uploadImage(
  fileBuffer: Buffer,
  fileName: string,
  contentType: string = 'image/jpeg'
): Promise<S3UploadResult> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 100));

  const key = `classresolve-images/${Date.now()}-${fileName}`;
  const url = `/api/tickets/mock-image/${key}`;

  // Store in memory
  imageStore.set(key, {
    data: fileBuffer.toString('base64'),
    contentType,
    uploadedAt: new Date()
  });

  console.log(`[S3 STUB] Image uploaded successfully: ${key}`);

  return {
    success: true,
    url,
    key,
    message: 'S3 upload confirmed (stub). Image stored locally in memory.'
  };
}

export async function deleteImage(key: string): Promise<S3DeleteResult> {
  await new Promise(resolve => setTimeout(resolve, 50));

  const deleted = imageStore.delete(key);

  if (deleted) {
    console.log(`[S3 STUB] Image deleted: ${key}`);
    return {
      success: true,
      message: 'S3 delete confirmed (stub). Image removed from local memory.'
    };
  }

  return {
    success: false,
    message: 'S3 delete failed (stub). Image not found in local memory.'
  };
}

export async function getImage(key: string): Promise<Buffer | null> {
  const entry = imageStore.get(key);
  if (entry) {
    return Buffer.from(entry.data, 'base64');
  }
  return null;
}

export function listImages(): string[] {
  return Array.from(imageStore.keys());
}
