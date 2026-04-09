const express = require('express');
const {
  createParkingRelation,
  createPavilionRelation,
  createRelation,
  getAllRelations,
  getParkingRelations,
  getPavilionRelations,
} = require('../repositories/relationRepo');



const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const relations = await getAllRelations();
    res.json(relations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/parking', async (req, res) => {
  try {
    const relations = await getParkingRelations();
    res.json(relations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/pavilion', async (req, res) => {
  try {
    const relations = await getPavilionRelations();
    res.json(relations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const nextRelation = await createRelation(req.body);
    res.status(201).json(nextRelation);
  } catch (error) {
    const statusCode =
      error.message === 'Relation already exists.'
        ? 409
        : error.message === 'Unknown relation type.'
          ? 400
          : 500;

    res.status(statusCode).json({ message: error.message });
  }
});

router.post('/parking', async (req, res) => {
  try {
    const nextRelation = await createParkingRelation(req.body);
    res.status(201).json(nextRelation);
  } catch (error) {
    const statusCode =
      error.message === 'Relation already exists.'
        ? 409
        : error.message === 'Unknown relation type.'
          ? 400
          : 500;

    res.status(statusCode).json({ message: error.message });
  }
});

router.post('/pavilion', async (req, res) => {
  try {
    console.log('1 RAW BODY', req.body);
    console.log('🔥🔥🔥 NEW ROUTE HIT 🔥🔥🔥');
      console.log('👉 BEFORE createPavilionRelation');
    const nextRelation = await createPavilionRelation(req.body);
     console.log('👉 AFTER createPavilionRelation');
    res.status(201).json(nextRelation);
  } catch (error) {
    const statusCode =
      error.message === 'Relation already exists.'
        ? 409
        : error.message === 'Unknown relation type.'
          ? 400
          : 500;

    res.status(statusCode).json({ message: error.message });
  }
});

module.exports = router;
