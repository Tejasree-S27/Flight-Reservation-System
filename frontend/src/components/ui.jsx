import { FiLoader, FiInbox } from 'react-icons/fi';

export function LoadingSpinner({ text = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-slate-400">
      <FiLoader className="animate-spin text-3xl mb-3 text-brand-500" />
      <p className="text-sm">{text}</p>
    </div>
  );
}

export function EmptyState({ icon: Icon = FiInbox, title, message }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-slate-400">
      <Icon className="text-4xl mb-3" />
      <p className="font-medium text-slate-600">{title}</p>
      {message && <p className="text-sm mt-1">{message}</p>}
    </div>
  );
}

export function StatusBadge({ status }) {
  const isConfirmed = status === 1;
  return (
    <span className={isConfirmed ? 'badge-confirmed' : 'badge-cancelled'}>
      {isConfirmed ? 'Confirmed' : 'Cancelled'}
    </span>
  );
}

export function ErrorMessage({ message }) {
  if (!message) return null;
  return (
    <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
      {message}
    </div>
  );
}
