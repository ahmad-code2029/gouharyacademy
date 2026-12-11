import { Link } from 'react-router-dom';

/* ---------------------------------------------------------------------------
 * Gouhary Academy logo (menu, footer, admin)
 *
 *   MARK_FILE  → the graduation-cap "G" icon   (frontend/public/images/logo-mark.png)
 *   SHOW_NAME  → true  = icon + "Gouhary ACADEMY" text next to it
 *                false = icon only
 *
 * The full logo with English + Dari text is at /images/logo-full.png
 * (use it on big spaces such as the About page or printed material).
 * ------------------------------------------------------------------------- */
const MARK_FILE = '/images/logo-mark.png';
const SHOW_NAME = true;

export default function Logo({ name = 'Gouhary Academy', light = false, onClick }) {
  return (
    <Link to="/" onClick={onClick} className="group flex min-w-0 items-center gap-2.5" aria-label={`${name} — home`}>
      {/* On dark backgrounds (footer) the icon sits on a white tile so the blue stays visible */}
      <span className={`shrink-0 ${light ? 'rounded-xl bg-[#ffffff] p-1' : ''}`}>
        <img src={MARK_FILE} alt="" width="44" height="44" className="h-11 w-11 object-contain" />
      </span>
      {SHOW_NAME && (
        <span className="flex min-w-0 flex-col leading-none">
          <span className={`truncate font-display text-lg font-semibold ${light ? 'text-white' : 'text-[#2a2d9c]'}`}>
            {name.replace(/\s*Academy$/i, '')}
          </span>
          <span className={`text-[10px] font-bold tracking-[0.28em] uppercase ${light ? 'text-emerald-300' : 'text-[#0a9a44]'}`}>
            Academy
          </span>
        </span>
      )}
    </Link>
  );
}
