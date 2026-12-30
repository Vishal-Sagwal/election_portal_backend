const express = require('express');
const Comment = require('../models/Comment');
const Candidate = require('../models/Candidate');
const { protect } = require('../middleware/auth');

const router = express.Router();


router.post('/', protect, async (req, res) => {
  try {
    const { candidateId, text } = req.body;
    if (!candidateId || !text)
      return res.status(400).json({ message: 'candidateId and text required' });

    const candidate = await Candidate.findById(candidateId);
    if (!candidate) return res.status(404).json({ message: 'Candidate not found' });

    const comment = await Comment.create({
      user: req.user._id,
      candidate: candidateId,
      text,
    });
    const populated = await comment.populate('user', 'name');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});



router.get('/:candidateId', async (req, res) => {
  try {
    const comments = await Comment.find({ candidate: req.params.candidateId })
      .populate('user', 'name')
      .sort({ createdAt: -1 });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;