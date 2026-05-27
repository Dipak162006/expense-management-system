import React from 'react';

const Loader = ({ fullScreen = false }) => {
  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-darkBg/50 backdrop-blur-md">
        <div className="flex flex-col items-center gap-4">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 rounded-full border-4 border-slate-300 dark:border-slate-800 opacity-25"></div>
            <div className="absolute inset-0 rounded-full border-4 border-t-primary border-r-accent animate-spin"></div>
          </div>
          <span className="text-sm font-semibold tracking-wider text-slate-500 dark:text-slate-400 animate-pulse">
            LOADING APEX...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center py-8">
      <div className="relative w-10 h-10">
        <div className="absolute inset-0 rounded-full border-4 border-slate-300 dark:border-slate-800 opacity-25"></div>
        <div className="absolute inset-0 rounded-full border-4 border-t-primary border-r-accent animate-spin"></div>
      </div>
    </div>
  );
};

export default Loader;
