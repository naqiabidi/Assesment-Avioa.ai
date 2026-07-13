import React from 'react';
import { useAppSelector, useAppDispatch } from '../../hooks/storeHooks';
import { removeToast } from '../../redux/slices/toastSlice';
import styles from './ToastContainer.module.css';

/**
 * ToastContainer renders sliding notification toast banners.
 */
const ToastContainer = () => {
  const dispatch = useAppDispatch();
  const toasts = useAppSelector((state) => state.toast.toasts);

  const getIcon = (type) => {
    switch (type) {
      case 'success': return '✅';
      case 'error': return '❌';
      case 'warning': return '⚠️';
      case 'info':
      default:
        return 'ℹ️';
    }
  };

  return (
    <div className={styles.container}>
      {toasts.map((toast) => (
        <div 
          key={toast.id} 
          className={`${styles.toast} ${styles[toast.type]}`}
          role="alert"
          aria-live="assertive"
        >
          <span className={styles.icon}>{getIcon(toast.type)}</span>
          <span className={styles.message}>{toast.message}</span>
          <button 
            type="button" 
            className={styles.closeBtn} 
            onClick={() => dispatch(removeToast(toast.id))}
            aria-label="Dismiss notification"
          >
            &times;
          </button>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
