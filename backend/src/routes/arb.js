const router = require('express').Router();
const axios = require('axios');
const { americanToDecimal } = require('../utils/odds');

router.get('/scan', async (req,res)=>{
  try {
    const sport = req.query.sport || 'basketball_nba';
    const apiKey = process.env.ODDS_API_KEY;
    if(!apiKey) return res.status(500).json({ error: 'Missing ODDS_API_KEY' });
    const url = `https://api.the-odds-api.com/v4/sports/${sport}/odds/?regions=us&markets=h2h&oddsFormat=american&apiKey=${apiKey}`;
    const { data } = await axios.get(url, { timeout: 15000 });

    const opps = [];
    for (const ev of data) {
      const outcomeMap = {};
      (ev.bookmakers || []).forEach(bm => {
        (bm.markets || []).forEach(mk => {
          (mk.outcomes || []).forEach(out => {
            const name = out.name;
            const price = out.price;
            if (!outcomeMap[name] || price > outcomeMap[name].price) {
              outcomeMap[name] = { price, book: bm.title };
            }
          });
        });
      });
      const outcomes = Object.values(outcomeMap);
      if (outcomes.length >= 2) {
        const invSum = outcomes.slice(0,2).reduce((sum, o)=> sum + 1/americanToDecimal(o.price), 0);
        if (invSum < 1) {
          const margin = (1 - invSum) * 100;
          opps.push({
            id: ev.id,
            commence_time: ev.commence_time,
            home: ev.home_team,
            away: ev.away_team,
            best: outcomes.slice(0,2),
            edgePct: margin
          });
        }
      }
    }

    res.json({ count: opps.length, opportunities: opps });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
