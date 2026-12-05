import React, { useEffect } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => onClose?.(), 4500);
    return () => window.clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;
  const isError = toast.type === 'error';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
      className={`toast-popup ${isError ? 'toast-error' : 'toast-success'}`}
    >
      <span className="toast-icon">
        {isError ? <AlertCircle size={18} strokeWidth={1.75} /> : <CheckCircle2 size={18} strokeWidth={1.75} />}
      </span>
      <div className="toast-body">
        <strong>{toast.title || (isError ? 'Action failed' : 'Success')}</strong>
        {toast.message && <p>{toast.message}</p>}
      </div>
      <button type="button" className="toast-close" onClick={onClose} aria-label="Dismiss notification">
        <X size={15} strokeWidth={1.5} />
      </button>
    </div>
  );
}
