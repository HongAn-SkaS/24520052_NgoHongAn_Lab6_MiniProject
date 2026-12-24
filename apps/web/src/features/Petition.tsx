import { useEffect, useState } from 'react';
import { CountSchema, getPetition, signPetition } from '../lib/api';
import { useChannel } from '../lib/realtime';

export function Petition() {
  const [count, setCount] = useState(0);
  const [message, setMessage] = useState('');
  const update = (next: number) => setCount((current) => Math.max(current, next));

  useEffect(() => {
    getPetition()
      .then((data) => update(data.count))
      .catch(() => setMessage('Petition unavailable.'));
  }, []);
  useChannel('petition', 'updated', (data) => {
    const parsed = CountSchema.safeParse(data);
    if (parsed.success) update(parsed.data.count);
  });

  const sign = () =>
    signPetition()
      .then((data) => {
        update(data.count);
        setMessage('Your signature is recorded.');
      })
      .catch((err: Error) => setMessage(err.message));

  return (
    <section className="card" aria-labelledby="petition-title">
      <h2 id="petition-title">Petition</h2>
      <p>{count} signatures</p>
      <button type="button" onClick={sign}>Sign petition</button>
      <p role="status">{message}</p>
    </section>
  );
}