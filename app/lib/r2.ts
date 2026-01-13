import { S3Client, PutObjectCommand, DeleteObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import { v4 as uuidv4 } from 'uuid';
import * as path from 'path';

// R2 Configuration
const R2_ENDPOINT = process.env.R2_ENDPOINT;
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME;
const R2_PUBLIC_URL = process.env.R2_PUBLIC_URL;

// Validate environment variables
if (!R2_ENDPOINT || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET_NAME || !R2_PUBLIC_URL) {
  const missing = [];
  if (!R2_ENDPOINT) missing.push('R2_ENDPOINT');
  if (!R2_ACCESS_KEY_ID) missing.push('R2_ACCESS_KEY_ID');
  if (!R2_SECRET_ACCESS_KEY) missing.push('R2_SECRET_ACCESS_KEY');
  if (!R2_BUCKET_NAME) missing.push('R2_BUCKET_NAME');
  if (!R2_PUBLIC_URL) missing.push('R2_PUBLIC_URL');

  throw new Error(
    `Missing required R2 environment variables: ${missing.join(', ')}. ` +
    'Please check your .env file.'
  );
}

// Initialize S3 Client for R2
export const s3Client = new S3Client({
  region: 'auto', // R2 uses 'auto' as region
  endpoint: R2_ENDPOINT,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID,
    secretAccessKey: R2_SECRET_ACCESS_KEY,
  },
});

// Export bucket name for testing
export const R2_BUCKET_NAME_EXPORT = R2_BUCKET_NAME;

/**
 * Allowed MIME types for image uploads
 */
export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
] as const;

/**
 * Type for allowed image MIME types
 */
export type AllowedImageType = typeof ALLOWED_IMAGE_TYPES[number];

/**
 * Maximum file size (10MB in bytes)
 */
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

/**
 * Generate a unique file key with optional prefix
 */
export function generateUniqueKey(
  originalFilename: string,
  prefix?: string
): string {
  // Get file extension
  const ext = path.extname(originalFilename).toLowerCase();

  // Generate UUID for unique filename
  const uniqueId = uuidv4();

  // Sanitize original filename (remove special characters, keep only alphanumeric, dash, underscore)
  const sanitized = originalFilename
    .replace(ext, '')
    .replace(/[^a-zA-Z0-9-_]/g, '_')
    .substring(0, 50); // Limit length

  // Construct key with optional prefix
  const filename = `${sanitized}_${uniqueId}${ext}`;

  if (prefix) {
    // Ensure prefix doesn't start/end with slash
    const cleanPrefix = prefix.replace(/^\/+|\/+$/g, '');
    return `${cleanPrefix}/${filename}`;
  }

  return filename;
}

/**
 * Get MIME type from file extension
 */
export function getMimeTypeFromExtension(filename: string): string | null {
  const ext = path.extname(filename).toLowerCase();
  const mimeMap: Record<string, string> = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
  };
  return mimeMap[ext] || null;
}

/**
 * Upload file to R2
 */
export async function uploadFile(
  file: File | Buffer,
  key: string,
  contentType?: string
): Promise<string> {
  try {
    // Convert File to Buffer if needed
    let fileBuffer: Buffer;
    let finalContentType = contentType;

    if (file instanceof File) {
      const arrayBuffer = await file.arrayBuffer();
      fileBuffer = Buffer.from(arrayBuffer);

      // Use file's MIME type if not provided
      if (!finalContentType) {
        finalContentType = file.type || getMimeTypeFromExtension(file.name) || 'application/octet-stream';
      }
    } else {
      fileBuffer = file;
      finalContentType = finalContentType || 'application/octet-stream';
    }

    // Upload to R2
    const command = new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
      Body: fileBuffer,
      ContentType: finalContentType,
      // Cache control for public images
      CacheControl: 'public, max-age=31536000, immutable',
    });

    await s3Client.send(command);

    // Return public URL
    return getFileUrl(key);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    throw new Error(`Failed to upload file to R2: ${errorMessage}`);
  }
}

/**
 * Delete file from R2
 */
export async function deleteFile(key: string): Promise<void> {
  try {
    const command = new DeleteObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
    });

    await s3Client.send(command);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    throw new Error(`Failed to delete file from R2: ${errorMessage}`);
  }
}

/**
 * Check if file exists in R2
 */
export async function fileExists(key: string): Promise<boolean> {
  try {
    const command = new HeadObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
    });

    await s3Client.send(command);
    return true;
  } catch {
    return false;
  }
}

/**
 * Get public URL for a file
 */
export function getFileUrl(key: string): string {
  if (!R2_PUBLIC_URL) {
    throw new Error('R2_PUBLIC_URL is not configured');
  }

  // Remove leading slash from key if present
  const cleanKey = key.startsWith('/') ? key.substring(1) : key;

  // Ensure public URL doesn't end with slash
  const cleanPublicUrl = R2_PUBLIC_URL.endsWith('/')
    ? R2_PUBLIC_URL.substring(0, R2_PUBLIC_URL.length - 1)
    : R2_PUBLIC_URL;

  return `${cleanPublicUrl}/${R2_BUCKET_NAME}/${cleanKey}`;
}

/**
 * Extract key from R2 public URL
 */
export function getKeyFromUrl(url: string): string | null {
  if (!R2_PUBLIC_URL) {
    return null;
  }

  if (!url.startsWith(R2_PUBLIC_URL)) {
    return null;
  }

  const key = url.replace(R2_PUBLIC_URL, '').replace(/^\//, '');
  return key || null;
}
