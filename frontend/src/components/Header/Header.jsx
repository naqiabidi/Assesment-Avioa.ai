import React from 'react';
import styles from './Header.module.css';

/**
 * Reusable Header component for dashboard pages.
 */
const Header = ({ title, subtitle, extraActions = null }) => {
  return (
    <header className={styles.header}>
      <div className={styles.titleArea}>
        <h2 className={styles.title}>{title}</h2>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
      {extraActions && <div className={styles.actions}>{extraActions}</div>}
    </header>
  );
};

export default Header;
