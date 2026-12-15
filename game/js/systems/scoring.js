// scoring.js — points, clear bonus, star rating, and restorer rank.

/** Points for finding one difference; grows with combo and time left. */
export function findPoints(combo, timeLeftFrac) {
  const c = Math.max(0, Math.floor(combo || 0));
  const f = Math.max(0, Math.min(1, timeLeftFrac || 0));
  return 100 + c * 25 + Math.round(50 * f);
}

/** Bonus awarded on stage clear for speed, accuracy, and few hints. */
export function clearBonus(timeLeftSec, mistakes, hintsUsed) {
  const time = Math.max(0, Math.round(timeLeftSec || 0));
  const care = Math.max(0, 300 - (mistakes || 0) * 60 - (hintsUsed || 0) * 40);
  return time * 5 + care;
}

/** Star rating 1..3 for a cleared stage. */
export function starsFor({ mistakes = 0, timeLeftFrac = 0, hintsUsed = 0 } = {}) {
  const f = Math.max(0, Math.min(1, timeLeftFrac || 0));
  if (mistakes === 0 && hintsUsed <= 1 && f >= 0.25) return 3;
  if (mistakes <= 2 && hintsUsed <= 2 && f >= 0.08) return 2;
  return 1;
}

/** Restorer rank title for a lifetime total score. */
export function rankFor(totalScore, RANKS) {
  if (!RANKS || RANKS.length === 0) return 'Apprentice Restorer';
  const sorted = [...RANKS].sort((a, b) => a.minScore - b.minScore);
  let title = sorted[0].title;
  for (const rank of sorted) {
    if ((totalScore || 0) >= rank.minScore) title = rank.title;
  }
  return title;
}
