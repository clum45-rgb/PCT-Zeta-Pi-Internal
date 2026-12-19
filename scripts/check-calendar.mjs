import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('./') && !path.extname(specifier)) {
      return nextResolve(`${specifier}.ts`, context);
    }
    return nextResolve(specifier, context);
  },
});

const calendar = await import(
  pathToFileURL(path.join(root, 'lib/calendar.ts')).href
);

// isDateKey validation
assert.equal(calendar.isDateKey('2026-12-18'), true);
assert.equal(calendar.isDateKey('2024-02-29'), true);
assert.equal(calendar.isDateKey('2026-02-29'), false);
assert.equal(calendar.isDateKey('2026-02-31'), false);
assert.equal(calendar.isDateKey('2026-13-01'), false);
assert.equal(calendar.isDateKey(''), false);
assert.equal(calendar.isDateKey('null'), false);
assert.equal(calendar.isDateKey(null), false);
assert.equal(calendar.isDateKey(undefined), false);

// monthFromDateKey, isSameMonth, shiftMonth
const dec = calendar.monthFromDateKey('2026-12-18');
assert.deepEqual(dec, { year: 2026, month: 11 });
assert.equal(calendar.isSameMonth(dec, { year: 2026, month: 11 }), true);
assert.equal(calendar.isSameMonth(dec, { year: 2026, month: 10 }), false);
assert.deepEqual(calendar.shiftMonth(dec, 1), { year: 2027, month: 0 });
assert.deepEqual(calendar.shiftMonth({ year: 2026, month: 0 }, -1), {
  year: 2025,
  month: 11,
});

// buildMonthGrid: 5-week month (Dec 2026 starts Tuesday, 31 days -> 35 cells)
const decGrid = calendar.buildMonthGrid({ year: 2026, month: 11 });
assert.equal(decGrid.length, 35);
assert.equal(decGrid[0].dateKey, '2026-11-29');
assert.equal(decGrid[0].inCurrentMonth, false);
assert.equal(decGrid[2].dateKey, '2026-12-01');
assert.equal(decGrid[2].inCurrentMonth, true);
assert.equal(decGrid[32].dateKey, '2026-12-31');
assert.equal(decGrid[32].inCurrentMonth, true);
assert.equal(decGrid[34].dateKey, '2027-01-02');
assert.equal(decGrid[34].inCurrentMonth, false);

// buildMonthGrid: 6-week month (Aug 2026 starts Saturday, 31 days -> 42 cells)
const augGrid = calendar.buildMonthGrid({ year: 2026, month: 7 });
assert.equal(augGrid.length, 42);
assert.equal(augGrid[6].dateKey, '2026-08-01');
assert.equal(augGrid[36].dateKey, '2026-08-31');

// buildMonthGrid: leap year Feb 2024
const leapGrid = calendar.buildMonthGrid({ year: 2024, month: 1 });
assert.equal(
  leapGrid.some((c) => c.dateKey === '2024-02-29' && c.inCurrentMonth),
  true
);

// buildMonthGrid: non-leap Sunday-start Feb 2026 padded to 35 cells
const feb2026Grid = calendar.buildMonthGrid({ year: 2026, month: 1 });
assert.equal(feb2026Grid.length, 35);
assert.equal(calendar.chunkWeeks(feb2026Grid).length, 5);
assert.equal(feb2026Grid[27].dateKey, '2026-02-28');
assert.equal(feb2026Grid[28].dateKey, '2026-03-01');
assert.equal(feb2026Grid[28].inCurrentMonth, false);

// buildCalendarIndex: grouping, filtering undated/invalid, and sorting
const makeEvent = (id, title, event_date, start_time) => ({
  id,
  title,
  description: null,
  event_date,
  start_time,
  dress_code: null,
  location: null,
  is_mandatory: false,
  created_by: null,
  created_at: '',
});

const makeTask = (id, title, due_date, done = false) => ({
  id,
  title,
  description: null,
  due_date,
  created_by: null,
  created_at: '',
  assignees: [],
  completion: done
    ? { id: `${id}:u1`, task_id: id, user_id: 'u1', completed_at: '' }
    : null,
});

const index = calendar.buildCalendarIndex(
  [
    makeEvent('e-late', 'Evening Mixer', '2026-12-18', '18:30:00'),
    makeEvent('e-early', 'Chapter Meeting', '2026-12-18', '09:00:00'),
    makeEvent('e-allday', 'Philanthropy Day', '2026-12-18', null),
    makeEvent('e-past', 'Past Event', '2026-11-10', '12:00:00'),
    makeEvent('e-bad', 'Bad Event', '', null),
  ],
  [
    makeTask('t-done', 'Already Done', '2026-12-18', true),
    makeTask('t-b', 'Submit Budget', '2026-12-18', false),
    makeTask('t-a', 'Bring Slides', '2026-12-18', false),
    makeTask('t-undated', 'No Date Task', 'null', false),
    makeTask('t-empty', 'Empty Date Task', '', false),
  ]
);

assert.equal(index.size, 2);
assert.equal(index.has(''), false);
assert.equal(index.has('null'), false);
assert.equal(index.get('2026-11-10').length, 1);

const dec18 = index.get('2026-12-18');
assert.deepEqual(
  dec18.map((item) => (item.kind === 'event' ? item.event.id : item.task.id)),
  ['e-allday', 'e-early', 'e-late', 't-a', 't-b', 't-done']
);

console.log('All calendar helper checks passed.');
