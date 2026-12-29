import test from 'node:test';
import assert from 'node:assert/strict';
import { findClassConflicts, timeInMinutes } from '../src/utils/schedule-conflicts.ts';
import { pageHref, screens } from '../src/utils/navigation.ts';

const existing = { id: 'c1', days: [0, 2], start: '09:00', end: '10:00' };

test('overlap checks exclude the edited class and allow adjacent classes', () => {
  assert.equal(timeInMinutes('09:30'), 570);
  assert.deepEqual(findClassConflicts([existing], { days: [2], start: '09:30', end: '11:00' }), [existing]);
  assert.deepEqual(findClassConflicts([existing], { days: [2], start: '10:00', end: '11:00' }), []);
  assert.deepEqual(findClassConflicts([existing], { days: [1], start: '09:30', end: '11:00' }), []);
  assert.deepEqual(findClassConflicts([existing], { days: [0], start: '09:30', end: '11:00' }, 'c1'), []);
});

test('details to edit preserves the record on each navigation step', () => {
  assert.equal(pageHref('Home'), '/');
  assert.equal(pageHref('Class details', 'class 1'), '/class-details?id=class%201');
  assert.equal(pageHref('Edit class', 'class 1'), '/edit-class?id=class%201');
  assert.equal(pageHref('Event details', 'e1'), '/event-details?id=e1');
  assert.equal(pageHref('Edit event', 'e1'), '/edit-event?id=e1');
  assert.equal(pageHref('Schedule', 'old-id'), '/schedule');
  assert.equal(screens['edit-class'], 'Edit class');
});
