
'use server';
import 'dotenv/config';
import { v2 as cloudinary } from 'cloudinary';

export const uploadImage = async (formData: FormData): Promise<string> => {
    // Configure Cloudinary inside the function to ensure env vars are loaded.
    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
        secure: true,
    });

    const file = formData.get('file') as File;
    const folder = formData.get('folder') as string;

    if (!file) {
        throw new Error("No file provided in form data.");
    }
    
    const buffer = await file.arrayBuffer();
    const bytes = Buffer.from(buffer);

    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream({
            folder: folder,
            resource_type: "auto"
        }, (err, result) => {
            if (err) {
                console.error("Cloudinary upload error:", err);
                return reject(err.message);
            }
            if (result) {
                resolve(result.secure_url);
            } else {
                reject("Cloudinary upload failed: No result returned.");
            }
        });
        uploadStream.end(bytes);
    });
};
