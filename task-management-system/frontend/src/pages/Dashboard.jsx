import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Spinner from '../components/Spinner.jsx';
import { PriorityBadge, StatusBadge } from '../components/Badges.jsx';
import { formatDate, isOverdue } from '../utils.js';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/tasks/stats'), api.get('/tasks', { params: { limit: 5 } })])
      .then(([s, r]) => {
        setStats(s.data);
        setRecent(r.data.data);
      })
      .catch((e) => setError(errorMessage(e)));
  }, []);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!stats) return <Spinner />;

  const cards = [
    { label: 'Нийт', value: stats.total, color: 'text-slate-800' },
    { label: 'Хийх (TODO)', value: stats.todo, color: 'text-slate-600' },
    { label: 'Явагдаж буй', value: stats.inProgress, color: 'text-blue-700' },
    { label: 'Дууссан (DONE)', value: stats.done, color: 'text-emerald-600' },
    { label: 'Хугацаа хэтэрсэн', value: stats.overdue, color: 'text-red-600' },
  ];
  const pct = (n) => (stats.total ? Math.round((n / stats.total) * 100) : 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-slate-500">
          {user.role === 'ADMIN' ? 'Системийн нийт статистик' : 'Таны үүсгэсэн / хуваарилагдсан даалгаврууд'}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        {cards.map((c) => (
          <div key={c.label} className="card p-4">
            <div className="text-sm text-slate-500">{c.label}</div>
            <div className={`mt-1 text-3xl font-bold ${c.color}`}>{c.value}</div>
          </div>
        ))}
      </div>

      <div className="card p-4">
        <div className="mb-2 text-sm font-medium">Төлвийн харьцаа</div>
        <div className="flex h-3 overflow-hidden rounded-full bg-slate-100">
          <div className="bg-slate-400" style={{ width: `${pct(stats.todo)}%` }} />
          <div className="bg-blue-500" style={{ width: `${pct(stats.inProgress)}%` }} />
          <div className="bg-emerald-500" style={{ width: `${pct(stats.done)}%` }} />
        </div>
        <div className="mt-2 flex gap-4 text-xs text-slate-500">
          <span>● TODO {pct(stats.todo)}%</span>
          <span>● IN_PROGRESS {pct(stats.inProgress)}%</span>
          <span>● DONE {pct(stats.done)}%</span>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between border-b border-slate-200 p-4">
          <h2 className="font-semibold">Сүүлийн даалгаврууд</h2>
          <Link to="/tasks" className="text-sm text-blue-700 hover:underline">Бүгдийг харах</Link>
        </div>
        {recent.length === 0 ? (
          <p className="p-4 text-sm text-slate-500">Даалгавар алга.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {recent.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 p-4">
                <Link to={`/tasks/${t.id}`} className="font-medium hover:text-blue-700">{t.title}</Link>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">{formatDate(t.dueDate)}</span>
                  <StatusBadge status={t.status} overdue={isOverdue(t)} />
                  <PriorityBadge priority={t.priority} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
