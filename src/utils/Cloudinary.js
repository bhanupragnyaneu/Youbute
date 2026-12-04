import fs from 'fs';
import cloudinary from 'cloudinary';

cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const uploadImageToCloudinary = async (localFilePath) => {
  try {
    if (!localFilePath) { return null; }
    const response = await cloudinary.v2.uploader.upload(localFilePath, {
      resource_type: "auto" ,
    });
    fs.unlinkSync(localFilePath); // Delete the local file after upload
    return response;
  } catch (error) {
    console.error('Error uploading image to Cloudinary:', error);
    fs.unlinkSync(localFilePath); // Delete the local file even if upload fails
    return null;
  }
};