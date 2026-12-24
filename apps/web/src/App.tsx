import { NavLink, Route, Routes, useParams } from 'react-router';
import { z } from 'zod';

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
      <header>
        <nav aria-label="Main">
          <NavLink to="/">Justice Feed</NavLink>
          <NavLink to="/streak">Man Dan FC</NavLink>
          <NavLink to="/dossier/match-01">Dossier</NavLink>
        </nav>
      </header>
      <main id="main">
        <Routes>
          <Route path="/" element={<h1>Justice Feed</h1>} />
          <Route path="/streak" element={<h1>Man Dan FC Tracker</h1>} />
          <Route path="/dossier/:id" element={<Dossier />} />
          <Route path="*" element={<h1>Page not found</h1>} />
        </Routes>
      </main>
    </>
  );
}