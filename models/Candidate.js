const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    party: { type: mongoose.Schema.Types.ObjectId, ref: 'Party', default: null },
    isIndependent: { type: Boolean, default: false },
    age: { type: Number },
    photoUrl: { type: String },
    education: [{ type: String }],
    background: { type: String },
    experience: [{ type: String }],
    agenda: { type: String },
    mainPoints: [{ type: String }],
    promises: [{ type: String }],
    votes: { type: Number, default: 0 },

    // Per-candidate theme set by admin
    theme: {
      primary: { type: String, default: '#1e3a8a' },
      secondary: { type: String, default: '#3b82f6' },
      accent: { type: String, default: '#f59e0b' },
      text: { type: String, default: '#ffffff' },
      cardBg: { type: String, default: '#ffffff' },
      gradient: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Candidate', candidateSchema);