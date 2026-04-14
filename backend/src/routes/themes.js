const express = require('express');
const { body, validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/themes/presets - Get all preset themes
router.get('/presets', async (req, res) => {
  try {
    const presets = await prisma.theme.findMany({
      where: { isPreset: true },
      orderBy: { name: 'asc' },
    });
    res.json(presets);
  } catch (err) {
    console.error('Get presets error:', err);
    res.status(500).json({ error: 'Failed to fetch preset themes.' });
  }
});

// GET /api/themes/event/:eventId - Get theme for event
router.get('/event/:eventId', async (req, res) => {
  try {
    const theme = await prisma.theme.findFirst({
      where: { eventId: req.params.eventId, isActive: true },
    });
    if (!theme) {
      return res.status(404).json({ error: 'No active theme for this event.' });
    }
    res.json(theme);
  } catch (err) {
    console.error('Get event theme error:', err);
    res.status(500).json({ error: 'Failed to fetch theme.' });
  }
});

// POST /api/themes - Create/save theme (protected)
router.post(
  '/',
  authenticate,
  [
    body('name').trim().notEmpty(),
    body('config').isObject(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { name, config, eventId, isPreset } = req.body;

      const theme = await prisma.theme.create({
        data: {
          name,
          config,
          eventId: eventId || null,
          isPreset: isPreset || false,
          isActive: false,
        },
      });

      res.status(201).json(theme);
    } catch (err) {
      console.error('Create theme error:', err);
      res.status(500).json({ error: 'Failed to create theme.' });
    }
  }
);

// PUT /api/themes/:id - Update theme (protected)
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { name, config, isActive } = req.body;

    const data = {};
    if (name !== undefined) data.name = name;
    if (config !== undefined) data.config = config;
    if (isActive !== undefined) data.isActive = isActive;

    const theme = await prisma.theme.update({
      where: { id: req.params.id },
      data,
    });

    res.json(theme);
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Theme not found.' });
    }
    console.error('Update theme error:', err);
    res.status(500).json({ error: 'Failed to update theme.' });
  }
});

// POST /api/themes/:id/apply - Apply theme to event (protected)
router.post('/:id/apply', authenticate, async (req, res) => {
  try {
    const { eventId } = req.body;
    if (!eventId) {
      return res.status(400).json({ error: 'eventId is required.' });
    }

    const sourceTheme = await prisma.theme.findUnique({
      where: { id: req.params.id },
    });
    if (!sourceTheme) {
      return res.status(404).json({ error: 'Theme not found.' });
    }

    // Deactivate all current themes for this event
    await prisma.theme.updateMany({
      where: { eventId, isActive: true },
      data: { isActive: false },
    });

    let appliedTheme;
    if (sourceTheme.isPreset) {
      // Create a copy of the preset for this event
      appliedTheme = await prisma.theme.create({
        data: {
          name: sourceTheme.name,
          config: sourceTheme.config,
          eventId,
          isPreset: false,
          isActive: true,
        },
      });
    } else if (sourceTheme.eventId === eventId) {
      // Activate the existing theme
      appliedTheme = await prisma.theme.update({
        where: { id: sourceTheme.id },
        data: { isActive: true },
      });
    } else {
      // Copy theme from another event
      appliedTheme = await prisma.theme.create({
        data: {
          name: sourceTheme.name,
          config: sourceTheme.config,
          eventId,
          isPreset: false,
          isActive: true,
        },
      });
    }

    res.json(appliedTheme);
  } catch (err) {
    console.error('Apply theme error:', err);
    res.status(500).json({ error: 'Failed to apply theme.' });
  }
});

module.exports = router;
