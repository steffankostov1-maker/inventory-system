const express = require('express');

const {
  createIndexation,
  getAllIndexations,
} = require('../repositories/indexationRepo');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const indexations = await getAllIndexations();
    res.json(Array.isArray(indexations) ? indexations : []);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

router.post('/', async (req, res) => {
  try {
    const { value, date } = req.body || {};

    if (!Number.isFinite(Number(value))) {
      return res.status(400).json({
        message: 'Value must be a valid number.',
      });
    }

    const createdIndexation = await createIndexation(value, date || null);
    return res.status(201).json(createdIndexation);
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;
