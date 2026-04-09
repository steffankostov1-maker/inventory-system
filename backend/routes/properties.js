const express = require('express');
const { getPropertiesByType } = require('../repositories/propertyRepo');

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

module.exports = router;
