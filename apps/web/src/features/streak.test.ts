import { expect, test } from 'vitest';
import { losingStreak } from './streak';

test('counts only the latest consecutive losses', () => {
  expect(losingStreak(['L', 'W', 'L', 'L'])).toBe(2);
});
test('a draw ends the streak', () => {
  expect(losingStreak(['L', 'D'])).toBe(0);
});
test('handles no matches', () => {
  expect(losingStreak([])).toBe(0);
});