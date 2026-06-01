const express = require('express');
const router = express.Router();
const { recordView } = require('../db/pageviews');
const { insertSignup, countSignups } = require('../db/signups');

// Track every landing page hit
router.get('/', async (req, res) => {
  try {
    await recordView('/', req.headers['referer'] || req.headers['referrer'], req.headers['user-agent']);
  } catch (_) {
    // Non-fatal: don't block page render if DB is unavailable
  }

  let signupCount = 0;
  try {
    signupCount = await countSignups();
  } catch (_) {}

  const msg = req.query.msg || '';
  const err = req.query.err || '';

  res.send(renderLanding(signupCount, msg, err));
});

// Email signup form submission
router.post('/signup', async (req, res) => {
  const email = (req.body.email || '').trim().toLowerCase();

  if (!email || !email.includes('@')) {
    return res.redirect(303, '/?err=' + encodeURIComponent('Please enter a valid email address.'));
  }

  try {
    await insertSignup(email, req.body.source || 'landing');
    return res.redirect(303, '/?msg=' + encodeURIComponent("You're on the list! We'll be in touch soon."));
  } catch (e) {
    console.error('Signup error:', e.message);
    return res.redirect(303, '/?err=' + encodeURIComponent('Something went wrong. Please try again.'));
  }
});

function renderLanding(signupCount, msg, err) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Tray — Stop Overpaying Delivery Platforms</title>
  <link rel="stylesheet" href="/styles.css">
  <style>
    .hero{text-align:center;padding:80px 20px 60px}
    .hero h1{font-size:clamp(2rem,5vw,3.5rem);margin:0 0 20px;letter-spacing:-.03em}
    .hero p{font-size:1.2rem;color:var(--muted);max-width:560px;margin:0 auto 36px}
    .signup-form{display:flex;gap:10px;max-width:480px;margin:0 auto;flex-wrap:wrap}
    .signup-form input[type=email]{flex:1;min-width:200px}
    .platforms{display:flex;justify-content:center;gap:16px;flex-wrap:wrap;margin:48px 0 0}
    .platform-badge{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:10px 18px;font-weight:600;font-size:.9rem}
    .stat-row{display:flex;justify-content:center;gap:40px;margin:60px 0;flex-wrap:wrap}
    .stat{text-align:center}
    .stat .num{font-size:2.4rem;font-weight:800;color:var(--accent);letter-spacing:-.04em}
    .stat .label{font-size:.9rem;color:var(--muted)}
    .features{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin:40px 0}
    .waitlist-count{font-size:.85rem;color:var(--muted);margin-top:10px;text-align:center}
  </style>
</head>
<body>
<header class="topbar">
  <span class="brand" style="color:var(--accent)">Tray</span>
  <span style="color:var(--muted);font-size:.9rem;margin-left:auto">For restaurants & ghost kitchens</span>
</header>

<main>
  <div class="container">
    <section class="hero">
      <h1>Stop guessing what you pay<br>delivery platforms</h1>
      <p>Tray connects to DoorDash, UberEats, and every platform you use — then shows exactly how much commission you're actually paying, per order, per day, per month.</p>

      ${err ? `<div class="banner" style="background:#fee2e2;color:#dc2626;max-width:480px;margin:0 auto 16px">${escapeHtml(err)}</div>` : ''}
      ${msg ? `<div class="banner" style="max-width:480px;margin:0 auto 16px">${escapeHtml(msg)}</div>` : ''}

      <form class="signup-form" action="/signup" method="POST">
        <input type="hidden" name="source" value="landing_hero">
        <input type="email" name="email" placeholder="your@restaurant.com" required>
        <button type="submit" class="btn">Get early access</button>
      </form>
      ${signupCount > 0 ? `<p class="waitlist-count">${signupCount} restaurant${signupCount === 1 ? '' : 's'} already on the waitlist</p>` : ''}
    </section>

    <div class="stat-row">
      <div class="stat">
        <div class="num">15–30%</div>
        <div class="label">typical platform commission</div>
      </div>
      <div class="stat">
        <div class="num">$0</div>
        <div class="label">to join the waitlist</div>
      </div>
      <div class="stat">
        <div class="num">3</div>
        <div class="label">major platforms tracked</div>
      </div>
    </div>

    <section>
      <h2 style="text-align:center">Know your true margins</h2>
      <div class="features">
        <div class="card">
          <strong>📊 Real-time commission breakdown</strong>
          <p style="color:var(--muted);margin:8px 0 0">See exactly what DoorDash, UberEats, and Grubhub take from every order — no more end-of-month surprises.</p>
        </div>
        <div class="card">
          <strong>🔗 All platforms, one view</strong>
          <p style="color:var(--muted);margin:8px 0 0">Connect all your delivery accounts and stop logging in to three different dashboards.</p>
        </div>
        <div class="card">
          <strong>📈 Trend over time</strong>
          <p style="color:var(--muted);margin:8px 0 0">Track how commissions change month-over-month and spot when platforms quietly increase their take.</p>
        </div>
        <div class="card">
          <strong>🍕 Built for ghost kitchens</strong>
          <p style="color:var(--muted);margin:8px 0 0">Multi-brand, multi-location support. See totals or drill into any single concept.</p>
        </div>
      </div>
    </section>

    <div class="platforms">
      <div class="platform-badge">🛵 DoorDash</div>
      <div class="platform-badge">🚗 UberEats</div>
      <div class="platform-badge">🥡 Grubhub</div>
      <div class="platform-badge">+ more coming</div>
    </div>

    <section class="hero" style="padding:60px 20px">
      <h2>Ready to take back your margins?</h2>
      <p>Join the waitlist — free forever for early restaurants.</p>
      <form class="signup-form" action="/signup" method="POST">
        <input type="hidden" name="source" value="landing_bottom">
        <input type="email" name="email" placeholder="your@restaurant.com" required>
        <button type="submit" class="btn">Join the waitlist</button>
      </form>
    </section>
  </div>
</main>

<footer style="text-align:center;padding:24px;color:var(--muted);font-size:.85rem;border-top:1px solid var(--line)">
  © ${new Date().getFullYear()} Tray · <a href="mailto:tray@agilishai.com">tray@agilishai.com</a>
</footer>
</body>
</html>`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

module.exports = router;
