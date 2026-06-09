const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const db = require('./core/db');
const { errorHandler } = require('./core/errors');

const authRoutes = require('./modules/auth/auth.routes');
const marketsRoutes = require('./modules/markets/markets.routes');
const tradesRoutes = require('./modules/trades/trades.routes');
const portfolioRoutes = require('./modules/portfolio/portfolio.routes');
const adminRoutes = require('./modules/admin/admin.routes');
const settingsRoutes = require('./modules/settings/settings.routes');

db.load();

const app = express();
app.use(cors({ origin: env.corsOrigin === '*' ? true : env.corsOrigin.split(',') }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true, time: new Date().toISOString() }));

app.use('/api/auth', authRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/markets', marketsRoutes);
app.use('/api/markets', tradesRoutes); // /:id/buy /:id/sell live here
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/admin', adminRoutes);

app.use(errorHandler);

const port = env.port;
app.listen(port, () => {
  console.log(`[server] listening on http://localhost:${port}`);
});
