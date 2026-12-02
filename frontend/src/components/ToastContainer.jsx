import React from 'react';
import { useApp } from '../context/AppContext';

export default function ToastContainer() {
  const { toasts, removeToast } = useApp();
  if (!toasts.length) return null;

  return (
    <div id="toast-container" className="toast-container" aria-live="polite">
      {toasts.map(item => (
        <div key={item.id} className={`toast toast-${item.type || 'info'}`} onClick={() => removeToast(item.id)}>
          <span>{item.message}</span>
        </div>
      ))}
    </div>
  );
}
