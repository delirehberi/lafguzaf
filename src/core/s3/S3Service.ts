/**
 * Amazon S3 Service
 * Handles image upload to Amazon S3
 * Requires AWS credentials to be configured in .env file
 */

import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import * as FileSystem from 'expo-file-system';

/**
 * S3 Configuration from environment variables
 */
const S3_CONFIG = {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    region: process.env.AWS_REGION || 'us-east-1',
    bucket: process.env.AWS_S3_BUCKET || '',
};

/**
 * Initialize S3 Client
 */
const createS3Client = (): S3Client => {
    return new S3Client({
        region: S3_CONFIG.region,
        credentials: {
            accessKeyId: S3_CONFIG.accessKeyId,
            secretAccessKey: S3_CONFIG.secretAccessKey,
        },
    });
};

/**
 * Generate a unique filename
 * @param originalFilename - Original file name
 * @returns Unique filename with timestamp
 */
const generateUniqueFilename = (originalFilename: string): string => {
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const extension = originalFilename.split('.').pop();
    return `nostr-${timestamp}-${randomString}.${extension}`;
};

/**
 * Upload image to S3
 * @param fileUri - Local file URI
 * @param filename - Optional custom filename
 * @returns Public URL of uploaded image
 */
export const uploadImageToS3 = async (
    fileUri: string,
    filename?: string
): Promise<string> => {
    try {
        // Validate S3 configuration
        if (!S3_CONFIG.accessKeyId || !S3_CONFIG.secretAccessKey || !S3_CONFIG.bucket) {
            throw new Error('S3 credentials not configured. Please check .env file.');
        }

        // Read file as base64
        const fileContent = await FileSystem.readAsStringAsync(fileUri, {
            encoding: FileSystem.EncodingType.Base64,
        });

        // Convert base64 to buffer
        const buffer = Buffer.from(fileContent, 'base64');

        // Generate filename
        const key = filename || generateUniqueFilename(fileUri);

        // Determine content type
        let contentType = 'image/jpeg';
        if (fileUri.toLowerCase().endsWith('.png')) {
            contentType = 'image/png';
        } else if (fileUri.toLowerCase().endsWith('.gif')) {
            contentType = 'image/gif';
        } else if (fileUri.toLowerCase().endsWith('.webp')) {
            contentType = 'image/webp';
        }

        // Create S3 client
        const s3Client = createS3Client();

        // Upload to S3
        const command = new PutObjectCommand({
            Bucket: S3_CONFIG.bucket,
            Key: key,
            Body: buffer,
            ContentType: contentType,
            ACL: 'public-read', // Make the file publicly accessible
        });

        await s3Client.send(command);

        // Return public URL
        const publicUrl = `https://${S3_CONFIG.bucket}.s3.${S3_CONFIG.region}.amazonaws.com/${key}`;
        return publicUrl;
    } catch (error) {
        console.error('Failed to upload image to S3:', error);
        throw new Error('Image upload failed: ' + (error as Error).message);
    }
};

/**
 * Upload multiple images to S3
 * @param fileUris - Array of local file URIs
 * @returns Array of public URLs
 */
export const uploadMultipleImagesToS3 = async (
    fileUris: string[]
): Promise<string[]> => {
    try {
        const uploadPromises = fileUris.map((uri) => uploadImageToS3(uri));
        return await Promise.all(uploadPromises);
    } catch (error) {
        console.error('Failed to upload multiple images:', error);
        throw error;
    }
};

/**
 * Check if S3 is configured
 * @returns true if S3 credentials are present
 */
export const isS3Configured = (): boolean => {
    return !!(
        S3_CONFIG.accessKeyId &&
        S3_CONFIG.secretAccessKey &&
        S3_CONFIG.bucket
    );
};
