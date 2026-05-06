const express = require('express');
const logger = require('../utils/logger');
const {
  createParkingRelation,
  createPavilionRelation,
  createSWarehouseRelation,
  createWarehouseRelation,
  createRelation,
  getAllRelations,
  getParkingRelations,
  getPavilionRelations,
  getSWarehouseRelations,
  updateRelationContractCancellation,
  deleteRelation,
} = require('../repositories/relationRepo');
const { deletePaymentByRelationId } = require('../repositories/paymentRepo');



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

router.get('/s-warehouse', async (req, res) => {
  try {
    const relations = await getSWarehouseRelations();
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
        : error.message === 'Unknown relation type.' ||
            error.message.startsWith('Missing required fields:')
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
        : error.message === 'Unknown relation type.' ||
            error.message.startsWith('Missing required fields:')
          ? 400
          : 500;

    res.status(statusCode).json({ message: error.message });
  }
});

router.post('/pavilion', async (req, res) => {
  try {
    const nextRelation = await createPavilionRelation(req.body);
    res.status(201).json(nextRelation);
  } catch (error) {
    const statusCode =
      error.message === 'Relation already exists.'
        ? 409
        : error.message === 'Unknown relation type.' ||
            error.message.startsWith('Missing required fields:')
          ? 400
          : 500;

    res.status(statusCode).json({ message: error.message });
  }
});

router.post('/s-warehouse', async (req, res) => {
  try {
    const nextRelation = await createSWarehouseRelation(req.body);
    res.status(201).json(nextRelation);
  } catch (error) {
    const statusCode =
      error.message === 'Relation already exists.'
        ? 409
        : error.message === 'Unknown relation type.' ||
            error.message.startsWith('Missing required fields:')
          ? 400
          : 500;

    res.status(statusCode).json({ message: error.message });
  }
});

router.post('/warehouse', async (req, res) => {
  try {
    const nextRelation = await createWarehouseRelation(req.body);
    res.status(201).json(nextRelation);
  } catch (error) {
    const statusCode =
      error.message === 'Relation already exists.'
        ? 409
        : error.message === 'Unknown relation type.' ||
            error.message.startsWith('Missing required fields:')
          ? 400
          : 500;

    res.status(statusCode).json({ message: error.message });
  }
});

router.put('/:id/contract-cancellation', async (req, res) => {
  try {
    if (req.body?.active && !req.body?.endDate) {
      return res.status(400).json({
        message: 'Крайната дата е задължителна.',
      });
    }

    const updatedRelation = await updateRelationContractCancellation(req.params.id, {
      active: Boolean(req.body?.active),
      startDate: req.body?.active ? new Date().toISOString() : null,
      endDate: req.body?.active ? req.body?.endDate || null : null,
      description: req.body?.active ? req.body?.description || '' : '',
    });

    logger.info('[RELATION UPDATED]', updatedRelation.id, 'contractCancellation');
    res.json(updatedRelation);
  } catch (error) {
    const statusCode = error.message === 'Relation not found.' ? 404 : 500;
    res.status(statusCode).json({ message: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    await deleteRelation(id);
    await deletePaymentByRelationId(id);

    res.status(200).json({ message: 'Relation and payment deleted.' });
  } catch (error) {
    const statusCode = error.message.includes('not found') ? 404 : 500;
    res.status(statusCode).json({ message: error.message });
  }
});

module.exports = router;
