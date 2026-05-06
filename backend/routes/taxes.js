const express = require('express');

const { getAllTaxes, createTax } = require('../repositories/taxRepo');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const taxes = await getAllTaxes();
    res.json(Array.isArray(taxes) ? taxes : []);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { taxaVoda, taxaHygiena, date } = req.body || {};

    if (!Number.isFinite(Number(taxaVoda)) || !Number.isFinite(Number(taxaHygiena))) {
      return res.status(400).json({ message: 'Invalid tax values.' });
    }

    const created = await createTax(taxaVoda, taxaHygiena, date);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
