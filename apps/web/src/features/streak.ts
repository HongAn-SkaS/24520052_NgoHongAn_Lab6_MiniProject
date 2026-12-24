export type Result = 'W' | 'D' | 'L';

/** Results are ordered oldest first. */
export function losingStreak(results: Result[]) {
  let streak = 0;
  for (let i = results.length - 1; i >= 0 && results[i] === 'L'; i--) streak++;
  return streak;
}