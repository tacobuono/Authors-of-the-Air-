const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

// Extract the dist2d function from maze.html
const htmlPath = path.join(__dirname, '..', 'maze.html');
const html = fs.readFileSync(htmlPath, 'utf-8');
const match = html.match(/function dist2d\([^)]*\)\s*\{[^}]*\}/);
if (!match) {
  throw new Error("Could not find dist2d in maze.html");
}

// Evaluate the function into the current scope
eval(match[0]);

test('dist2d function', async (t) => {
  await t.test('distance to self should be 0', () => {
    assert.strictEqual(dist2d(0, 0, 0, 0), 0);
    assert.strictEqual(dist2d(5, 5, 5, 5), 0);
  });

  await t.test('distance along x axis', () => {
    assert.strictEqual(dist2d(0, 0, 3, 0), 3);
    assert.strictEqual(dist2d(3, 0, 0, 0), 3);
    assert.strictEqual(dist2d(-2, 0, 2, 0), 4);
  });

  await t.test('distance along y axis', () => {
    assert.strictEqual(dist2d(0, 0, 0, 4), 4);
    assert.strictEqual(dist2d(0, 4, 0, 0), 4);
    assert.strictEqual(dist2d(0, -2, 0, 2), 4);
  });

  await t.test('3-4-5 triangle', () => {
    assert.strictEqual(dist2d(0, 0, 3, 4), 5);
    assert.strictEqual(dist2d(1, 1, 4, 5), 5);
    assert.strictEqual(dist2d(0, 0, -3, -4), 5);
  });

  await t.test('float calculations', () => {
    const distFloat = dist2d(1, 1, 2, 2);
    assert.ok(Math.abs(distFloat - Math.sqrt(2)) < Number.EPSILON);
  });
});
