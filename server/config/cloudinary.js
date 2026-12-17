const cloudinary = require('cloudinary').v2;

/**
 * Validate and configure Cloudinary using server environment variables.
 * Throws a 503 error if credentials are missing.
 */
const configureCloudinary = () => {
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();

  if (!cloudName || !apiKey || !apiSecret) {
    const error = new Error(
      'Cloudinary credentials are missing. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in server/.env'
    );
    error.statusCode = 503;
    throw error;
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  return cloudinary;
};

/**
 * Upload an in-memory file buffer to Cloudinary via upload_stream.
 */
const uploadBufferToCloudinary = (buffer, options = {}) => {
  const client = configureCloudinary();

  return new Promise((resolve, reject) => {
    const uploadStream = client.uploader.upload_stream(options, (error, result) => {
      if (error) {
        const err = new Error(error.message || 'Cloudinary upload failed');
        err.statusCode = error.http_code || 502;
        return reject(err);
      }
      if (!result || !result.secure_url || !result.public_id) {
        const err = new Error('Cloudinary did not return a valid upload result');
        err.statusCode = 502;
        return reject(err);
      }
      resolve(result);
    });

    uploadStream.end(buffer);
  });
};

/**
 * Delete an asset from Cloudinary by public_id and resource_type.
 */
const deleteFromCloudinary = async (publicId, resourceType = 'image') => {
  const client = configureCloudinary();
  const result = await client.uploader.destroy(publicId, {
    resource_type: resourceType,
  });

  if (result?.result !== 'ok' && result?.result !== 'not found') {
    const err = new Error(`Cloudinary deletion failed: ${result?.result || 'unknown error'}`);
    err.statusCode = 502;
    throw err;
  }

  return result;
};

module.exports = {
  configureCloudinary,
  uploadBufferToCloudinary,
  deleteFromCloudinary,
};
