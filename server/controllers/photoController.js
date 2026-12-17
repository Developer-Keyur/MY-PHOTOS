const mongoose = require('mongoose');
const Photo = require('../models/Photo');
const Album = require('../models/Album');
const {
  uploadBufferToCloudinary,
  deleteFromCloudinary,
} = require('../config/cloudinary');

// @desc    Upload a photo or video to Cloudinary and save metadata in MongoDB
// @route   POST /api/photos/upload
// @access  Private
const uploadPhoto = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please select an image or video file to upload' });
    }

    const { title, description } = req.body;
    const isVideo = req.file.mimetype.startsWith('video/');
    const resourceType = isVideo ? 'video' : 'image';

    const uploadResult = await uploadBufferToCloudinary(req.file.buffer, {
      folder: `myphotos/${req.user._id}`,
      resource_type: resourceType,
      use_filename: true,
      unique_filename: true,
    });

    const derivedTitle =
      title && title.trim()
        ? title.trim()
        : req.file.originalname.replace(/\.[^/.]+$/, '');

    const format =
      uploadResult.format ||
      req.file.originalname.split('.').pop()?.toLowerCase() ||
      (isVideo ? 'mp4' : 'jpg');

    const photo = await Photo.create({
      user: req.user._id,
      title: derivedTitle,
      description: description ? description.trim() : '',
      imageUrl: uploadResult.secure_url,
      thumbnailUrl: uploadResult.secure_url,
      storageProvider: 'cloudinary',
      publicId: uploadResult.public_id,
      resourceType: uploadResult.resource_type || resourceType,
      fileName: req.file.originalname,
      fileSize: uploadResult.bytes || req.file.size,
      mimeType: req.file.mimetype,
      mediaType: isVideo ? 'video' : 'image',
      format,
      width: uploadResult.width || 0,
      height: uploadResult.height || 0,
    });

    res.status(201).json({
      message: `${isVideo ? 'Video' : 'Photo'} uploaded successfully`,
      photo,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all photos/videos for the logged-in user
// @route   GET /api/photos
// @access  Private
const getUserPhotos = async (req, res, next) => {
  try {
    const { search, trash } = req.query;
    const showTrash = trash === 'true';

    const query = {
      user: req.user._id,
      isTrash: showTrash ? true : { $ne: true },
    };

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { title: regex },
        { fileName: regex },
        { description: regex },
      ];
    }

    const photos = await Photo.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      count: photos.length,
      photos,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle favorite status of a photo/video owned by the logged-in user
// @route   PATCH /api/photos/:id/favorite
// @access  Private
const toggleFavorite = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid media ID' });
    }

    const photo = await Photo.findById(id);

    if (!photo) {
      return res.status(404).json({ message: 'Media not found' });
    }

    if (photo.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not authorized to update this item' });
    }

    photo.isFavorite = !photo.isFavorite;
    await photo.save();

    res.status(200).json({
      message: photo.isFavorite ? 'Added to favorites' : 'Removed from favorites',
      photo,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Move a photo/video to trash (does not delete cloud asset)
// @route   PATCH /api/photos/:id/trash
// @access  Private
const moveToTrash = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid media ID' });
    }

    const photo = await Photo.findById(id);
    if (!photo) {
      return res.status(404).json({ message: 'Media not found' });
    }

    if (photo.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    photo.isTrash = true;
    photo.trashedAt = new Date();
    await photo.save();

    res.status(200).json({
      message: 'Moved to trash',
      photo,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Restore a photo/video from trash
// @route   PATCH /api/photos/:id/restore
// @access  Private
const restoreFromTrash = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid media ID' });
    }

    const photo = await Photo.findById(id);
    if (!photo) {
      return res.status(404).json({ message: 'Media not found' });
    }

    if (photo.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    photo.isTrash = false;
    photo.trashedAt = null;
    await photo.save();

    res.status(200).json({
      message: 'Restored from trash',
      photo,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Permanently delete a photo/video owned by the logged-in user
// @route   DELETE /api/photos/:id
// @access  Private
const deletePhoto = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid media ID' });
    }

    const photo = await Photo.findById(id);

    if (!photo) {
      return res.status(404).json({ message: 'Media not found' });
    }

    if (photo.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not authorized to delete this item' });
    }

    // Only delete from Cloudinary when this record has a Cloudinary publicId.
    // Legacy ImageKit records (without publicId) are safely skipped here.
    if (photo.publicId) {
      const resourceType =
        photo.resourceType || (photo.mediaType === 'video' ? 'video' : 'image');
      await deleteFromCloudinary(photo.publicId, resourceType);
    }

    await Album.updateMany({ photos: photo._id }, { $pull: { photos: photo._id } });
    await photo.deleteOne();

    res.status(200).json({
      message: 'Deleted permanently',
      id,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadPhoto,
  getUserPhotos,
  toggleFavorite,
  moveToTrash,
  restoreFromTrash,
  deletePhoto,
};
