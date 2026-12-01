import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const links = [
    { to: '/', label: 'Dashboard', end: true },
    { to: '/tasks', label: 'Даалгаврууд' },
    ...(user.role === 'ADMIN' ? [{ to: '/users', label: 'Хэрэглэгчид' }] : []),
  ];

  const linkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'
    }`;

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen md:flex">
      {/* Sidebar (desktop) */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200 bg-white p-4 md:flex">
        <div className="mb-6 px-3 text-xl font-bold text-blue-700">◐ Atlas</div>
        <nav className="flex flex-1 flex-col gap-1">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>{l.label}</NavLink>
          ))}
        </nav>
        <div className="mt-4 rounded-lg bg-slate-50 p-3 text-sm">
          <div className="font-medium">{user.name}</div>
          <div className="truncate text-xs text-slate-500">{user.email}</div>
          <span className="mt-1 inline-block rounded bg-blue-100 px-2 py-0.5 text-xs text-blue-700">{user.role}</span>
          <button onClick={handleLogout} className="btn-outline mt-3 w-full">Гарах</button>
        </div>
      </aside>

      <div className="flex-1">
        {/* Top bar (mobile) */}
        <header className="border-b border-slate-200 bg-white p-3 md:hidden">
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-blue-700">◐ Atlas</span>
            <button onClick={handleLogout} className="btn-outline px-3 py-1">Гарах</button>
          </div>
          <nav className="mt-2 flex gap-1 overflow-x-auto">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>{l.label}</NavLink>
            ))}
          </nav>
        </header>

        <main className="mx-auto max-w-6xl p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
