const router = require('express').Router();
const { americanToDecimal } = require('../utils/odds');

router.post('/calc', (req,res)=>{
  const { type='bet_credit', stake=100, american, trueProb, refundAmerican } = req.body;
  const p = Number(trueProb);
  const q = 1 - p;

  if (type === 'bet_credit') {
    const dec = americanToDecimal(american);
    const winnings = (dec - 1) * stake;
    const ev = p * winnings + q * 0;
    return res.json({ type, stake, american, trueProb: p, ev });
  }

  if (type === 'risk_free') {
    const dec1 = americanToDecimal(american);
    const dec2 = americanToDecimal(refundAmerican || american);
    const firstWin = p * ((dec1 - 1) * stake);
    const firstLose = q * (p * ((dec2 - 1) * stake));
    const ev = firstWin + firstLose;
    return res.json({ type, stake, american, refundAmerican: refundAmerican || american, trueProb: p, ev });
  }

  res.status(400).json({ error: 'Unknown bonus type' });
});

module.exports = router;
