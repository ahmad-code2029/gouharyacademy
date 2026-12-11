import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function NotFound() {
  useDocumentTitle('Page not found');
  return (
    <section className="container-page flex flex-col items-center py-24 text-center">
      <p className="font-display text-7xl font-semibold text-gold-500">404</p>
      <h1 className="mt-4 text-display font-semibold">Page not found</h1>
      <p className="mt-2 text-ink-500">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
      <Link to="/" className="btn-dark mt-8">Back to home</Link>
    </section>
  );
}
