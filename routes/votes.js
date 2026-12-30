const express = require('express');
const Candidate = require('../models/Candidate');
const User = require('../models/User');
const Settings = require('../models/Settings');
const { protect } = require('../middleware/auth');

const router = express.Router();

// POST /api/votes/:candidateId
router.post('/:candidateId', protect, async (req, res) => {
  try {
    const settings = await Settings.findOne();
    if (settings && !settings.votingOpen) {
      return res.status(400).json({ message: 'Voting is closed' });
    }

    const user = await User.findById(req.user._id);
    if (user.hasVoted) {
      return res.status(400).json({ message: 'You have already voted' });
    }

    const candidate = await Candidate.findById(req.params.candidateId);
    if (!candidate) return res.status(404).json({ message: 'Candidate not found' });

    candidate.votes += 1;
    await candidate.save();

    user.hasVoted = true;
    user.votedFor = candidate._id;
    await user.save();

    res.json({ message: 'Vote cast successfully', candidateId: candidate._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/votes/results
router.get('/results', async (req, res) => {
  try {
    const candidates = await Candidate.find().populate('party').sort({ votes: -1 });
    res.json(candidates);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;