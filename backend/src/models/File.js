const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    originalName: {
      type: String,
      required: true
    },
    displayName: {
      type: String,
      required: true
    },
    publicId: {
      type: String,
      required: true,
      unique: true
    },
    secureUrl: {
      type: String,
      required: true
    },
    resourceType: {
      type: String,
      required: true
    },
    bytes: {
      type: Number,
      required: true
    },
    format: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('File', fileSchema);
