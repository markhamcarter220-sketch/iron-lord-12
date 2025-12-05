const router = require('express').Router();
const Bet = require('../models/Bet');
const { clvPct } = require('../utils/odds');

router.get('/', async (req,res)=>{
  const items = await Bet.find().sort({ createdAt: -1 }).limit(200);
  res.json(items);
});

router.post('/', async (req,res)=>{
  const data = req.body || {};
  const bet = await Bet.create(data);
  res.json(bet);
});

router.patch('/:id', async (req,res)=>{
  const { closingAmerican, status } = req.body;
  const bet = await Bet.findById(req.params.id);
  if(!bet) return res.status(404).json({ error: 'Not found' });
  if (typeof closingAmerican !== 'undefined') {
    bet.closingAmerican = closingAmerican;
    bet.clvPct = clvPct(bet.american, closingAmerican);
  }
  if (status) bet.status = status;
  await bet.save();
  res.json(bet);
});

module.exports = router;
