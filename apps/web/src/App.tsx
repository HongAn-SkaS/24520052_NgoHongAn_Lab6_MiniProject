import { Route, Routes, useParams } from 'react-router';
import { z } from 'zod';
import { Header } from './components/Header';
import { FeedPage } from './features/FeedPage';
import { ReelsPage } from './features/ReelsPage';
import { StreakPage } from './features/StreakPage';

const DossierId = z.string().regex(/^[a-z0-9-]+$/);

function Dossier() {
  const result = DossierId.safeParse(useParams().id);
  if (!result.success) return <p role="alert">Invalid dossier ID.</p>;
  return <h1>Dossier: {result.data}</h1>;
}

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <Routes>
          <Route path="/" element={<FeedPage />} />
          <Route path="/reels" element={<ReelsPage />} />
          <Route path="/streak" element={<StreakPage />} />
          <Route path="/dossier/:id" element={<Dossier />} />
          <Route path="*" element={<h1>Page not found</h1>} />
        </Routes>
      </main>
    </>
  );
}