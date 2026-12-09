import { test } from 'node:test';
import assert from 'node:assert/strict';
import { publishGate, extendPlan, scorePicks, prizeWon, validateDraft, FREE_GAMES } from '../src/engine.js';

const DAY = 86400;
const now = 1_800_000_000;

test('first two games publish free, third needs a plan', () => {
  assert.deepEqual(publishGate({ activeUntil: null, nonDraftGames: 0 }, now), { ok: true, freeLeft: 2 });
  assert.deepEqual(publishGate({ activeUntil: null, nonDraftGames: 1 }, now), { ok: true, freeLeft: 1 });
  assert.deepEqual(publishGate({ activeUntil: null, nonDraftGames: FREE_GAMES }, now), { ok: false, code: 'plan_required', freeLeft: 0 });
});

test('an active plan publishes unlimited games', () => {
  assert.equal(publishGate({ activeUntil: now + DAY, nonDraftGames: 9 }, now).ok, true);
  assert.equal(publishGate({ activeUntil: now - 1, nonDraftGames: 9 }, now).ok, false);
});

test('paying early stacks days onto the current end', () => {
  assert.equal(extendPlan(now + 10 * DAY, now), now + 40 * DAY);
  assert.equal(extendPlan(null, now), now + 30 * DAY);
});

test('scoring ignores case and spaces, and missing picks score as wrong', () => {
  const qs = [{ id: 'a', answer: 'Blue' }, { id: 'b', answer: '42' }];
  const r = scorePicks(qs, { a: '  blue ', b: '' });
  assert.equal(r.correct, 1);
  assert.equal(r.total, 2);
  assert.deepEqual(r.perQuestion, { a: true, b: false });
});

test('prize rules: all, min N, and a question-bound prize', () => {
  const r = { correct: 2, total: 3, perQuestion: { a: true, b: true, c: false } };
  assert.equal(prizeWon({ rule: 'all' }, r), false);
  assert.equal(prizeWon({ rule: 'min', minCorrect: 2 }, r), true);
  assert.equal(prizeWon({ rule: 'min', minCorrect: 3 }, r), false);
  assert.equal(prizeWon({ questionId: 'c' }, r), false);
  assert.equal(prizeWon({ questionId: 'a' }, r), true);
});

test('validateDraft catches a missing title, past end and bad prize', () => {
  const errs = validateDraft({ title: '', endsAt: now - 5, questions: [{ kind: 'pick', prompt: 'x', answer: 'y' }], prizes: [{ rule: 'min', minCorrect: 0 }] }, now);
  assert.ok(errs.includes('title'));
  assert.ok(errs.some((e) => e.startsWith('ends_at')));
  assert.ok(errs.some((e) => e.includes('prize 1 needs a title')));
  assert.equal(validateDraft({ title: 'Guess', endsAt: now + DAY, questions: [{ kind: 'number', prompt: 'How many?', answer: '7' }], prizes: [{ title: 'Video', rule: 'all' }] }, now).length, 0);
});
