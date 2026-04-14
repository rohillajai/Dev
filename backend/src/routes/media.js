const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

const uploadDir = path.resolve(process.env.UPLOAD_DIR || './uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp|svg|mp4|webm|mov/;
  const ext = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mime = allowedTypes.test(file.mimetype.split('/')[1]);
  if (ext || mime) {
    cb(null, true);
  } else {
    cb(new Error('Only image and video files are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
});

// POST /api/media/upload - Upload file (protected)
router.post('/upload', authenticate, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    const { eventId, altText } = req.body;
    if (!eventId) {
      // Clean up the uploaded file
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: 'eventId is required.' });
    }

    const isVideo = /mp4|webm|mov/.test(path.extname(req.file.originalname).toLowerCase());

    const media = await prisma.media.create({
      data: {
        eventId,
        url: `/uploads/${req.file.filename}`,
        altText: altText || req.file.originalname,
        type: isVideo ? 'VIDEO' : 'IMAGE',
      },
    });

    res.status(201).json(media);
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: 'Failed to upload file.' });
  }
});

// GET /api/media/event/:eventId - List media for event
router.get('/event/:eventId', async (req, res) => {
  try {
    const media = await prisma.media.findMany({
      where: { eventId: req.params.eventId },
      orderBy: { createdAt: 'desc' },
    });
    res.json(media);
  } catch (err) {
    console.error('Get media error:', err);
    res.status(500).json({ error: 'Failed to fetch media.' });
  }
});

// DELETE /api/media/:id - Delete media (protected)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const media = await prisma.media.findUnique({
      where: { id: req.params.id },
    });
    if (!media) {
      return res.status(404).json({ error: 'Media not found.' });
    }

    // Delete file from disk
    const filePath = path.join(uploadDir, path.basename(media.url));
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await prisma.media.delete({ where: { id: req.params.id } });

    res.json({ message: 'Media deleted.' });
  } catch (err) {
    console.error('Delete media error:', err);
    res.status(500).json({ error: 'Failed to delete media.' });
  }
});

module.exports = router;
