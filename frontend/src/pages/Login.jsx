import React, { useState } from 'react';
import { useAppDispatch } from '../hooks/storeHooks';
import { loginStart, loginSuccess, loginFailure } from '../redux/slices/authSlice';

/**
 * Login view.
 * Simulates logging in for field representative auth verification.
 */
const Login = () => {
  const dispatch = useAppDispatch();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(loginStart());

    // Placeholder mock login flow
    if (email && password) {
      dispatch(
        loginSuccess({
          user: { email, name: 'Pharma Representative' },
          token: 'mock-jwt-token-value',
        })
      );
    } else {
      dispatch(loginFailure('Invalid credentials provided.'));
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-800 text-center mb-6">Sign In</h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="block text-sm font-semibold text-slate-600 mb-1">Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500"
            placeholder="rep@pharma.com"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-600 mb-1">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500"
            placeholder="••••••••"
          />
        </div>
        <button
          type="submit"
          className="w-full py-2 bg-slate-800 text-white rounded-md font-semibold hover:bg-slate-700 transition"
        >
          Sign In
        </button>
      </form>
    </div>
  );
};

export default Login;
