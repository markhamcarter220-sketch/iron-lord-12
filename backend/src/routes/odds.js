const router = require('express').Router();
const axios = require('axios');

router.get('/', async (req,res)=>{
  try {
    const sport = req.query.sport || 'basketball_nba';
    const regions = req.query.regions || 'us';
    const markets = req.query.markets || 'h2h,spreads,totals';
    const apiKey = process.env.ODDS_API_KEY;
    if(!apiKey) return res.status(500).json({ error: 'Missing ODDS_API_KEY' });
    const url = `https://api.the-odds-api.com/v4/sports/${sport}/odds/?regions=${regions}&markets=${markets}&oddsFormat=american&apiKey=${apiKey}`;
    const { data } = await axios.get(url, { timeout: 15000 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
