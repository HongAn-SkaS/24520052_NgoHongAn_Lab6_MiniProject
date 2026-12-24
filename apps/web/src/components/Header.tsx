import { useRef } from 'react';
import { NavLink } from 'react-router';
import { useUiDispatch, useUiState } from '../context/ui-context';

const links = [
  { to: '/', label: 'Justice Feed' },
  { to: '/streak', label: 'Man Dan FC' },
  { to: '/dossier/match-01', label: 'Dossier' },
];

export function Header() {
  const { menuOpen } = useUiState();
  const dispatch = useUiDispatch();
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <header>
      <button type="button" className="menu-button" aria-expanded={menuOpen}
        aria-controls="main-nav" onClick={() => dispatch({ type: 'toggleMenu' })}>
        Menu
      </button>
      <nav id="main-nav" aria-label="Main" className={menuOpen ? 'open' : ''}>
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} onClick={() => dispatch({ type: 'closeMenu' })}>
            {link.label}
          </NavLink>
        ))}
        <button type="button" onClick={() => dialog.current?.showModal()}>About</button>
      </nav>
      <dialog ref={dialog} aria-labelledby="about-title">
        <h2 id="about-title">About S3T Pulse</h2>
        <p>A civic evidence feed and streak tracker.</p>
        <form method="dialog"><button>Close</button></form>
      </dialog>
    </header>
  );
}