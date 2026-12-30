const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema(
  {
    votingOpen: { type: Boolean, default: true },
    electionTitle: { type: String, default: 'US Presidential Election' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Settings', settingsSchema);