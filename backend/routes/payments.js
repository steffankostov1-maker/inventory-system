const express = require('express');
const { getAllPayments, addAdditionalTax, recordPayment } = require('../repositories/paymentRepo');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const payments = await getAllPayments();
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/:paymentId/additional-tax', async (req, res) => {
  try {
    const { paymentId } = req.params;
    const { reason, amount, text } = req.body || {};

    if (!reason || amount == null || Number.isNaN(Number(amount))) {
      return res.status(400).json({ message: 'Invalid reason or amount.' });
    }

    const updated = await addAdditionalTax(paymentId, {
      reason: String(reason),
      amount: Number(amount),
      text: String(text || '').trim(),
    });
    res.json(updated);
  } catch (err) {
    const status = err.message === 'Payment not found' ? 404 : 500;
    res.status(status).json({ message: err.message });
  }
});

router.post('/:paymentId/record-payment', async (req, res) => {
  try {
    const { paymentId } = req.params;
    const updated = await recordPayment(paymentId);
    res.json(updated);
  } catch (err) {
    const status = err.message === 'Payment not found' ? 404 : 500;
    res.status(status).json({ message: err.message });
  }
});

module.exports = router;
