const express = require('express');
const {
  createCompany,
  getAllCompanies,
} = require('../repositories/companyRepo');

console.log('companies route loaded');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const companies = await getAllCompanies();
    res.json(Array.isArray(companies) ? companies : []);
  } catch (error) {
    res.json([]);
  }
});

router.post('/', async (req, res) => {
  try {
    const nextCompany = await createCompany(req.body);
    res.status(201).json(nextCompany);
  } catch (error) {
    res.status(error.message === 'Company already exists.' ? 409 : 500).json({
      message: error.message,
    });
  }
});

module.exports = router;
