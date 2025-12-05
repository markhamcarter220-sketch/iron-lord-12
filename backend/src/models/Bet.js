const mongoose = require('mongoose');

const BetSchema = new mongoose.Schema({
  createdAt: { type: Date, default: Date.now },
  sport: String,
  league: String,
  eventId: String,
  matchup: String,
  market: { type: String, default: 'h2h' },
  selection: String,
  book: String,
  american: Number,
  stake: Number,
  trueProb: Number,
  kelly: Number,
  closingAmerican: Number,
  clvPct: Number,
  status: { type: String, enum: ['open','won','lost','push'], default: 'open' }
});

module.exports = mongoose.model('Bet', BetSchema);
