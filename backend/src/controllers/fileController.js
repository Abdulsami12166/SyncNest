const { v4: uuidv4 } = require('uuid');
const cloudinary = require('../config/cloudinary');
const File = require('../models/File');
const uploadBuffer = require('../utils/cloudinaryUpload');

const listFiles = async (req, res) => {
  const files = await File.find({ owner: req.user._id }).sort({ createdAt: -1 });
  return res.json({ files });
};

const uploadFile = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Please attach a file to upload.' });
  }

  // Keep filenames predictable for the app while forcing a unique cloud asset key.
  const uniqueKey = `${req.user._id}-${Date.now()}-${uuidv4()}`;
  const uploadResult = await uploadBuffer({
    buffer: req.file.buffer,
    folder: 'drive-app',
    publicId: uniqueKey,
    resourceType: 'auto'
  });

  const fileDoc = await File.create({
    owner: req.user._id,
    originalName: req.file.originalname,
    displayName: req.body.displayName?.trim() || req.file.originalname,
    publicId: uploadResult.public_id,
    secureUrl: uploadResult.secure_url,
    resourceType: uploadResult.resource_type,
    bytes: uploadResult.bytes,
    format: uploadResult.format || ''
  });

  return res.status(201).json({
    message: 'File uploaded successfully.',
    file: fileDoc
  });
};

const updateFile = async (req, res) => {
  const fileDoc = await File.findOne({ _id: req.params.id, owner: req.user._id });

  if (!fileDoc) {
    return res.status(404).json({ message: 'File not found.' });
  }

  if (!req.file && !req.body.displayName) {
    return res.status(400).json({ message: 'Provide a new file or a new display name.' });
  }

  if (req.body.displayName) {
    fileDoc.displayName = req.body.displayName.trim();
  }

  if (req.file) {
    const uploadResult = await uploadBuffer({
      buffer: req.file.buffer,
      publicId: fileDoc.publicId,
      resourceType: 'auto',
      overwrite: true
    });

    // Reusing the same public id makes updates feel like a real drive item instead of a new asset.
    fileDoc.originalName = req.file.originalname;
    fileDoc.secureUrl = uploadResult.secure_url;
    fileDoc.resourceType = uploadResult.resource_type;
    fileDoc.bytes = uploadResult.bytes;
    fileDoc.format = uploadResult.format || '';
  }

  await fileDoc.save();

  return res.json({
    message: 'File updated successfully.',
    file: fileDoc
  });
};

const deleteFile = async (req, res) => {
  const fileDoc = await File.findOne({ _id: req.params.id, owner: req.user._id });

  if (!fileDoc) {
    return res.status(404).json({ message: 'File not found.' });
  }

  await cloudinary.uploader.destroy(fileDoc.publicId, {
    resource_type: fileDoc.resourceType
  });

  await fileDoc.deleteOne();

  return res.json({ message: 'File deleted successfully.' });
};

module.exports = {
  listFiles,
  uploadFile,
  updateFile,
  deleteFile
};
