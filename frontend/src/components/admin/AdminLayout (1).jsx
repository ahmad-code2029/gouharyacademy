import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import Logo from "../Logo.jsx";
import { Spinner } from "../StatusState.jsx";
import { LockIcon } from "../Icons.jsx";
import ThemeToggle from "../ThemeToggle.jsx";
import { ADMIN_AUTH_STORAGE, adminMe, staffLogin } from "../../services/api.js";

/* ------------------------------------------------------------------------ */
/*  Admin context                                                            */
/*    auth     { key } (Super Admin) or { token } (Manager) — pass to API     */
/*    adminKey same object (older pages use this name)                        */
/*    staff    { role, name, email? }                                         */
/* ------------------------------------------------------------------------ */

const AdminContext = createContext(null);
export const useAdmin = () => useContext(AdminContext);

const readSession = () => {
  try {
    const raw = sessionStorage.getItem(ADMIN_AUTH_STORAGE);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && (parsed.key || parsed.token) ? parsed : null;
  } catch {
    return null;
  }
};
const writeSession = (session) => {
  try {
    if (session)
      sessionStorage.setItem(ADMIN_AUTH_STORAGE, JSON.stringify(session));
    else sessionStorage.removeItem(ADMIN_AUTH_STORAGE);
  } catch {
    /* storage unavailable — session kept in memory only */
  }
};

const TABS = [
  { to: "/admin", label: "Inquiries", end: true },
  { to: "/admin/messages", label: "Messages" },
  { to: "/admin/programs", label: "Courses" },
  { to: "/admin/articles", label: "Articles" },
  { to: "/admin/teachers", label: "Teachers" },
  { to: "/admin/achievements", label: "Achievements" },
  { to: "/admin/announcements", label: "Announcements" },
  { to: "/admin/settings", label: "Academy info" },
  { to: "/admin/managers", label: "Managers", superOnly: true },
];

export default function AdminLayout() {
  const [session, setSession] = useState(readSession);
  const [toast, setToast] = useState(null);

  const logout = useCallback(() => {
    writeSession(null);
    setSession(null);
  }, []);

  const notify = useCallback(
    (text, type = "ok") => setToast({ text, type, id: Date.now() }),
    [],
  );

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    document.title = "Admin · Gouhary Academy";
  }, []);

  // Re-check the session when the page loads (suspended managers are signed out)
  useEffect(() => {
    if (!session) return undefined;
    const c = new AbortController();
    adminMe(session, { signal: c.signal })
      .then((res) => {
        const next = { ...session, staff: res.staff };
        writeSession(next);
        setSession(next);
      })
      .catch((err) => {
        if (err.status === 401) logout();
      });
    return () => c.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.key, session?.token]);

  // Stable object so pages don't re-fetch on every render
  const auth = useMemo(
    () => (session ? { key: session.key, token: session.token } : null),
    [session?.key, session?.token], // eslint-disable-line react-hooks/exhaustive-deps
  );

  if (!session) {
    return (
      <LoginGate
        onSuccess={(s) => {
          writeSession(s);
          setSession(s);
        }}
      />
    );
  }

  const staff = session.staff || {
    role: session.key ? "SUPER_ADMIN" : "MANAGER",
    name: "",
  };
  const isSuperAdmin = staff.role === "SUPER_ADMIN";

  return (
    <AdminContext.Provider
      value={{ auth, adminKey: auth, staff, isSuperAdmin, logout, notify }}
    >
      <div className="min-h-dvh bg-ink-50/60">
        <header className="sticky top-0 z-30 border-b border-ink-100 bg-white/95 backdrop-blur">
          <div className="container-page flex h-16 items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <Logo />
              <span
                className={`hidden rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase sm:inline ${isSuperAdmin ? "bg-gold-500 text-white" : "bg-ink-900 text-white"}`}
              >
                {isSuperAdmin ? "Super Admin" : "Manager"}
              </span>
            </div>
            <div className="flex min-w-0 items-center gap-3">
              <span
                className="hidden max-w-48 truncate text-sm text-ink-500 md:inline"
                title={staff.email || ""}
              >
                {staff.name}
              </span>
              <Link
                to="/"
                target="_blank"
                className="hidden text-sm font-semibold text-ink-500 hover:text-ink-900 lg:inline"
              >
                View site ↗
              </Link>
              <ThemeToggle />
              <button
                type="button"
                onClick={logout}
                className="btn-ghost px-4 py-2"
              >
                Log out
              </button>
            </div>
          </div>
          <nav
            className="container-page -mb-px flex gap-1 overflow-x-auto"
            aria-label="Admin sections"
          >
            {TABS.filter((t) => !t.superOnly || isSuperAdmin).map((t) => (
              <NavLink
                key={t.to}
                to={t.to}
                end={t.end}
                className={({ isActive }) =>
                  `shrink-0 border-b-2 px-3 py-3 text-sm font-semibold transition sm:px-4 ${
                    isActive
                      ? "border-gold-500 text-ink-900"
                      : "border-transparent text-ink-500 hover:text-ink-900"
                  }`
                }
              >
                {t.label}
              </NavLink>
            ))}
          </nav>
        </header>

        <main className="container-page py-8">
          <Outlet />
        </main>

        <div
          aria-live="polite"
          className="pointer-events-none fixed inset-x-0 bottom-4 z-[70] flex justify-center px-4"
        >
          {toast && (
            <div
              key={toast.id}
              className={`pointer-events-auto max-w-lg rounded-2xl px-5 py-2.5 text-center text-sm font-semibold shadow-lg ${
                toast.type === "error"
                  ? "bg-red-600 text-white"
                  : "bg-ink-900 text-white"
              }`}
            >
              {toast.text}
            </div>
          )}
        </div>
      </div>
    </AdminContext.Provider>
  );
}

