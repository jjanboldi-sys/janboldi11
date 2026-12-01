import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errorMessage } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import Spinner from '../components/Spinner.jsx';
import { canEditTask, toInputDate } from '../utils.js';

export default function TaskForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ title: '', description: '', priority: 'MEDIUM', dueDate: '', assignedTo: '' });
  const [assignees, setAssignees] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/users/assignees').then((r) => setAssignees(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    api
      .get(`/tasks/${id}`)
      .then((res) => {
        const t = res.data;
        if (!canEditTask(user, t)) {
          toast.error('Энэ даалгаврыг засах эрхгүй');
          navigate(`/tasks/${id}`, { replace: true });
          return;
        }
        setForm({
          title: t.title,
          description: t.description ?? '',
          priority: t.priority,
          dueDate: toInputDate(t.dueDate),
          assignedTo: t.assignedTo ?? '',
        });
      })
      .catch((e) => {
        toast.error(errorMessage(e));
        navigate('/tasks', { replace: true });
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (ev) => {
    ev.preventDefault();
    const e = {};
    if (!form.title.trim()) e.title = 'Даалгаврын нэр заавал оруулна';
    if (form.title.length > 255) e.title = 'Нэр 255 тэмдэгтээс хэтрэхгүй';
    setErrors(e);
    if (Object.keys(e).length) return;

    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      priority: form.priority,
      dueDate: form.dueDate ? new Date(`${form.dueDate}T00:00:00`).toISOString() : null,
      assignedTo: form.assignedTo ? Number(form.assignedTo) : null,
    };

    setBusy(true);
    try {
      const res = isEdit ? await api.patch(`/tasks/${id}`, payload) : await api.post('/tasks', payload);
      toast.success(isEdit ? 'Өөрчлөлт хадгалагдлаа' : 'Даалгавар үүслээ');
      navigate(`/tasks/${res.data.id}`);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-4 text-2xl font-bold">{isEdit ? 'Даалгавар засах' : 'Шинэ даалгавар'}</h1>
      <form onSubmit={submit} className="card space-y-4 p-5" noValidate>
        <div>
          <label className="label">Нэр *</label>
          <input className="input" value={form.title} onChange={set('title')} />
          {errors.title && <p className="field-error">{errors.title}</p>}
        </div>
        <div>
          <label className="label">Тайлбар</label>
          <textarea className="input min-h-[100px]" value={form.description} onChange={set('description')} />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="label">Priority</label>
            <select className="input" value={form.priority} onChange={set('priority')}>
              <option value="LOW">Бага</option>
              <option value="MEDIUM">Дунд</option>
              <option value="HIGH">Өндөр</option>
            </select>
          </div>
          <div>
            <label className="label">Хугацаа</label>
            <input className="input" type="date" value={form.dueDate} onChange={set('dueDate')} />
          </div>
          <div>
            <label className="label">Хариуцагч</label>
            <select className="input" value={form.assignedTo} onChange={set('assignedTo')}>
              <option value="">— Сонгоогүй —</option>
              {assignees.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Link to={isEdit ? `/tasks/${id}` : '/tasks'} className="btn-outline">Болих</Link>
          <button className="btn-primary" disabled={busy}>{busy ? 'Хадгалж байна...' : 'Хадгалах'}</button>
        </div>
      </form>
    </div>
  );
}
