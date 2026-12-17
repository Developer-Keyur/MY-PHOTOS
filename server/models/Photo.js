const mongoose = require('mongoose');

const photoSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
      default: 'Untitled Photo',
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    imageUrl: {
      type: String,
      required: [true, 'Image URL is required'],
    },
    thumbnailUrl: {
      type: String,
      default: '',
    },
    storageProvider: {
      type: String,
      enum: ['cloudinary', 'imagekit'],
      default: 'cloudinary',
    },
    publicId: {
      type: String,
      default: '',
    },
    resourceType: {
      type: String,
      enum: ['image', 'video'],
      default: 'image',
    },
    // Preserved for backward compatibility with any legacy ImageKit records
    fileId: {
      type: String,
      default: '',
    },
    fileName: {
      type: String,
      default: '',
    },
    fileSize: {
      type: Number,
      default: 0,
    },
    mimeType: {
      type: String,
      default: '',
    },
    width: {
      type: Number,
      default: 0,
    },
    height: {
      type: Number,
      default: 0,
    },
    mediaType: {
      type: String,
      enum: ['image', 'video'],
      default: 'image',
    },
    format: {
      type: String,
      default: 'image',
    },
    isFavorite: {
      type: Boolean,
      default: false,
    },
    isTrash: {
      type: Boolean,
      default: false,
    },
    trashedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Virtual compatibility fields for PhotoLightbox (url, size)
photoSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    ret.url = ret.url || ret.imageUrl;
    ret.size = ret.size ?? ret.fileSize;
    return ret;
  },
});

module.exports = mongoose.model('Photo', photoSchema);
