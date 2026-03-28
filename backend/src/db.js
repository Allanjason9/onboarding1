const fs   = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '../../db.json');

const DEFAULT_LOGS = [
  { id: 'PROMPT-001', category: 'Design',  title: 'Form Architecture',   text: 'Build a multi-step onboarding form with 4 sections: Personal Info, Professional Details, Account Security, and Preferences. Include per-step field validation and step navigation.' },
  { id: 'PROMPT-002', category: 'UI/UX',   title: 'UI Design Direction', text: 'Design a professional editorial aesthetic using ink-on-paper tones (cream, charcoal, terracotta accent). Use Syne for headings, DM Sans for body. Animate entries with staggered fadeUp.' },
  { id: 'PROMPT-003', category: 'Logic',   title: 'Validation Logic',    text: 'Validate required fields per-step before advancing. Show inline errors. Validate email format, password strength, and password match on step 3.' },
  { id: 'PROMPT-004', category: 'Data',    title: 'Backend Persistence', text: 'Build a Node.js/Express REST API with JSON file-based persistence. Expose submissions CRUD, stats, prompt-logs, and CSV export endpoints.' },
  { id: 'PROMPT-005', category: 'System',  title: 'Admin Dashboard',     text: 'Admin page: live stats (total, weekly, top country, top referral), searchable/filterable table, detail modal, CSV export, per-row delete, and full prompt documentation log.' },
];

function read() {
  if (!fs.existsSync(DB_PATH)) return { submissions: [], logs: DEFAULT_LOGS };
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  } catch {
    return { submissions: [], logs: DEFAULT_LOGS };
  }
}

function write(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

// Seed on first run
if (!fs.existsSync(DB_PATH)) write({ submissions: [], logs: DEFAULT_LOGS });

module.exports = { read, write, DEFAULT_LOGS };
