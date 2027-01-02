const express = require('express');
const Party = require('../models/Party');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();


router.get('/', async (req, res) => {
  try {
    const parties = await Party.find().sort({ createdAt: -1 });
    res.status(200).json(parties);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const party = await Party.create(req.body);
    res.status(201).json(party);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});


router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const party = await Party.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!party) return res.status(404).json({ message: 'Party not found' });
    res.status(200).json(party);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});


router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Party.findByIdAndDelete(req.params.id);
    res.json({ message: 'Party deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;