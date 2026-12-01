import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-4 text-center">
      <div className="text-7xl font-bold text-blue-700">404</div>
      <p className="text-slate-600">Хуудас олдсонгүй.</p>
      <Link to="/" className="btn-primary">Нүүр хуудас руу</Link>
    </div>
  );
}
