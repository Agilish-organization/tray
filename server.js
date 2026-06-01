require('dotenv').config();
const express = require('express');
const { query } = require('./db/index');

const app = express();
const PORT = process.env.PORT || 3000;

// Parse URL-encoded form bodies
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static('public'));

// Run migrations on startup so the app self-initialises on a fresh DB
async function runMigrations() {
  const fs = require('fs');
  const path = require('path');

  await query(`
    CREATE TABLE IF NOT EXISTS _migrations (
      filename TEXT PRIMARY KEY,
      run_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  const dir = path.join(__dirname, 'migrations');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.sql')).sort();

  for (const file of files) {
    const { rows } = await query('SELECT 1 FROM _migrations WHERE filename=$1', [file]);
    if (rows.length > 0) continue; // already applied

    const sql = fs.readFileSync(path.join(dir, file), 'utf8');
    await query(sql);
    await query('INSERT INTO _migrations (filename) VALUES ($1)', [file]);
    console.log(`Migration applied: ${file}`);
  }
}

// Mount routes
app.use('/', require('./routes/landing'));
app.use('/', require('./routes/admin'));

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok' }));

async function start() {
  if (process.env.DATABASE_URL) {
    try {
      await runMigrations();
    } catch (e) {
      // Non-fatal on startup — log and continue (DB may not be wired yet)
      console.error('Migration error (non-fatal):', e.message);
    }
  }

  app.listen(PORT, () => {
    console.log(`Tray server running on port ${PORT}`);
  });
}

start();
