import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import Spinner from '../components/Spinner.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { PriorityBadge, StatusBadge } from '../components/Badges.jsx';
import { canEditTask, formatDate, isOverdue } from '../utils.js';

const INITIAL = { search: '', status: '', priority: '', assignedTo: '', overdue: false, sortBy: 'createdAt', order: 'desc', page: 1 };

export default function TaskList() {
  const { user } = useAuth();
  const toast = useToast();
  const [filters, setFilters] = useState(INITIAL);
  const [searchInput, setSearchInput] = useState('');
  const [result, setResult] = useState({ data: [], meta: { total: 0, page: 1, totalPages: 1 } });
  const [stats, setStats] = useState(null);
  const [assignees, setAssignees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const setFilter = (patch) => setFilters((f) => ({ ...f, ...patch, page: 1 }));

  // Хайлтыг debounce хийнэ
  useEffect(() => {
    const t = setTimeout(() => setFilters((f) => (f.search === searchInput ? f : { ...f, search: searchInput, page: 1 })), 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    api.get('/users/assignees').then((r) => setAssignees(r.data)).catch(() => {});
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { limit: 10 };
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== '' && v !== false) params[k] = v;
      });
      const [list, st] = await Promise.all([api.get('/tasks', { params }), api.get('/tasks/stats')]);
      setResult(list.data);
      setStats(st.data);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load();
  }, [load]);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/tasks/${toDelete.id}`);
      toast.success('Даалгавар устгагдлаа');
      setToDelete(null);
      load();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setDeleting(false);
    }
  };

  const reset = () => {
    setSearchInput('');
    setFilters(INITIAL);
  };

  const { meta } = result;
  const summary = [
    { label: 'To Do', value: stats?.todo, patch: { status: 'TODO', overdue: false }, active: filters.status === 'TODO' },
    { label: 'In Progress', value: stats?.inProgress, patch: { status: 'IN_PROGRESS', overdue: false }, active: filters.status === 'IN_PROGRESS' },
    { label: 'Completed', value: stats?.done, patch: { status: 'DONE', overdue: false }, active: filters.status === 'DONE' },
    { label: 'Overdue', value: stats?.overdue, patch: { status: '', overdue: true }, active: filters.overdue },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Миний даалгаврууд</h1>
        <Link to="/tasks/new" className="btn-primary">+ Шинэ даалгавар</Link>
      </div>

      {/* Summary cards (Atlas загвар) */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {summary.map((s) => (
          <button
            key={s.label}
            onClick={() => setFilter(s.patch)}
            className={`card flex items-center justify-between px-4 py-3 text-left transition hover:border-blue-400 ${
              s.active ? 'border-blue-600 ring-2 ring-blue-100' : ''
            }`}
          >
            <span className="text-sm font-medium">{s.label}</span>
            <span className="text-lg font-bold">{s.value ?? '–'}</span>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="card grid gap-3 p-4 md:grid-cols-6">
        <input className="input md:col-span-2" placeholder="Нэрээр хайх..." value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
        <select className="input" value={filters.status} onChange={(e) => setFilter({ status: e.target.value, overdue: false })}>
          <option value="">Бүх төлөв</option>
          <option value="TODO">Хийх</option>
          <option value="IN_PROGRESS">Явагдаж буй</option>
          <option value="DONE">Дууссан</option>
        </select>
        <select className="input" value={filters.priority} onChange={(e) => setFilter({ priority: e.target.value })}>
          <option value="">Бүх priority</option>
          <option value="LOW">Бага</option>
          <option value="MEDIUM">Дунд</option>
          <option value="HIGH">Өндөр</option>
        </select>
        <select className="input" value={filters.assignedTo} onChange={(e) => setFilter({ assignedTo: e.target.value })}>
          <option value="">Бүх хариуцагч</option>
          {assignees.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
        <div className="flex gap-2">
          <select className="input" value={filters.sortBy} onChange={(e) => setFilter({ sortBy: e.target.value })}>
            <option value="createdAt">Үүсгэсэн огноо</option>
            <option value="dueDate">Хугацаа</option>
            <option value="title">Нэр</option>
            <option value="priority">Priority</option>
          </select>
          <button className="btn-outline px-3" title="Эрэмбийн чиглэл" onClick={() => setFilter({ order: filters.order === 'asc' ? 'desc' : 'asc' })}>
            {filters.order === 'asc' ? '↑' : '↓'}
          </button>
        </div>
        <div className="md:col-span-6">
          <button className="text-sm text-blue-700 hover:underline" onClick={reset}>Шүүлтүүр цэвэрлэх</button>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-x-auto">
        {loading ? (
          <Spinner />
        ) : error ? (
          <p className="p-4 text-red-600">{error}</p>
        ) : result.data.length === 0 ? (
          <p className="p-6 text-center text-sm text-slate-500">Даалгавар олдсонгүй.</p>
        ) : (
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Нэр</th>
                <th className="px-4 py-3">Хариуцагч</th>
                <th className="px-4 py-3">Хугацаа</th>
                <th className="px-4 py-3">Төлөв</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Үүсгэсэн</th>
                <th className="px-4 py-3 text-right">Үйлдэл</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {result.data.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium">
                    <Link to={`/tasks/${t.id}`} className="hover:text-blue-700">{t.title}</Link>
                  </td>
                  <td className="px-4 py-3">{t.assignee?.name ?? '—'}</td>
                  <td className="px-4 py-3">{formatDate(t.dueDate)}</td>
                  <td className="px-4 py-3"><StatusBadge status={t.status} overdue={isOverdue(t)} /></td>
                  <td className="px-4 py-3"><PriorityBadge priority={t.priority} /></td>
                  <td className="px-4 py-3">{formatDate(t.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Link to={`/tasks/${t.id}`} className="text-blue-700 hover:underline">Харах</Link>
                      {canEditTask(user, t) && (
                        <>
                          <Link to={`/tasks/${t.id}/edit`} className="text-slate-600 hover:underline">Засах</Link>
                          <button className="text-red-600 hover:underline" onClick={() => setToDelete(t)}>Устгах</button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
        <span>Нийт {meta.total} даалгавар</span>
        <div className="flex items-center gap-1">
          <button className="btn-outline px-3 py-1" disabled={meta.page <= 1} onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}>‹</button>
          {Array.from({ length: meta.totalPages }, (_, i) => i + 1)
            .filter((p) => Math.abs(p - meta.page) <= 2 || p === 1 || p === meta.totalPages)
            .map((p, idx, arr) => (
              <span key={p} className="flex items-center gap-1">
                {idx > 0 && p - arr[idx - 1] > 1 && <span>…</span>}
                <button
                  className={`rounded-lg px-3 py-1 ${p === meta.page ? 'bg-blue-700 text-white' : 'border border-slate-300 bg-white hover:bg-slate-50'}`}
                  onClick={() => setFilters((f) => ({ ...f, page: p }))}
                >
                  {p}
                </button>
              </span>
            ))}
          <button className="btn-outline px-3 py-1" disabled={meta.page >= meta.totalPages} onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}>›</button>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Даалгавар устгах уу?"
        message={`"${toDelete?.title}" даалгаврыг устгавал сэргээх боломжгүй.`}
        confirmText="Устгах"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
