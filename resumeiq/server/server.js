const fs = require('fs');
const path = require('path');
const config = require('./config/env');
require('./config/db'); // creates the SQLite file and tables on first run
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: config.clientOrigin }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => res.json({ ok: true, engine: config.geminiKey ? `gemini (${config.geminiModel}) with rule-based fallback` : 'rule-based' }));
app.use('/api', routes);
app.use('/api', notFound);

// After `npm run build` in client/, the backend can also serve the built site on one port.
const dist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
}
app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`ResumeIQ API running on http://localhost:${config.port}`);
  console.log(config.geminiKey ? `Analysis engine: Gemini (${config.geminiModel}) with rule-based fallback` : 'Analysis engine: rule-based (no GEMINI_API_KEY set)');
});
