const express = require('express');
const { body, validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/sponsors/event/:eventId - List sponsors by event
router.get('/event/:eventId', async (req, res) => {
  try {
    const sponsors = await prisma.sponsor.findMany({
      where: { eventId: req.params.eventId },
      orderBy: [{ tier: 'asc' }, { order: 'asc' }],
    });
    res.json(sponsors);
  } catch (err) {
    console.error('Get sponsors error:', err);
    res.status(500).json({ error: 'Failed to fetch sponsors.' });
  }
});

// POST /api/sponsors - Create sponsor (protected)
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

      const { eventId, name, logo, website, tier, order } = req.body;

      let sponsorOrder = order;
      if (sponsorOrder === undefined) {
        const last = await prisma.sponsor.findFirst({
          where: { eventId },
          orderBy: { order: 'desc' },
        });
        sponsorOrder = last ? last.order + 1 : 0;
      }

      const sponsor = await prisma.sponsor.create({
        data: {
          eventId,
          name,
          logo,
          website,
          tier: tier || 'SILVER',
          order: sponsorOrder,
        },
      });

      res.status(201).json(sponsor);
    } catch (err) {
      console.error('Create sponsor error:', err);
      res.status(500).json({ error: 'Failed to create sponsor.' });
    }
  }
);

// PUT /api/sponsors/:id - Update sponsor (protected)
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { name, logo, website, tier, order } = req.body;

    const data = {};
    if (name !== undefined) data.name = name;
    if (logo !== undefined) data.logo = logo;
    if (website !== undefined) data.website = website;
    if (tier !== undefined) data.tier = tier;
    if (order !== undefined) data.order = order;

    const sponsor = await prisma.sponsor.update({
      where: { id: req.params.id },
      data,
    });

    res.json(sponsor);
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Sponsor not found.' });
    }
    console.error('Update sponsor error:', err);
    res.status(500).json({ error: 'Failed to update sponsor.' });
  }
});

// DELETE /api/sponsors/:id - Delete sponsor (protected)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    await prisma.sponsor.delete({ where: { id: req.params.id } });
    res.json({ message: 'Sponsor deleted.' });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Sponsor not found.' });
    }
    console.error('Delete sponsor error:', err);
    res.status(500).json({ error: 'Failed to delete sponsor.' });
  }
});

module.exports = router;
