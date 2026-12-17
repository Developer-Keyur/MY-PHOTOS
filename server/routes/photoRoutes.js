const express = require('express');
const {
  uploadPhoto,
  getUserPhotos,
  toggleFavorite,
  moveToTrash,
  restoreFromTrash,
  deletePhoto,
} = require('../controllers/photoController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);

router.post('/upload', upload.single('photo'), uploadPhoto);
router.get('/', getUserPhotos);
router.patch('/:id/favorite', toggleFavorite);
router.patch('/:id/trash', moveToTrash);
router.patch('/:id/restore', restoreFromTrash);
router.delete('/:id', deletePhoto);

module.exports = router;
