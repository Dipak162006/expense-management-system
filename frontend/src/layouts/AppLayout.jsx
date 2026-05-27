import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const AppLayout = () => {
  const { user } = useAuth();

  // Route protection - if user is not authenticated, redirect to Login page
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-darkBg transition-colors duration-300">
      
      {/* Navigation Layout */}
      <Sidebar />
      <Navbar />

      {/* Main Viewport Container */}
      <main className="pl-64 pt-16 min-h-screen">
        <div className="p-8 max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-300">
          <Outlet />
        </div>
      </main>
      
    </div>
  );
};

export default AppLayout;
