import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errorMessage } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import Spinner from '../components/Spinner.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { PriorityBadge, StatusBadge } from '../components/Badges.jsx';
import { canChangeStatus, canEditTask, formatDate, isOverdue } from '../utils.js';

export default function TaskDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setTask(null);
    api.get(`/tasks/${id}`).then((r) => setTask(r.data)).catch((e) => setError(errorMessage(e)));
  }, [id]);

  const changeStatus = async (status) => {
    try {
      const { data } = await api.patch(`/tasks/${id}/status`, { status });
      setTask(data);
      toast.success('Төлөв шинэчлэгдлээ');
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await api.delete(`/tasks/${id}`);
      toast.success('Даалгавар устгагдлаа');
      navigate('/tasks', { replace: true });
    } catch (e) {
      toast.error(errorMessage(e));
      setBusy(false);
      setConfirm(false);
    }
  };

  if (error) {
    return (
      <div className="space-y-3">
        <p className="text-red-600">{error}</p>
        <Link to="/tasks" className="text-blue-700 hover:underline">← Жагсаалт руу буцах</Link>
      </div>
    );
  }
  if (!task) return <Spinner />;

  const Row = ({ label, children }) => (
    <div className="grid grid-cols-3 gap-2 py-2 text-sm">
      <dt className="text-slate-500">{label}</dt>
      <dd className="col-span-2">{children}</dd>
    </div>
  );

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link to="/tasks" className="text-sm text-blue-700 hover:underline">← Жагсаалт руу буцах</Link>
      <div className="card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-2xl font-bold">{task.title}</h1>
          <div className="flex items-center gap-2">
            <StatusBadge status={task.status} overdue={isOverdue(task)} />
            <PriorityBadge priority={task.priority} />
          </div>
        </div>

        <dl className="mt-4 divide-y divide-slate-100">
          <Row label="Тайлбар">{task.description || '—'}</Row>
          <Row label="Хариуцагч">{task.assignee?.name ?? '—'}</Row>
          <Row label="Үүсгэсэн">{task.creator?.name}</Row>
          <Row label="Хугацаа">{formatDate(task.dueDate)}</Row>
          <Row label="Үүсгэсэн огноо">{formatDate(task.createdAt)}</Row>
          <Row label="Шинэчлэгдсэн">{formatDate(task.updatedAt)}</Row>
        </dl>

        {canChangeStatus(user, task) && (
          <div className="mt-4">
            <label className="label">Төлөв өөрчлөх</label>
            <select className="input max-w-xs" value={task.status} onChange={(e) => changeStatus(e.target.value)}>
              <option value="TODO">Хийх</option>
              <option value="IN_PROGRESS">Явагдаж буй</option>
              <option value="DONE">Дууссан</option>
            </select>
          </div>
        )}

        {canEditTask(user, task) && (
          <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4">
            <Link to={`/tasks/${task.id}/edit`} className="btn-outline">Засах</Link>
            <button className="btn-danger" onClick={() => setConfirm(true)}>Устгах</button>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirm}
        title="Даалгавар устгах уу?"
        message="Энэ үйлдлийг буцаах боломжгүй."
        confirmText="Устгах"
        busy={busy}
        onConfirm={remove}
        onCancel={() => setConfirm(false)}
      />
    </div>
  );
}
