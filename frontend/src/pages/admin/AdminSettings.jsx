import { useEffect, useState } from 'react';
import { useAdmin } from '../../components/admin/AdminLayout.jsx';
import DynamicForm, { toFormValues } from '../../components/admin/FormFields.jsx';
import { ErrorBlock, LoadingBlock, Spinner } from '../../components/StatusState.jsx';
import { adminGetAcademy, adminSaveAcademy } from '../../services/api.js';

const SECTIONS = [
  {
    title: 'About the academy',
    hint: 'Used on the Home and About pages.',
    fields: [
      { name: 'name', label: 'Academy name', required: true },
      { name: 'tagline', label: 'Tagline / slogan', placeholder: 'Learn with purpose. Grow with confidence.' },
      { name: 'overview', label: 'Overview', type: 'textarea', required: true, rows: 4 },
      { name: 'mission', label: 'Mission', type: 'textarea', required: true, rows: 3 },
      { name: 'vision', label: 'Vision', type: 'textarea', rows: 3 },
      { name: 'strengths', label: 'Key strengths', type: 'lines', rows: 6, help: 'One strength per line.' },
      {
        name: 'highlights',
        label: 'Numbers on the home page',
        type: 'pairs',
        rows: 4,
        placeholder: 'Students taught | 500+\nPrograms | 6',
        help: 'One per line, written as:  label | number',
      },
    ],
  },
  {
    title: 'Contact details',
    hint: 'Shown on the Contact page and in the footer.',
    fields: [
      { name: 'phone', label: 'Phone' },
      { name: 'whatsapp', label: 'WhatsApp', help: 'Include the country code, e.g. +20 100 123 4567' },
      { name: 'email', label: 'Email' },
      { name: 'officeHours', label: 'Opening hours' },
      { name: 'address', label: 'Address', full: true },
      { name: 'mapUrl', label: 'Google Maps link', full: true, placeholder: 'https://maps.app.goo.gl/…' },
    ],
  },
  {
    title: 'Social media',
    fields: [
      { name: 'facebookUrl', label: 'Facebook page', placeholder: 'https://www.facebook.com/…' },
      { name: 'instagramUrl', label: 'Instagram', placeholder: 'https://www.instagram.com/…' },
      { name: 'youtubeUrl', label: 'YouTube channel', placeholder: 'https://www.youtube.com/@…' },
    ],
  },
  {
    title: 'Main picture',
    hint: 'The website logo is built in (frontend/public/images/logo-mark.png).',
    fields: [
      { name: 'heroImageUrl', label: 'Main picture (home page background & About page)', type: 'image' },
    ],
  },
];

const ALL_FIELDS = SECTIONS.flatMap((s) => s.fields);

export default function AdminSettings() {
  const { adminKey, logout, notify } = useAdmin();
  const [values, setValues] = useState(null);
  const [error, setError] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const load = () => {
    setError(null);
    adminGetAcademy(adminKey)
      .then((res) => setValues(toFormValues(ALL_FIELDS, res.data || {})))
      .catch((err) => (err.status === 401 ? logout() : setError(err)));
  };
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      await adminSaveAcademy(adminKey, values);
      notify('Academy info saved — reload the website to see it');
    } catch (err) {
      if (err.status === 401) return logout();
      if (err.details) setErrors(err.details);
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (error) return <ErrorBlock error={error} onRetry={load} />;
  if (!values) return <LoadingBlock />;

  return (
    <form onSubmit={save} noValidate className="pb-24">
      <div className="mb-6">
        <h1 className="text-display font-semibold">Academy info</h1>
        <p className="mt-1 text-sm text-ink-500">Your academy’s text, contact details and pictures used across the website.</p>
      </div>

      <div className="space-y-6">
        {SECTIONS.map((section) => (
          <section key={section.title} className="card p-5 sm:p-7">
            <h2 className="text-xl font-semibold">{section.title}</h2>
            {section.hint && <p className="mb-5 text-sm text-ink-500">{section.hint}</p>}
            {!section.hint && <div className="mb-5" />}
            <DynamicForm fields={section.fields} values={values} errors={errors} onChange={setValues} />
          </section>
        ))}
      </div>

      {/* Sticky save bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-ink-100 bg-white/95 backdrop-blur">
        <div className="container-page flex items-center justify-end gap-3 py-3">
          {Object.keys(errors).length > 0 && <p className="mr-auto text-sm font-medium text-red-600">Please fix the highlighted fields.</p>}
          <button type="submit" className="btn-primary px-8 py-3" disabled={saving}>
            {saving ? (<><Spinner className="h-4 w-4" /> Saving…</>) : 'Save changes'}
          </button>
        </div>
      </div>
    </form>
  );
}
