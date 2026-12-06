const test = require('node:test');
const assert = require('node:assert/strict');
const GuardMatch = require('../src/shared/guard-match');

test('normalizeEntry turns URLs into title keywords', () => {
  assert.equal(GuardMatch.normalizeEntry('https://www.reddit.com/r/cats'), 'reddit');
  assert.equal(GuardMatch.normalizeEntry('news.ycombinator.com'), 'ycombinator');
  assert.equal(GuardMatch.normalizeEntry('  YouTube  '), 'YouTube');
  assert.equal(GuardMatch.normalizeEntry(''), '');
});

test('normalizeList drops blanks and duplicates', () => {
  assert.deepEqual(GuardMatch.normalizeList(['YouTube', 'youtube.com', '', 'Reddit']), [
    'YouTube',
    'Reddit',
  ]);
});

test('findMatch is case-insensitive and returns the matching entry', () => {
  const list = ['YouTube', 'Reddit'];
  assert.equal(GuardMatch.findMatch('Lo-fi beats - YouTube', list), 'YouTube');
  assert.equal(GuardMatch.findMatch('r/cats - REDDIT', list), 'Reddit');
  assert.equal(GuardMatch.findMatch('Project notes', list), null);
  assert.equal(GuardMatch.findMatch('', list), null);
});

test('findMatch ignores accents and checks the tab address', () => {
  const list = ['El Español', 'YouTube'];
  assert.equal(GuardMatch.findMatch('EL ESPANOL - Diario', list), 'El Español');
  assert.equal(
    GuardMatch.findMatch('Some headline', list, 'https://www.elespanol.com/espana/'),
    'El Español'
  );
  assert.equal(GuardMatch.findMatch('Lo-fi beats', list, 'https://m.youtube.com/watch?v=1'), 'YouTube');
  assert.equal(GuardMatch.findMatch('Project notes', list, 'https://example.com/'), null);
  assert.equal(GuardMatch.findMatch('Project notes', ['X'], 'https://example.com/'), null);
});
