const express = require('express');
const router = express.Router();
const { syncRelations } = require('../repositories/relationRepo');

router.post('/sync-relations', async (req, res) => {
  try {
    await syncRelations();
    res.json({ message: 'Relations synced successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;