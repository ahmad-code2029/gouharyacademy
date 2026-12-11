import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import ContentMarker from './ContentMarker.jsx';
import { FacebookIcon, MailIcon, PhoneIcon, PinIcon } from './Icons.jsx';
import { useAcademy } from '../context/AcademyContext.jsx';

export default function Footer() {
  const { academy } = useAcademy();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 bg-ink-950 text-ink-200">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-2">
          <Logo light logoUrl={academy?.logoUrl} name={academy?.name} />
          <p className="mt-4 max-w-sm text-sm text-ink-300">
            {academy?.tagline || 'Learn with purpose. Grow with confidence.'}
          </p>
          {academy?.facebookUrl && (
            <a
              href={academy.facebookUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-ink-700 px-4 py-2 text-sm font-semibold text-white hover:border-gold-500 hover:text-gold-300"
            >
              <FacebookIcon width={18} height={18} /> Follow us on Facebook
            </a>
          )}
        </div>

        <div>
          <h3 className="mb-4 font-sans text-xs font-bold tracking-[0.18em] text-gold-400 uppercase">Explore</h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link className="hover:text-white" to="/programs">Programs</Link></li>
            <li><Link className="hover:text-white" to="/upcoming">Upcoming classes</Link></li>
            <li><Link className="hover:text-white" to="/articles">Articles</Link></li>
            <li><Link className="hover:text-white" to="/about">About us</Link></li>
            <li><Link className="hover:text-white" to="/contact">Enroll / Contact</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-sans text-xs font-bold tracking-[0.18em] text-gold-400 uppercase">Contact</h3>
          <ul className="space-y-3 text-sm">
            {academy?.phone && (
              <li className="flex items-start gap-2.5">
                <PhoneIcon width={18} height={18} className="mt-0.5 shrink-0 text-gold-400" />
                <a href={`tel:${academy.phone.replace(/[^\d+]/g, '')}`} className="hover:text-white">{academy.phone}</a>
              </li>
            )}
            {academy?.email && (
              <li className="flex items-start gap-2.5">
                <MailIcon width={18} height={18} className="mt-0.5 shrink-0 text-gold-400" />
                <a href={`mailto:${academy.email}`} className="break-all hover:text-white">{academy.email}</a>
              </li>
            )}
            {academy?.address && (
              <li className="flex items-start gap-2.5">
                <PinIcon width={18} height={18} className="mt-0.5 shrink-0 text-gold-400" />
                <span>{academy.address}</span>
              </li>
            )}
          </ul>
          <ContentMarker className="mt-3">Contact details from Facebook</ContentMarker>
        </div>
      </div>
      <div className="border-t border-ink-800">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-ink-300 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {academy?.name || 'Gouhary Academy'}. All rights reserved.</p>
          <Link to="/admin" className="hover:text-white">Staff login</Link>
        </div>
      </div>
    </footer>
  );
}
