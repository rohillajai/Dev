const express = require('express');
const { body, validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/speakers/event/:eventId - List speakers by event
router.get('/event/:eventId', async (req, res) => {
  try {
    const speakers = await prisma.speaker.findMany({
      where: { eventId: req.params.eventId },
      orderBy: { order: 'asc' },
    });
    res.json(speakers);
  } catch (err) {
    console.error('Get speakers error:', err);
    res.status(500).json({ error: 'Failed to fetch speakers.' });
  }
});

// POST /api/speakers - Create speaker (protected)
router.post(
  '/',
  authenticate,
  [
    body('eventId').notEmpty(),
    body('name').trim().notEmpty(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { eventId, name, title, bio, photo, socialLinks, order } = req.body;

      let speakerOrder = order;
      if (speakerOrder === undefined) {
        const last = await prisma.speaker.findFirst({
          where: { eventId },
          orderBy: { order: 'desc' },
        });
        speakerOrder = last ? last.order + 1 : 0;
      }

      const speaker = await prisma.speaker.create({
        data: {
          eventId,
          name,
          title,
          bio,
          photo,
          socialLinks: socialLinks || {},
          order: speakerOrder,
        },
      });

      res.status(201).json(speaker);
    } catch (err) {
      console.error('Create speaker error:', err);
      res.status(500).json({ error: 'Failed to create speaker.' });
    }
  }
);

// PUT /api/speakers/:id - Update speaker (protected)
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { name, title, bio, photo, socialLinks, order } = req.body;

    const data = {};
    if (name !== undefined) data.name = name;
    if (title !== undefined) data.title = title;
    if (bio !== undefined) data.bio = bio;
    if (photo !== undefined) data.photo = photo;
    if (socialLinks !== undefined) data.socialLinks = socialLinks;
    if (order !== undefined) data.order = order;

    const speaker = await prisma.speaker.update({
      where: { id: req.params.id },
      data,
    });

    res.json(speaker);
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Speaker not found.' });
    }
    console.error('Update speaker error:', err);
    res.status(500).json({ error: 'Failed to update speaker.' });
  }
});

// DELETE /api/speakers/:id - Delete speaker (protected)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    await prisma.speaker.delete({ where: { id: req.params.id } });
    res.json({ message: 'Speaker deleted.' });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Speaker not found.' });
    }
    console.error('Delete speaker error:', err);
    res.status(500).json({ error: 'Failed to delete speaker.' });
  }
});

module.exports = router;
