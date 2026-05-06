const express = require('express');
const { getPropertiesByType, createProperty } = require('../repositories/propertyRepo');



const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const parking = await getPropertiesByType('parking');
    res.json(Array.isArray(parking) ? parking : []);
  } catch (error) {
    res.json([]);
  }
});

router.post('/', async (req, res) => {
  try {
    const newItem = await createProperty('parking', req.body);
    res.status(201).json(newItem);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
