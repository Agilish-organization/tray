const { query } = require('./index');

async function recordView(path, referrer, userAgent) {
  await query(
    `INSERT INTO page_views (path, referrer, user_agent, viewed_at)
     VALUES ($1, $2, $3, NOW())`,
    [path, referrer || null, userAgent || null]
  );
}

async function countViews() {
  const result = await query('SELECT COUNT(*)::int AS total FROM page_views');
  return result.rows[0].total;
}

async function viewsByDay(days = 7) {
  const result = await query(
    `SELECT DATE(viewed_at) AS day, COUNT(*)::int AS views
     FROM page_views
     WHERE viewed_at >= NOW() - ($1 || ' days')::interval
     GROUP BY day ORDER BY day`,
    [days]
  );
  return result.rows;
}

module.exports = { recordView, countViews, viewsByDay };
