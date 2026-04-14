const express = require('express');
const { body, validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/sections/event/:eventId - Get all sections for event
router.get('/event/:eventId', async (req, res) => {
  try {
    const sections = await prisma.section.findMany({
      where: { eventId: req.params.eventId },
      orderBy: { order: 'asc' },
    });
    res.json(sections);
  } catch (err) {
    console.error('Get sections error:', err);
    res.status(500).json({ error: 'Failed to fetch sections.' });
  }
});

// POST /api/sections - Create section (protected)
router.post(
  '/',
  authenticate,
  [
    body('eventId').notEmpty(),
    body('type').isIn(['HERO', 'ABOUT', 'AGENDA', 'SPEAKERS', 'SPONSORS', 'GALLERY', 'CONTACT']),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { eventId, type, title, content, order, isVisible } = req.body;

      // Auto-determine order if not provided
      let sectionOrder = order;
      if (sectionOrder === undefined) {
        const lastSection = await prisma.section.findFirst({
          where: { eventId },
          orderBy: { order: 'desc' },
        });
        sectionOrder = lastSection ? lastSection.order + 1 : 0;
      }

      const section = await prisma.section.create({
        data: {
          eventId,
          type,
          title,
          content: content || {},
          order: sectionOrder,
          isVisible: isVisible !== undefined ? isVisible : true,
        },
      });

      res.status(201).json(section);
    } catch (err) {
      console.error('Create section error:', err);
      res.status(500).json({ error: 'Failed to create section.' });
    }
  }
);

// PUT /api/sections/reorder - Reorder sections (protected)
router.put(
  '/reorder',
  authenticate,
  [body('sections').isArray()],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { sections } = req.body; // [{ id, order }, ...]

      const updates = sections.map((s) =>
        prisma.section.update({
          where: { id: s.id },
          data: { order: s.order },
        })
      );

      await prisma.$transaction(updates);

      res.json({ message: 'Sections reordered.' });
    } catch (err) {
      console.error('Reorder sections error:', err);
      res.status(500).json({ error: 'Failed to reorder sections.' });
    }
  }
);

// PUT /api/sections/:id - Update section (protected)
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { type, title, content, order, isVisible } = req.body;

    const data = {};
    if (type !== undefined) data.type = type;
    if (title !== undefined) data.title = title;
    if (content !== undefined) data.content = content;
    if (order !== undefined) data.order = order;
    if (isVisible !== undefined) data.isVisible = isVisible;

    const section = await prisma.section.update({
      where: { id: req.params.id },
      data,
    });

    res.json(section);
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Section not found.' });
    }
    console.error('Update section error:', err);
    res.status(500).json({ error: 'Failed to update section.' });
  }
});

// PUT /api/sections/:id/toggle - Toggle section visibility (protected)
router.put('/:id/toggle', authenticate, async (req, res) => {
  try {
    const section = await prisma.section.findUnique({
      where: { id: req.params.id },
    });
    if (!section) {
      return res.status(404).json({ error: 'Section not found.' });
    }

    const updated = await prisma.section.update({
      where: { id: req.params.id },
      data: { isVisible: !section.isVisible },
    });

    res.json(updated);
  } catch (err) {
    console.error('Toggle section error:', err);
    res.status(500).json({ error: 'Failed to toggle section.' });
  }
});

// DELETE /api/sections/:id - Delete section (protected)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    await prisma.section.delete({ where: { id: req.params.id } });
    res.json({ message: 'Section deleted.' });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Section not found.' });
    }
    console.error('Delete section error:', err);
    res.status(500).json({ error: 'Failed to delete section.' });
  }
});

module.exports = router;
