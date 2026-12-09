// Pure game rules: no I/O, so they can be tested without Cloudflare.
export const FREE_GAMES = 2;
export const PLAN_DAYS = 30;
export const PLAN_PRICE_CENTS = 1500; // $15 per 30 days, via Bachs
const DAY = 86400;

/** Publish gate. nonDraftGames counts every game ever published, cancelled ones included, so deleting cannot reset the free allowance. */
export function publishGate({ activeUntil, nonDraftGames }, now) {
  if (activeUntil && activeUntil > now) return { ok: true, freeLeft: null };
  const freeLeft = FREE_GAMES - nonDraftGames; // free games left before this publish
  if (freeLeft > 0) return { ok: true, freeLeft };
  return { ok: false, code: 'plan_required', freeLeft: 0 };
}

/** Plan credit: extends from the later of now and the current end, so paying early never loses days. */
export function extendPlan(activeUntil, now) {
  return Math.max(activeUntil || 0, now) + PLAN_DAYS * DAY;
}

const norm = (v) => String(v ?? '').trim().toLowerCase();

/** Score one player's picks against the game's questions. picks: { [questionId]: value } */
export function scorePicks(questions, picks) {
  const perQuestion = {};
  let correct = 0;
  for (const q of questions) {
    const ok = norm(picks[q.id]) !== '' && norm(picks[q.id]) === norm(q.answer);
    perQuestion[q.id] = ok;
    if (ok) correct++;
  }
  return { correct, total: questions.length, perQuestion };
}

/**
 * Prize rules:
 *  - question-bound prize (questionId set): won when that question is right ("each")
 *  - rule 'all': every question right
 *  - rule 'min' with minCorrect N: at least N right
 */
export function prizeWon(prize, result) {
  if (prize.questionId) return result.perQuestion[prize.questionId] === true;
  if (prize.rule === 'all') return result.total > 0 && result.correct === result.total;
  if (prize.rule === 'min') return result.total > 0 && result.correct >= prize.minCorrect;
  throw new Error(`unknown prize rule ${prize.rule}`);
}

/** Validate a game draft before it is saved. Returns a list of problems (empty when valid). */
export function validateDraft({ title, endsAt, questions, prizes }, now) {
  const errs = [];
  if (!title || title.trim().length < 2 || title.length > 120) errs.push('title');
  if (!(endsAt > now)) errs.push('ends_at must be in the future');
  if (!Array.isArray(questions) || questions.length < 1 || questions.length > 20) errs.push('1 to 20 questions');
  else questions.forEach((q, i) => {
    if (!q.prompt || !q.answer) errs.push(`question ${i + 1} needs a prompt and an answer`);
    if (!['reveal', 'number', 'pick'].includes(q.kind)) errs.push(`question ${i + 1} kind`);
  });
  (prizes || []).forEach((p, i) => {
    if (!p.title) errs.push(`prize ${i + 1} needs a title`);
    if (p.question_index == null && p.rule === 'min' && !((p.minCorrect ?? p.min) >= 1)) errs.push(`prize ${i + 1} min must be 1 or more`);
  });
  return errs;
}
