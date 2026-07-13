import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import DashboardLayout from './layouts/DashboardLayout';
import AuthLayout from './layouts/AuthLayout';
import LogInteractionPage from './pages/LogInteractionPage';
import Login from './pages/Login';
import ToastContainer from './components/Toast/ToastContainer';

/**
 * Main Application routing wrapper and layout dispatcher.
 */
function App() {
  return (
    <>
      <ToastContainer />
      <BrowserRouter>
        <Routes>
          {/* Authenticated Routes */}
          <Route element={<DashboardLayout />}>
            <Route path="/" element={<LogInteractionPage />} />
          </Route>

          {/* Public / Guest Routes */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
