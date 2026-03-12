const express = require('express');
const {
  listFiles,
  uploadFile,
  updateFile,
  deleteFile
} = require('../controllers/fileController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.use(auth);
router.get('/', listFiles);
router.post('/', upload.single('file'), uploadFile);
router.put('/:id', upload.single('file'), updateFile);
router.delete('/:id', deleteFile);

module.exports = router;
