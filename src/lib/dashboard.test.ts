import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getDashboardLearnerState } from '../features/dashboard-model';

test('an unconfigured learner without activity sees the beginner state', () => {
  assert.equal(getDashboardLearnerState(false, false), 'new');
});

test('saved preferences without practice keep the baseline action visible', () => {
  assert.equal(getDashboardLearnerState(true, false), 'baseline-pending');
});

test('completed practice retains the returning dashboard without a typing baseline', () => {
  assert.equal(getDashboardLearnerState(false, true), 'returning');
  assert.equal(getDashboardLearnerState(true, true), 'returning');
});
