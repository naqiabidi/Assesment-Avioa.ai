import React from 'react';
import styles from './Card.module.css';

/**
 * Reusable Card component.
 * Provides a clean container with soft shadows, borders, and rounded corners.
 */
const Card = ({ title, children, className = '', headerActions = null }) => {
  return (
    <div className={`${styles.card} ${className}`}>
      {title && (
        <div className={styles.cardHeader}>
          <h3 className={styles.cardTitle}>{title}</h3>
          {headerActions && <div className={styles.headerActions}>{headerActions}</div>}
        </div>
      )}
      <div className={styles.cardBody}>{children}</div>
    </div>
  );
};

export default Card;
