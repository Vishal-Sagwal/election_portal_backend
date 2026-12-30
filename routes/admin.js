const express = require('express');
const Settings = require('../models/Settings');
const Candidate = require('../models/Candidate');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();


router.get('/settings', async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) settings = await Settings.create({ votingOpen: true });
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


router.put('/settings', protect, adminOnly, async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) settings = new Settings();
    if (typeof req.body.votingOpen === 'boolean')
      settings.votingOpen = req.body.votingOpen;
    if (req.body.electionTitle) settings.electionTitle = req.body.electionTitle;
    await settings.save();
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
 

router.get('/results', protect, adminOnly, async (req, res) => {
  try {
    const settings = await Settings.findOne();
    const candidates = await Candidate.find().populate('party').sort({ votes: -1 });
    const totalVotes = candidates.reduce((sum, c) => sum + c.votes, 0);
    const winner = candidates[0] || null;
    res.json({
      votingOpen: settings ? settings.votingOpen : true,
      totalVotes,
      winner,
      candidates,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;