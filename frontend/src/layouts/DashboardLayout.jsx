import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAppSelector } from '../hooks/storeHooks';
import styles from './DashboardLayout.module.css';

/**
 * DashboardLayout wraps all authenticated dashboard routes.
 * It contains standard navigation headers, sidebar layouts, and sidebar routes.
 */
const DashboardLayout = () => {
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);

  // Redirect to login if user is not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Get initials for avatar
  const getInitials = (name) => {
    if (!name) return 'PR';
    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .toUpperCase();
  };

  return (
    <div className={styles.layoutWrapper}>
      {/* Main app panel */}
      <div className={styles.mainArea}>
        {/* Top Header */}
        <header className={styles.header}>
          <div className={styles.headerBrand}>
            <span className={styles.brandText}>Pharma CRM AI</span>
            <span className={styles.brandDivider}>|</span>
            <span className={styles.pageHeaderTitle}>Field Representative Portal</span>
          </div>
          
          {user && (
            <div className={styles.userArea}>
              <div className={styles.userInfo}>
                <span className={styles.userName}>{user.name}</span>
                <span className={styles.userRole}>Representative</span>
              </div>
              <div className={styles.userAvatar}>
                {getInitials(user.name)}
              </div>
            </div>
          )}
        </header>

        {/* Content Outlet */}
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
