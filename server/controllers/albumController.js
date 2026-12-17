const mongoose = require('mongoose');
const Album = require('../models/Album');
const Photo = require('../models/Photo');

// @desc    Create a new album
// @route   POST /api/albums
// @access  Private
const createAlbum = async (req, res, next) => {
  try {
    const { title, description } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Album title is required' });
    }

    const album = await Album.create({
      title: title.trim(),
      description: description ? description.trim() : '',
      owner: req.user._id,
      photos: [],
    });

    res.status(201).json({
      message: 'Album created successfully',
      album,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all albums for the logged-in user
// @route   GET /api/albums
// @access  Private
const getUserAlbums = async (req, res, next) => {
  try {
    const albums = await Album.find({ owner: req.user._id })
      .populate({
        path: 'photos',
        match: { isTrash: { $ne: true } },
        select: 'title imageUrl thumbnailUrl mediaType format createdAt',
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: albums.length,
      albums,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single album by ID
// @route   GET /api/albums/:id
// @access  Private
const getAlbumById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid album ID' });
    }

    const album = await Album.findById(id).populate({
      path: 'photos',
      match: { isTrash: { $ne: true } },
      options: { sort: { createdAt: -1 } },
    });

    if (!album) {
      return res.status(404).json({ message: 'Album not found' });
    }

    if (album.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not authorized to access this album' });
    }

    res.status(200).json({ album });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a photo/video to an album
// @route   POST /api/albums/:id/photos
// @access  Private
const addPhotoToAlbum = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { photoId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(photoId)) {
      return res.status(400).json({ message: 'Invalid album or photo ID' });
    }

    const [album, photo] = await Promise.all([Album.findById(id), Photo.findById(photoId)]);

    if (!album) {
      return res.status(404).json({ message: 'Album not found' });
    }
    if (!photo) {
      return res.status(404).json({ message: 'Photo not found' });
    }

    if (
      album.owner.toString() !== req.user._id.toString() ||
      photo.user.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const alreadyAdded = album.photos.some((pid) => pid.toString() === photoId);
    if (!alreadyAdded) {
      album.photos.push(photo._id);
      await album.save();
    }

    res.status(200).json({
      message: alreadyAdded ? 'Photo is already in this album' : 'Added to album',
      album,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove a photo/video from an album
// @route   DELETE /api/albums/:id/photos/:photoId
// @access  Private
const removePhotoFromAlbum = async (req, res, next) => {
  try {
    const { id, photoId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(photoId)) {
      return res.status(400).json({ message: 'Invalid album or photo ID' });
    }

    const album = await Album.findById(id);
    if (!album) {
      return res.status(404).json({ message: 'Album not found' });
    }

    if (album.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    album.photos = album.photos.filter((pid) => pid.toString() !== photoId);
    await album.save();

    res.status(200).json({
      message: 'Removed from album',
      album,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an album
// @route   DELETE /api/albums/:id
// @access  Private
const deleteAlbum = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid album ID' });
    }

    const album = await Album.findById(id);
    if (!album) {
      return res.status(404).json({ message: 'Album not found' });
    }

    if (album.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await album.deleteOne();

    res.status(200).json({
      message: 'Album deleted successfully',
      id,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAlbum,
  getUserAlbums,
  getAlbumById,
  addPhotoToAlbum,
  removePhotoFromAlbum,
  deleteAlbum,
};
