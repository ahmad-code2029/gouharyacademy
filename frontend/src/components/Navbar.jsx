import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Logo from './Logo.jsx';
import { CloseIcon, MenuIcon } from './Icons.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import { useAcademy } from '../context/AcademyContext.jsx';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/programs', label: 'Programs' },
  { to: '/upcoming', label: 'Upcoming' },
  { to: '/articles', label: 'Articles' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { academy } = useAcademy();
  const location = useLocation();

  // Close the mobile menu on route change and lock body scroll while open
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const linkClass = ({ isActive }) =>
    `rounded-full px-4 py-2 text-sm font-semibold transition ${
      isActive ? 'bg-ink-900 text-white' : 'text-ink-700 hover:bg-ink-50 hover:text-ink-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-ink-100/80 bg-paper/85 backdrop-blur-md">
      <nav className="container-page flex h-16 items-center justify-between gap-4" aria-label="Main">
        <Logo logoUrl={academy?.logoUrl} name={academy?.name} />

        {/* Desktop */}
        <div className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
          <ThemeToggle className="ml-1" />
          <Link to="/contact" className="btn-primary ml-2">
            Enroll now
          </Link>
        </div>

        {/* Mobile: theme + menu buttons */}
        <div className="flex items-center gap-1 lg:hidden">
          <ThemeToggle />
        <button
          type="button"
          className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-900 hover:bg-ink-50 lg:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <CloseIcon width={24} height={24} /> : <MenuIcon width={24} height={24} />}
        </button>
        </div>
      </nav>

      {/* Mobile panel */}
      <div
        id="mobile-menu"
        className={`fixed inset-x-0 top-16 bottom-0 z-40 bg-paper transition lg:hidden ${
          open ? 'visible opacity-100' : 'invisible opacity-0'
        }`}
      >
        <div className="container-page flex flex-col gap-1 py-6">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `rounded-xl px-4 py-3.5 font-display text-2xl font-semibold ${
                  isActive ? 'bg-ink-900 text-white' : 'text-ink-900 hover:bg-ink-50'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
          <Link to="/contact" className="btn-primary mt-4 py-3.5 text-base">
            Enroll now
          </Link>
        </div>
      </div>
    </header>
  );
}
