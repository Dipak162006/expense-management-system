import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  FiGrid, FiCreditCard, FiTrendingUp, FiPieChart, 
  FiTarget, FiFileText, FiUser, FiLogOut, FiDollarSign 
} from 'react-icons/fi';

const Sidebar = () => {
  const { user, logout } = useAuth();

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: FiGrid },
    { name: 'Expenses', path: '/expenses', icon: FiCreditCard },
    { name: 'Income', path: '/income', icon: FiTrendingUp },
    { name: 'Budgets', path: '/budgets', icon: FiDollarSign },
    { name: 'Savings Goals', path: '/goals', icon: FiTarget },
    { name: 'Analytics', path: '/analytics', icon: FiPieChart },
    { name: 'Reports', path: '/reports', icon: FiFileText },
    { name: 'Profile Settings', path: '/profile', icon: FiUser },
  ];

  return (
    <aside className="w-64 fixed inset-y-0 left-0 z-20 flex flex-col glass-panel border-r border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-900/85">
      {/* SaaS Logo */}
      <div className="h-16 flex items-center gap-2 px-6 border-b border-slate-200/40 dark:border-slate-800/40">
        <div className="w-9 h-9 rounded-xl grad-primary flex items-center justify-center text-white font-extrabold text-xl shadow-md shadow-primary/20">
          A
        </div>
        <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          APEX FINANCE
        </span>
      </div>

      {/* User Card Previews */}
      <div className="p-4 mx-3 my-4 rounded-2xl bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800/40 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center font-bold text-primary dark:text-primary-light">
          {user?.full_name?.charAt(0).toUpperCase()}
        </div>
        <div className="overflow-hidden">
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
            {user?.full_name}
          </h4>
          <p className="text-xs text-slate-400 truncate">
            @{user?.username}
          </p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `
                flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 group
                ${isActive 
                  ? 'bg-primary/10 text-primary dark:text-primary-light border-l-4 border-primary dark:bg-primary/10' 
                  : 'text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800/50 hover:text-slate-800 dark:hover:text-slate-200'
                }
              `}
            >
              <Icon className="w-5 h-5 flex-shrink-0 group-hover:scale-110 transition-transform" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Log Out */}
      <div className="p-4 border-t border-slate-200/40 dark:border-slate-800/40">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-danger/80 hover:text-danger hover:bg-danger/5 dark:hover:bg-danger/10 transition-all duration-300"
        >
          <FiLogOut className="w-5 h-5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
