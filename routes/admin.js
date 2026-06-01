const express = require('express');
const router = express.Router();
const { countViews, viewsByDay } = require('../db/pageviews');
const { countSignups, listSignups } = require('../db/signups');

// Simple admin dashboard — smoke-test metrics at a glance
router.get('/admin', async (req, res) => {
  let totalViews = 0, totalSignups = 0, dailyViews = [], signups = [];

  try { totalViews = await countViews(); } catch (_) {}
  try { totalSignups = await countSignups(); } catch (_) {}
  try { dailyViews = await viewsByDay(7); } catch (_) {}
  try { signups = await listSignups(50); } catch (_) {}

  const maxViews = dailyViews.reduce((m, r) => Math.max(m, r.views), 1);

  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Tray Admin — Smoke-test Dashboard</title>
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
<header class="topbar">
  <span class="brand" style="color:var(--accent)">Tray</span>
  <span style="color:var(--muted);margin-left:8px">/ Admin</span>
  <a href="/" class="btn secondary" style="margin-left:auto">View landing page</a>
</header>
<div class="container">
  <h1>Demand Smoke-test Dashboard</h1>

  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:16px;margin:24px 0">
    <div class="card" style="text-align:center">
      <div style="font-size:2.5rem;font-weight:800;color:var(--accent)">${totalViews}</div>
      <div style="color:var(--muted)">Total page views</div>
    </div>
    <div class="card" style="text-align:center">
      <div style="font-size:2.5rem;font-weight:800;color:var(--accent)">${totalSignups}</div>
      <div style="color:var(--muted)">Email signups</div>
    </div>
    <div class="card" style="text-align:center">
      <div style="font-size:2.5rem;font-weight:800;color:var(--accent)">${totalViews > 0 ? Math.round((totalSignups / totalViews) * 100) : 0}%</div>
      <div style="color:var(--muted)">Conversion rate</div>
    </div>
  </div>

  <div class="card">
    <h2 style="margin-top:0">Page views — last 7 days</h2>
    ${dailyViews.length === 0
      ? '<p style="color:var(--muted)">No views recorded yet.</p>'
      : dailyViews.map(r => `
      <div style="display:flex;align-items:center;gap:12px;margin:8px 0">
        <span style="min-width:90px;font-size:.85rem;color:var(--muted)">${r.day}</span>
        <div style="flex:1;background:var(--line);border-radius:6px;height:20px">
          <div style="width:${Math.round((r.views / maxViews) * 100)}%;background:var(--accent);height:20px;border-radius:6px;min-width:4px"></div>
        </div>
        <span style="min-width:30px;font-weight:600">${r.views}</span>
      </div>`).join('')}
  </div>

  <div class="card">
    <h2 style="margin-top:0">Email signups (latest ${signups.length})</h2>
    ${signups.length === 0
      ? '<p style="color:var(--muted)">No signups yet — share that landing page!</p>'
      : `<table>
      <thead><tr><th>#</th><th>Email</th><th>Source</th><th>Signed up</th></tr></thead>
      <tbody>${signups.map((s, i) => `
        <tr>
          <td style="color:var(--muted)">${i + 1}</td>
          <td>${escapeHtml(s.email)}</td>
          <td><span style="background:var(--accent-weak);color:var(--accent);padding:2px 8px;border-radius:6px;font-size:.8rem">${escapeHtml(s.source)}</span></td>
          <td style="color:var(--muted);font-size:.85rem">${new Date(s.signed_up_at).toLocaleString()}</td>
        </tr>`).join('')}
      </tbody></table>`}
  </div>
</div>
</body>
</html>`);
});

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

module.exports = router;
