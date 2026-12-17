import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateLiwanMetrics,
  computeExplodeOffsets,
  filterArchiveExamples,
  DEFAULT_LIWAN_PARAMS,
} from './architectureMath';
import { EXAMPLES_20 } from '../data/liwanArchive';

test('calculateLiwanMetrics computes accurate 2-story default proportions', () => {
  const m = calculateLiwanMetrics(DEFAULT_LIWAN_PARAMS);
  assert.equal(m.sideW, 3.87);
  assert.equal(m.totalW, 15.14);
  assert.equal(m.totalD, 9.1);
  assert.equal(m.floorArea, 138);
  assert.equal(m.baseY, 3.62);
  assert.equal(m.archSpan, 1.3);
  assert.equal(m.hwRatio, 1.02);
  assert.equal(m.isProportionallyCanonical, true);
});

test('calculateLiwanMetrics adapts cleanly to 1-story rural Mastaba typology', () => {
  const m = calculateLiwanMetrics({
    liwanW: 4.0,
    depth: 6.8,
    height: 4.1,
    wallT: 0.85,
    stories: 1,
  });
  assert.equal(m.gfH, 0.65);
  assert.equal(m.slabT, 0);
  assert.equal(m.baseY, 0.65);
  assert.equal(m.isProportionallyCanonical, true);
});

test('computeExplodeOffsets returns zero at 0% and progressive separation at 100%', () => {
  const zero = computeExplodeOffsets(0);
  assert.deepEqual(zero.roof, [0, 0, 0]);
  assert.deepEqual(zero.arcade, [0, 0, 0]);

  const full = computeExplodeOffsets(100);
  assert.equal(full.roof[1], 7.4);
  assert.equal(full.vaults[1], 4.7);
  assert.equal(full.arcade[2], 3.5);
  assert.ok(full.roof[1] > full.vaults[1] && full.vaults[1] > full.walls[1]);
});

test('all 20 documented archive examples satisfy canonical architectural proportions', () => {
  assert.equal(EXAMPLES_20.length, 20);
  for (const ex of EXAMPLES_20) {
    const m = calculateLiwanMetrics({
      liwanW: ex.w,
      depth: ex.d,
      height: ex.h,
      wallT: ex.wall,
      stories: ex.stories,
    });
    assert.equal(m.isProportionallyCanonical, true, `Example ${ex.id} (${ex.name}) failed proportion check`);
  }
});

test('filterArchiveExamples filters by region and Arabic/Hebrew text query', () => {
  const jerusalem = filterArchiveExamples(EXAMPLES_20, '', 'ירושלים');
  assert.ok(jerusalem.length >= 4);
  assert.ok(jerusalem.every((ex) => ex.region === 'ירושלים'));

  const gaza = filterArchiveExamples(EXAMPLES_20, 'עזה', 'all');
  assert.ok(gaza.length >= 2);

  const darArabic = filterArchiveExamples(EXAMPLES_20, 'دار', 'all');
  assert.ok(darArabic.length >= 5);
});
