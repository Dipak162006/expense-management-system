import React from 'react';
import { Link } from 'react-router-dom';
import { FiHome, FiAlertCircle } from 'react-icons/fi';

const NotFound = () => {
  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center text-center p-6 space-y-6">
      <div className="w-16 h-16 rounded-2xl bg-danger/10 text-danger flex items-center justify-center border border-danger/10 animate-bounce">
        <FiAlertCircle className="w-8 h-8" />
      </div>
      
      <div className="space-y-2">
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-800 dark:text-white font-sans">
          404 - Page Not Found
        </h1>
        <p className="text-sm text-slate-400 font-semibold max-w-sm mx-auto leading-relaxed">
          The dashboard link or statement URL you are trying to reach doesn't exist or has been shifted.
        </p>
      </div>

      <Link
        to="/"
        className="px-5 py-3 rounded-xl bg-primary hover:bg-primary/95 text-white text-xs font-bold tracking-wider flex items-center gap-2 shadow-lg shadow-primary/10 transition-all duration-300"
      >
        <FiHome /> RETURN TO DASHBOARD
      </Link>
    </div>
  );
};

export default NotFound;
