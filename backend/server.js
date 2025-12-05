require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connect = require('./src/config/db');

const app = express();

const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';
app.use(cors({ origin: CORS_ORIGIN, credentials: true }));
app.use(helmet());
app.use(express.json());
app.use(morgan('dev'));

// routes
app.use('/health', require('./src/routes/health'));
app.use('/api/bets', require('./src/routes/bets'));
app.use('/api/odds', require('./src/routes/odds'));
app.use('/api/ev', require('./src/routes/ev'));
app.use('/api/arb', require('./src/routes/arb'));
app.use('/api/bonus', require('./src/routes/bonus'));

const PORT = process.env.PORT || 10000;

connect().then(() => {
  app.listen(PORT, () => console.log(`Server listening on :${PORT}`));
}).catch(err => {
  console.error('Mongo connection failed:', err.message);
  // Still start so /health works
  app.listen(PORT, () => console.log(`Server listening (no DB) on :${PORT}`));
});

module.exports = app;