/* ------------------------------- Login gate ------------------------------- */

function LoginGate({ onSuccess }) {
  const [mode, setMode] = useState("manager"); // manager | super
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (mode === "super" && !key.trim())
      return setError("Please enter the admin key.");
    if (mode === "manager" && (!email.trim() || !password))
      return setError("Please enter your email and password.");
    setLoading(true);
    try {
      if (mode === "super") {
        const res = await staffLogin({ adminKey: key.trim() });
        onSuccess({ key: key.trim(), staff: res.staff });
      } else {
        const res = await staffLogin({ email: email.trim(), password });
        onSuccess({ token: res.token, staff: res.staff });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const tab = (value, label) => (
    <button
      type="button"
      role="tab"
      aria-selected={mode === value}
      onClick={() => {
        setMode(value);
        setError("");
      }}
      className={`flex-1 rounded-full py-2 text-sm font-semibold transition ${mode === value ? "bg-white text-ink-900 shadow-sm" : "text-ink-500 hover:text-ink-900"}`}
    >
      {label}
    </button>
  );

  return (
    <div className="flex min-h-dvh items-center justify-center bg-ink-900 px-4 py-10">
      <form
        onSubmit={submit}
        noValidate
        className="card w-full max-w-sm p-6 sm:p-8"
      >
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        <div className="mb-5 text-center">
          <span className="mx-auto mb-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-gold-100 text-gold-700">
            <LockIcon />
          </span>
          <h1 className="text-2xl font-semibold">Staff sign in</h1>
        </div>

        <div
          role="tablist"
          className="mb-5 flex gap-1 rounded-full bg-ink-50 p-1"
        >
          {tab("manager", "Manager")}
          {tab("super", "Super Admin")}
        </div>

        {mode === "manager" ? (
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="label">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoFocus
              />
            </div>
            <div>
              <label htmlFor="password" className="label">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>
        ) : (
          <div>
            <label htmlFor="adminKey" className="label">
              Admin key
            </label>
            <input
              id="adminKey"
              type="password"
              autoComplete="current-password"
              className="input"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              autoFocus
            />
            <p className="mt-1.5 text-xs text-ink-500">
              The ADMIN_API_KEY from backend/.env
            </p>
          </div>
        )}

        {error && (
          <p role="alert" className="mt-3 text-sm font-medium text-red-600">
            {error}
          </p>
        )}
        <button
          type="submit"
          className="btn-dark mt-5 w-full py-3"
          disabled={loading}
        >
          {loading ? (
            <>
              <Spinner className="h-4 w-4" /> Signing in…
            </>
          ) : (
            "Sign in"
          )}
        </button>
        <Link
          to="/"
          className="mt-4 block text-center text-sm font-semibold text-ink-500 hover:text-ink-900"
        >
          ← Back to website
        </Link>
      </form>
    </div>
  );
}
