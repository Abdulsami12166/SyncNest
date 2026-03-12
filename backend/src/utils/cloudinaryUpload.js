const { Readable } = require('stream');
const cloudinary = require('../config/cloudinary');

const uploadBuffer = ({ buffer, folder, publicId, resourceType, overwrite = false }) =>
  new Promise((resolve, reject) => {
    const options = {
      resource_type: resourceType,
      overwrite,
      unique_filename: false,
      use_filename: false
    };

    if (folder) {
      options.folder = folder;
    }

    if (publicId) {
      options.public_id = publicId;
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      options,
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(result);
      }
    );

    Readable.from(buffer).pipe(uploadStream);
  });

module.exports = uploadBuffer;
