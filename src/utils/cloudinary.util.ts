import { v2 as cloudinary } from 'cloudinary';

export class CloudinaryUtil {
  static async getAllImages() {
    try {
      const result = await cloudinary.api.resources({ resource_type: 'image' });
      return result.resources;
    } catch (error) {
      throw new Error('Failed to fetch images');
    }
  }

  static async uploadImage(fileBase64: string) {
    try {
      const result = await cloudinary.uploader.upload(fileBase64, {
        folder: 'uploads',
      });
      return {
        publicId: result.public_id,
        url: result.secure_url,
      };
    } catch (error) {
      throw new Error('Failed to upload image');
    }
  }

  static async updateImage(publicId: string, fileBase64: string) {
    try {
      const result = await cloudinary.uploader.upload(fileBase64, {
        public_id: `uploads/${publicId}`,
        overwrite: true,
      });
      return {
        publicId: result.public_id,
        url: result.secure_url,
      };
    } catch (error) {
      throw new Error('Failed to update image');
    }
  }

  static async deleteImage(publicId: string) {
    try {
      await cloudinary.uploader.destroy(publicId);
      return { message: 'Image deleted successfully' };
    } catch (error) {
      throw new Error('Failed to delete image');
    }
  }
}
