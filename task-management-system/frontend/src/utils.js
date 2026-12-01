export const STATUS_LABEL = { TODO: 'Хийх', IN_PROGRESS: 'Явагдаж буй', DONE: 'Дууссан' };
export const PRIORITY_LABEL = { LOW: 'Бага', MEDIUM: 'Дунд', HIGH: 'Өндөр' };

export function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('mn-MN', { year: 'numeric', month: '2-digit', day: '2-digit' });
}

// <input type="date"> дээр харуулах YYYY-MM-DD (local)
export function toInputDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function isOverdue(task) {
  return Boolean(task.dueDate) && task.status !== 'DONE' && new Date(task.dueDate) < new Date();
}

// Засах, устгах: үүсгэгч эсвэл ADMIN
export function canEditTask(user, task) {
  return user.role === 'ADMIN' || task.createdBy === user.id;
}

// Төлөв өөрчлөх: ADMIN, үүсгэгч, хариуцагч
export function canChangeStatus(user, task) {
  return user.role === 'ADMIN' || task.createdBy === user.id || task.assignedTo === user.id;
}
