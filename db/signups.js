const { query } = require('./index');

async function insertSignup(email, source) {
  const result = await query(
    `INSERT INTO email_signups (email, source, signed_up_at)
     VALUES ($1, $2, NOW())
     ON CONFLICT (email) DO UPDATE SET source = EXCLUDED.source
     RETURNING *`,
    [email, source || 'landing']
  );
  return result.rows[0];
}

async function countSignups() {
  const result = await query('SELECT COUNT(*)::int AS total FROM email_signups');
  return result.rows[0].total;
}

async function listSignups(limit = 100) {
  const result = await query(
    'SELECT id, email, source, signed_up_at FROM email_signups ORDER BY signed_up_at DESC LIMIT $1',
    [limit]
  );
  return result.rows;
}

module.exports = { insertSignup, countSignups, listSignups };
