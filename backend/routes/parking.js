const express = require('express');
const { getPropertiesByType } = require('../repositories/propertyRepo');

console.log('parking route loaded');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const parking = await getPropertiesByType('parking');
    res.json(Array.isArray(parking) ? parking : []);
  } catch (error) {
    res.json([]);
  }
});

module.exports = router;
console.log("PARKING ROUTE FILE LOADED");