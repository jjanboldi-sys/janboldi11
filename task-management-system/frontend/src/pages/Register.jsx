import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { errorMessage } from '../api.js';

export default function Register() {
  const { user, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Нэрээ оруулна уу';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Зөв email оруулна уу';
    if (form.password.length < 8) e.password = 'Нууц үг 8-аас доошгүй тэмдэгттэй байна';
    if (form.confirmPassword !== form.password) e.confirmPassword = 'Нууц үг таарахгүй байна';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setBusy(true);
    try {
      await register(form);
      toast.success('Бүртгэл амжилттай үүслээ');
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const Field = ({ k, label, type = 'text' }) => (
    <div>
      <label className="label">{label}</label>
      <input className="input" type={type} value={form[k]} onChange={set(k)} />
      {errors[k] && <p className="field-error">{errors[k]}</p>}
    </div>
  );

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4 p-6" noValidate>
        <h1 className="text-2xl font-bold text-blue-700">Бүртгүүлэх</h1>
        {Field({ k: 'name', label: 'Нэр' })}
        {Field({ k: 'email', label: 'Email', type: 'email' })}
        {Field({ k: 'password', label: 'Нууц үг', type: 'password' })}
        {Field({ k: 'confirmPassword', label: 'Нууц үг давтах', type: 'password' })}
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Түр хүлээнэ үү...' : 'Бүртгүүлэх'}</button>
        <p className="text-center text-sm text-slate-500">
          Бүртгэлтэй юу? <Link to="/login" className="text-blue-700 hover:underline">Нэвтрэх</Link>
        </p>
      </form>
    </div>
  );
}
