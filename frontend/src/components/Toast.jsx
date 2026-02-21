import { useEffect } from 'react';

export default function Toast({ message, onClose, duration = 3000, variant = 'success' }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  return (
    <div className={`toast toast--${variant}`} role="status">
      {message}
    </div>
  );
}
