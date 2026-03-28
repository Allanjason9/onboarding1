const router = require('express').Router();
const { v4: uuid } = require('uuid');
const db = require('../db');

/* ── GET /api/submissions ── */
router.get('/', (req, res) => {
  const { search = '', country = '' } = req.query;
  let list = [...db.read().submissions].reverse();

  if (search) {
    const q = search.toLowerCase();
    list = list.filter(s =>
      `${s.firstName} ${s.lastName}`.toLowerCase().includes(q) ||
      (s.email || '').toLowerCase().includes(q) ||
      (s.username || '').toLowerCase().includes(q)
    );
  }
  if (country) list = list.filter(s => s.country === country);

  res.json(list);
});

/* ── GET /api/submissions/:id ── */
router.get('/:id', (req, res) => {
  const sub = db.read().submissions.find(s => s.id === req.params.id);
  if (!sub) return res.status(404).json({ error: 'Submission not found' });
  res.json(sub);
});

/* ── POST /api/submissions ── */
router.post('/', (req, res) => {
  const b = req.body;

  // Required-field validation
  const required = ['firstName', 'lastName', 'email', 'dob', 'country', 'company', 'jobTitle', 'username', 'password'];
  for (const f of required) {
    if (!b[f]?.toString().trim()) {
      return res.status(400).json({ error: `Missing required field: ${f}` });
    }
  }

  // Email format
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email)) {
    return res.status(400).json({ error: 'Invalid email address' });
  }

  // Password length
  if (b.password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }

  // Username constraints
  if (b.username.trim().length < 4 || /\s/.test(b.username)) {
    return res.status(400).json({ error: 'Username must be at least 4 chars with no spaces' });
  }

  // Duplicate username check
  const existing = db.read().submissions;
  if (existing.some(s => s.username === b.username.trim())) {
    return res.status(409).json({ error: 'Username already taken' });
  }

  const record = {
    ...b,
    id:          uuid(),
    referenceId: 'NX-' + Date.now().toString(36).toUpperCase(),
    password:    '[REDACTED]',   // never persist plaintext passwords
    timestamp:   new Date().toISOString(),
    status:      'active',
  };

  const data = db.read();
  data.submissions.push(record);
  db.write(data);

  console.log(`[NEW] ${record.referenceId} — ${record.firstName} ${record.lastName}`);
  res.status(201).json({ success: true, referenceId: record.referenceId, id: record.id });
});

/* ── DELETE /api/submissions (clear all) ── */
router.delete('/', (req, res) => {
  const data = db.read();
  const count = data.submissions.length;
  data.submissions = [];
  db.write(data);
  res.json({ success: true, deleted: count });
});

/* ── DELETE /api/submissions/:id ── */
router.delete('/:id', (req, res) => {
  const data = db.read();
  const idx  = data.submissions.findIndex(s => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Submission not found' });
  data.submissions.splice(idx, 1);
  db.write(data);
  res.json({ success: true });
});

module.exports = router;
