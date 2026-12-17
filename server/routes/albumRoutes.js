const express = require('express');
const {
  createAlbum,
  getUserAlbums,
  getAlbumById,
  addPhotoToAlbum,
  removePhotoFromAlbum,
  deleteAlbum,
} = require('../controllers/albumController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', createAlbum);
router.get('/', getUserAlbums);
router.get('/:id', getAlbumById);
router.post('/:id/photos', addPhotoToAlbum);
router.delete('/:id/photos/:photoId', removePhotoFromAlbum);
router.delete('/:id', deleteAlbum);

module.exports = router;
