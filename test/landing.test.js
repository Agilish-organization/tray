const { test, describe } = require('node:test');
const assert = require('node:assert/strict');

// Unit tests for helpers that don't need a DB connection

describe('email validation logic', () => {
  function isValidEmail(email) {
    return email && email.includes('@');
  }

  test('accepts valid email', () => {
    assert.ok(isValidEmail('owner@restaurant.com'));
  });

  test('rejects empty string', () => {
    assert.ok(!isValidEmail(''));
  });

  test('rejects email without @', () => {
    assert.ok(!isValidEmail('notanemail'));
  });
});

describe('escapeHtml', () => {
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  test('escapes angle brackets', () => {
    assert.equal(escapeHtml('<script>'), '&lt;script&gt;');
  });

  test('escapes ampersand', () => {
    assert.equal(escapeHtml('a & b'), 'a &amp; b');
  });

  test('escapes double quotes', () => {
    assert.equal(escapeHtml('"hello"'), '&quot;hello&quot;');
  });

  test('leaves plain text untouched', () => {
    assert.equal(escapeHtml('hello world'), 'hello world');
  });
});

describe('conversion rate math', () => {
  test('0 views returns 0%', () => {
    const rate = (views, signups) => views > 0 ? Math.round((signups / views) * 100) : 0;
    assert.equal(rate(0, 0), 0);
  });

  test('10 views 2 signups = 20%', () => {
    const rate = (views, signups) => views > 0 ? Math.round((signups / views) * 100) : 0;
    assert.equal(rate(10, 2), 20);
  });
});
