import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAppSelector } from '../hooks/storeHooks';

/**
 * AuthLayout wraps public login and signup pages.
 * Redirects user back to Dashboard if already authenticated.
 */
const AuthLayout = () => {
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center font-sans">
      <div className="w-full max-w-md bg-white rounded-xl shadow-xl p-8">
        <Outlet />
      </div>
    </div>
  );
};

export default AuthLayout;
