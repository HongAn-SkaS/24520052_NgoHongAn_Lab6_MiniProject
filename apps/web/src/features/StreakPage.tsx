import { losingStreak, type Result } from './streak';

// Sample data: replace with your HW3 data
const results: Result[] = ['W', 'D', 'L', 'L', 'L'];

export function StreakPage() {
  return (
    <>
      <h1>Man Dan FC Tracker</h1>
      <p className="card">Current losing streak: <strong>{losingStreak(results)}</strong></p>
    </>
  );
}