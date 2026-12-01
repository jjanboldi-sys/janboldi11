import { PRIORITY_LABEL, STATUS_LABEL } from '../utils.js';

const STATUS_STYLE = {
  TODO: 'bg-slate-100 text-slate-700',
  IN_PROGRESS: 'bg-blue-100 text-blue-700',
  DONE: 'bg-emerald-100 text-emerald-700',
};
const PRIORITY_STYLE = {
  LOW: 'border-slate-300 text-slate-600',
  MEDIUM: 'border-amber-400 text-amber-700',
  HIGH: 'border-red-400 text-red-600',
};

export function StatusBadge({ status, overdue }) {
  if (overdue) {
    return <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">● Хугацаа хэтэрсэн</span>;
  }
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[status]}`}>
      ● {STATUS_LABEL[status]}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  return (
    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${PRIORITY_STYLE[priority]}`}>
      {PRIORITY_LABEL[priority]}
    </span>
  );
}
