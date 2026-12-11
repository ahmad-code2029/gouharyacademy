import { useAdmin } from '../../components/admin/AdminLayout.jsx';
import ContentManager from '../../components/admin/ContentManager.jsx';

const MAX_MANAGERS = 4;

const createFields = [
  { name: 'name', label: 'Full name', required: true },
  { name: 'email', label: 'Email (used to sign in)', type: 'email', required: true },
  { name: 'password', label: 'First password', type: 'password', required: true, help: 'At least 8 characters. Give it to the manager privately — they sign in with it on the Manager tab.' },
  { name: 'isActive', label: 'Active', type: 'checkbox', default: true, help: 'Untick to suspend: the manager can no longer sign in.' },
];

const editFields = [
  { name: 'name', label: 'Full name', required: true },
  { name: 'email', label: 'Email (used to sign in)', type: 'email', required: true },
  { name: 'password', label: 'Reset password', type: 'password', help: 'Leave empty to keep the current password. A new password signs the manager out everywhere.' },
  { name: 'isActive', label: 'Active', type: 'checkbox', help: 'Untick to suspend this manager immediately.' },
];

const fmt = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

/** /admin/managers — Super Admin only */
export default function AdminManagers() {
  const { isSuperAdmin } = useAdmin();

  if (!isSuperAdmin) {
    return (
      <div className="card mx-auto max-w-md p-8 text-center">
        <h1 className="text-2xl font-semibold">Super Admin only</h1>
        <p className="mt-2 text-sm text-ink-500">Only the Super Admin can add or manage staff accounts.</p>
      </div>
    );
  }

  return (
    <ContentManager
      resource="managers"
      title="Managers"
      itemName="manager"
      intro="Managers can use every part of the dashboard except this page. You can have up to 4."
      fields={createFields}
      editFields={editFields}
      maxItems={MAX_MANAGERS}
      thumbnails={false}
      summary={(m) => ({
        title: m.name,
        subtitle: m.email,
        badges: [
          m.isActive ? { text: 'Active', tone: 'green' } : { text: 'Suspended', tone: 'red' },
          { text: m.lastLoginAt ? `Last sign-in ${fmt.format(new Date(m.lastLoginAt))}` : 'Never signed in', tone: 'gray' },
        ],
      })}
    />
  );
}
