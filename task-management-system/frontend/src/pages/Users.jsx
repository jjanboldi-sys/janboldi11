import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import Spinner from '../components/Spinner.jsx';
import { formatDate } from '../utils.js';

export default function Users() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/users').then((r) => setUsers(r.data)).catch((e) => setError(errorMessage(e)));
  }, []);

  const changeRole = async (id, role) => {
    try {
      const { data } = await api.patch(`/users/${id}/role`, { role });
      setUsers((list) => list.map((u) => (u.id === id ? data : u)));
      toast.success('Эрх шинэчлэгдлээ');
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  if (error) return <p className="text-red-600">{error}</p>;
  if (!users) return <Spinner />;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Хэрэглэгчид</h1>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Нэр</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Бүртгүүлсэн</th>
              <th className="px-4 py-3">Эрх</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3">{u.id}</td>
                <td className="px-4 py-3 font-medium">{u.name}</td>
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3">{formatDate(u.createdAt)}</td>
                <td className="px-4 py-3">
                  <select
                    className="input max-w-[140px] py-1"
                    value={u.role}
                    disabled={u.id === me.id}
                    title={u.id === me.id ? 'Өөрийн эрхийг өөрчлөх боломжгүй' : ''}
                    onChange={(e) => changeRole(u.id, e.target.value)}
                  >
                    <option value="USER">USER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
