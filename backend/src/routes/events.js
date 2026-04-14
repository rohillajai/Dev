const express = require('express');
const { body, validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');
const { authenticate, authenticateOptional } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

// GET /api/events - List all published events (public)
router.get('/', authenticateOptional, async (req, res) => {
  try {
    const { page = 1, limit = 20, all } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const includeAll = all === 'true';
    if (includeAll && !req.user) {
      return res.status(403).json({ error: 'Authentication required to view all events.' });
    }
    const where = includeAll ? {} : { isPublished: true };

    const [events, total] = await Promise.all([
      prisma.event.findMany({
        where,
        orderBy: { date: 'desc' },
        skip,
        take: parseInt(limit),
        include: {
          themes: { where: { isActive: true }, take: 1 },
          _count: { select: { sections: true, speakers: true, sponsors: true } },
        },
      }),
      prisma.event.count({ where }),
    ]);

    res.json({ events, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    console.error('List events error:', err);
    res.status(500).json({ error: 'Failed to fetch events.' });
  }
});

// GET /api/events/:slug - Get event by slug with all relations (public)
router.get('/:slug', authenticateOptional, async (req, res) => {
  try {
    const event = await prisma.event.findUnique({
      where: { slug: req.params.slug },
      include: {
        sections: { orderBy: { order: 'asc' } },
        themes: { where: { isActive: true }, take: 1 },
        speakers: { orderBy: { order: 'asc' } },
        sponsors: { orderBy: { order: 'asc' } },
        agendaItems: { orderBy: { order: 'asc' } },
        media: { orderBy: { createdAt: 'desc' } },
      },
    });

    if (!event || (!event.isPublished && !req.user)) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    const result = {
      ...event,
      theme: event.themes[0] || null,
    };
    delete result.themes;

    res.json(result);
  } catch (err) {
    console.error('Get event error:', err);
    res.status(500).json({ error: 'Failed to fetch event.' });
  }
});

// POST /api/events - Create event (protected)
router.post(
  '/',
  authenticate,
  [
    body('title').trim().notEmpty(),
    body('date').isISO8601(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { title, description, date, venue, heroImage, isPublished } = req.body;

      let slug = slugify(title);
      const existing = await prisma.event.findUnique({ where: { slug } });
      if (existing) {
        slug = `${slug}-${Date.now().toString(36)}`;
      }

      const event = await prisma.event.create({
        data: {
          title,
          slug,
          description,
          date: new Date(date),
          venue,
          heroImage,
          isPublished: isPublished || false,
        },
      });

      res.status(201).json(event);
    } catch (err) {
      console.error('Create event error:', err);
      res.status(500).json({ error: 'Failed to create event.' });
    }
  }
);

// PUT /api/events/:id - Update event (protected)
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { title, description, date, venue, heroImage, isPublished } = req.body;

    const data = {};
    if (title !== undefined) {
      data.title = title;
      data.slug = slugify(title);
      const existing = await prisma.event.findFirst({
        where: { slug: data.slug, NOT: { id: req.params.id } },
      });
      if (existing) {
        data.slug = `${data.slug}-${Date.now().toString(36)}`;
      }
    }
    if (description !== undefined) data.description = description;
    if (date !== undefined) data.date = new Date(date);
    if (venue !== undefined) data.venue = venue;
    if (heroImage !== undefined) data.heroImage = heroImage;
    if (isPublished !== undefined) data.isPublished = isPublished;

    const event = await prisma.event.update({
      where: { id: req.params.id },
      data,
    });

    res.json(event);
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Event not found.' });
    }
    console.error('Update event error:', err);
    res.status(500).json({ error: 'Failed to update event.' });
  }
});

// DELETE /api/events/:id - Delete event (protected)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    await prisma.event.delete({ where: { id: req.params.id } });
    res.json({ message: 'Event deleted.' });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Event not found.' });
    }
    console.error('Delete event error:', err);
    res.status(500).json({ error: 'Failed to delete event.' });
  }
});

module.exports = router;
