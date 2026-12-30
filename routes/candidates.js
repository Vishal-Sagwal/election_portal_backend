const express = require('express');
const Candidate = require('../models/Candidate');
const Comment = require('../models/Comment');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();


router.get('/', async (req, res) => {
  try {
    const candidates = await Candidate.find().populate('party').sort({ createdAt: -1 });
    res.json(candidates);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


router.get('/:id', async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id).populate('party');
    if (!candidate) return res.status(404).json({ message: 'Candidate not found' });
    const comments = await Comment.find({ candidate: candidate._id })
      .populate('user', 'name')
      .sort({ createdAt: -1 });
    res.json({ candidate, comments });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const candidate = await Candidate.create(req.body);
    res.status(201).json(candidate);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});


router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!candidate) return res.status(404).json({ message: 'Candidate not found' });
    res.json(candidate);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});


router.patch('/:id/theme', protect, adminOnly, async (req, res) => {
  try {
    const allowed = ['primary', 'secondary', 'accent', 'text', 'cardBg', 'gradient'];
    const theme = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) theme[key] = req.body[key];
    }
    const candidate = await Candidate.findByIdAndUpdate(
      req.params.id,
      { $set: { theme } },
      { new: true }
    ).populate('party');
    if (!candidate) return res.status(404).json({ message: 'Candidate not found' });
    res.json(candidate);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});


router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Candidate.findByIdAndDelete(req.params.id);
    await Comment.deleteMany({ candidate: req.params.id });
    res.json({ message: 'Candidate deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;