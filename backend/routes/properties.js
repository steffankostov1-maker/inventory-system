const express = require('express');
const { getPropertiesByType, createProperty } = require('../repositories/propertyRepo');

const router = express.Router();

router.get('/:type', async (req, res) => {
  try {
    const properties = await getPropertiesByType(req.params.type);
    res.json(properties);
  } catch (error) {
    res.status(error.message === 'Unknown property type' ? 404 : 500).json({
      message: error.message,
    });
  }
});

router.post('/:type', async (req, res) => {
  try {
    const newItem = await createProperty(req.params.type, req.body);
    res.status(201).json(newItem);
  } catch (err) {
    const statusCode = err.message === 'Unknown property type' ? 404 : 500;
    res.status(statusCode).json({ message: err.message });
  }
});

module.exports = router;
