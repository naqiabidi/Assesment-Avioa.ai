import React from 'react';
import styles from './Button.module.css';

/**
 * Reusable Button component with multiple visual states and variants.
 */
const Button = ({
  children,
  type = 'button',
  variant = 'primary', // primary, secondary, outline, text, danger
  size = 'md',        // sm, md, lg
  onClick,
  disabled = false,
  className = '',
  icon = null,
}) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${styles.btn} ${styles[variant]} ${styles[size]} ${className}`}
    >
      {icon && <span className={styles.icon}>{icon}</span>}
      {children}
    </button>
  );
};

export default Button;
