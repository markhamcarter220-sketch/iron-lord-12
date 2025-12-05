const router = require('express').Router();
const { americanToDecimal, kellyFraction } = require('../utils/odds');

router.post('/', (req,res)=>{
  const { american, trueProb, stake=100 } = req.body;
  if (american === undefined || trueProb === undefined) {
    return res.status(400).json({ error: 'american and trueProb required' });
  }
  const dec = americanToDecimal(american);
  const p = Number(trueProb);
  const q = 1 - p;
  const b = dec - 1;
  const evPerDollar = p * b - q;
  const ev = evPerDollar * stake;
  const kelly = kellyFraction(p, american);
  res.json({ american, decimal: dec, trueProb: p, stake, evPerDollar, ev, kelly });
});

module.exports = router;
