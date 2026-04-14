const express = require('express');
const { body, validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/agenda/event/:eventId - List agenda items by event
router.get('/event/:eventId', async (req, res) => {
  try {
    const items = await prisma.agendaItem.findMany({
      where: { eventId: req.params.eventId },
      orderBy: [{ order: 'asc' }, { startTime: 'asc' }],
    });
    res.json(items);
  } catch (err) {
    console.error('Get agenda error:', err);
    res.status(500).json({ error: 'Failed to fetch agenda items.' });
  }
});

// POST /api/agenda - Create agenda item (protected)
router.post(
  '/',
  authenticate,
  [
    body('eventId').notEmpty(),
    body('title').trim().notEmpty(),
    body('startTime').isISO8601(),
    body('endTime').isISO8601(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { eventId, title, description, startTime, endTime, speaker, track, order } = req.body;

      let itemOrder = order;
      if (itemOrder === undefined) {
        const last = await prisma.agendaItem.findFirst({
          where: { eventId },
          orderBy: { order: 'desc' },
        });
        itemOrder = last ? last.order + 1 : 0;
      }

      const item = await prisma.agendaItem.create({
        data: {
          eventId,
          title,
          description,
          startTime: new Date(startTime),
          endTime: new Date(endTime),
          speaker,
          track,
          order: itemOrder,
        },
      });

      res.status(201).json(item);
    } catch (err) {
      console.error('Create agenda item error:', err);
      res.status(500).json({ error: 'Failed to create agenda item.' });
    }
  }
);

// PUT /api/agenda/:id - Update agenda item (protected)
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { title, description, startTime, endTime, speaker, track, order } = req.body;

    const data = {};
    if (title !== undefined) data.title = title;
    if (description !== undefined) data.description = description;
    if (startTime !== undefined) data.startTime = new Date(startTime);
    if (endTime !== undefined) data.endTime = new Date(endTime);
    if (speaker !== undefined) data.speaker = speaker;
    if (track !== undefined) data.track = track;
    if (order !== undefined) data.order = order;

    const item = await prisma.agendaItem.update({
      where: { id: req.params.id },
      data,
    });

    res.json(item);
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Agenda item not found.' });
    }
    console.error('Update agenda item error:', err);
    res.status(500).json({ error: 'Failed to update agenda item.' });
  }
});

// DELETE /api/agenda/:id - Delete agenda item (protected)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    await prisma.agendaItem.delete({ where: { id: req.params.id } });
    res.json({ message: 'Agenda item deleted.' });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Agenda item not found.' });
    }
    console.error('Delete agenda item error:', err);
    res.status(500).json({ error: 'Failed to delete agenda item.' });
  }
});

module.exports = router;
