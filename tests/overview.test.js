import assert from 'node:assert/strict';
import test from 'node:test';
import { formatBytes, formatMemoryPair, summarizeMemory, summarizeOverview } from '../src/core/overview.js';

const GB = 1024 ** 3;
const MB = 1024 ** 2;

test('summarizes loaded, sleeping, window and group counts', () => {
  assert.deepEqual(
    summarizeOverview({
      tabs: [{ discarded: false }, { discarded: true }, { discarded: true }, {}],
      windows: [{ id: 1 }, { id: 2 }],
      tabGroups: { 10: { id: 10 }, 11: { id: 11 }, 12: { id: 12 } },
    }),
    { totalTabs: 4, loadedTabs: 2, sleepingTabs: 2, windowCount: 2, groupCount: 3 },
  );
  assert.deepEqual(summarizeOverview(), {
    totalTabs: 0, loadedTabs: 0, sleepingTabs: 0, windowCount: 0, groupCount: 0,
  });
});

test('summarizes system memory and classifies severity tones', () => {
  assert.equal(summarizeMemory(null), null);
  assert.equal(summarizeMemory({ capacity: 0, availableCapacity: 0 }), null);

  const normal = summarizeMemory({ capacity: 16 * GB, availableCapacity: 8 * GB });
  assert.deepEqual(normal, {
    totalBytes: 16 * GB, availableBytes: 8 * GB, usedBytes: 8 * GB, percent: 50, tone: 'normal',
  });

  const warning = summarizeMemory({ capacity: 16 * GB, availableCapacity: 3.5 * GB });
  assert.equal(warning.percent, 78);
  assert.equal(warning.tone, 'warning');

  const danger = summarizeMemory({ capacity: 16 * GB, availableCapacity: 1 * GB });
  assert.equal(danger.percent, 94);
  assert.equal(danger.tone, 'danger');
});

test('formats byte sizes and compact memory pairs cleanly', () => {
  assert.equal(formatBytes(512 * MB), '512 MB');
  assert.equal(formatBytes(16 * GB), '16 GB');
  assert.equal(formatBytes(11.84 * GB), '11.8 GB');
  assert.equal(formatMemoryPair(11.84 * GB, 16 * GB), '11.8 / 16 GB');
  assert.equal(formatMemoryPair(512 * MB, 16 * GB), '512 MB / 16 GB');
  assert.equal(formatMemoryPair(0, 0), '');
});
