const express      = require('express');
const cors         = require('cors');
const path         = require('path');
const submissions  = require('./routes/submissions');
const misc         = require('./routes/misc');
const errorHandler = require('./middleware/errorHandler');

const app  = express();
const PORT = process.env.PORT || 4000;

// ── Middleware ───────────────────────────────────────────────
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());

// Request logger (dev)
if (process.env.NODE_ENV !== 'production') {
  app.use((req, _res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });
}

// ── API Routes ──────────────────────────────────────────────
app.use('/api', misc);
app.use('/api/submissions', submissions);

// ── Serve React build in production ─────────────────────────
if (process.env.NODE_ENV === 'production') {
  const build = path.join(__dirname, '../../frontend/build');
  app.use(express.static(build));
  app.get('*', (_req, res) => res.sendFile(path.join(build, 'index.html')));
}

// ── Error handler ────────────────────────────────────────────
app.use(errorHandler);

// ── Start ────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n✅  Nexus API  →  http://localhost:${PORT}/api`);
  console.log(`   Health      →  http://localhost:${PORT}/api/health\n`);
});
