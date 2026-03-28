const router = require('express').Router();
const db = require('../db');

/* ── GET /api/stats ── */
router.get('/stats', (req, res) => {
  const { submissions } = db.read();
  const weekAgo  = Date.now() - 7 * 86_400_000;
  const thisWeek = submissions.filter(s => new Date(s.timestamp) >= weekAgo).length;

  const byCountry = {};
  const byReferral = {};
  submissions.forEach(s => {
    if (s.country)  byCountry[s.country]   = (byCountry[s.country]   || 0) + 1;
    if (s.referral) byReferral[s.referral] = (byReferral[s.referral] || 0) + 1;
  });

  const top = obj => Object.entries(obj).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';

  res.json({
    total:       submissions.length,
    thisWeek,
    topCountry:  top(byCountry),
    topReferral: top(byReferral),
    byCountry,
    byReferral,
  });
});

/* ── GET /api/prompt-logs ── */
router.get('/prompt-logs', (req, res) => {
  res.json(db.read().logs || db.DEFAULT_LOGS);
});

/* ── GET /api/export/csv ── */
router.get('/export/csv', (req, res) => {
  const { submissions } = db.read();
  if (!submissions.length) return res.status(404).json({ error: 'No submissions to export' });

  const keys = ['referenceId','firstName','lastName','email','phone','dob','country',
                 'company','jobTitle','department','referral','username','timezone','goals','timestamp'];

  const rows = [
    keys.join(','),
    ...submissions.map(s => keys.map(k => JSON.stringify(s[k] ?? '')).join(',')),
  ];

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="nexus_submissions.csv"');
  res.send(rows.join('\n'));
});

/* ── GET /api/health ── */
router.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime(), ts: new Date().toISOString() });
});

module.exports = router;
