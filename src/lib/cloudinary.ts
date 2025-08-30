
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export const uploadImage = async (file: File, folder: string): Promise<string> => {
    const buffer = await file.arrayBuffer();
    const bytes = Buffer.from(buffer);

    return new Promise(async (resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream({
            folder: folder,
            resource_type: "auto"
        }, (err, result) => {
            if (err) {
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
