import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import api from '../services/api';
import { FiBell, FiCheck, FiMail, FiTarget, FiAlertCircle } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const Navbar = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/notifications/get_notifications.php');
      if (response.data.status === 'success') {
        setNotifications(response.data.data);
        setUnreadCount(response.data.unread_count);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchNotifications();
    
    // Poll notifications every 30 seconds for dynamic budget updates
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const markAllRead = async () => {
    try {
      const response = await api.post('/notifications/mark_as_read.php');
      if (response.data.status === 'success') {
        setUnreadCount(0);
        setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const getNotifIcon = (type) => {
    switch (type) {
      case 'budget_alert':
        return <FiAlertCircle className="w-5 h-5 text-danger" />;
      case 'goal_achieved':
        return <FiTarget className="w-5 h-5 text-success animate-bounce" />;
      default:
        return <FiMail className="w-5 h-5 text-primary" />;
    }
  };

  return (
    <header className="h-16 fixed top-0 right-0 left-64 z-10 flex items-center justify-between px-8 border-b border-slate-200/50 dark:border-slate-800/50 bg-white/50 dark:bg-slate-900/60 backdrop-blur-md">
      
      {/* Greetings */}
      <div>
        <h2 className="text-base font-bold text-slate-800 dark:text-white">
          Welcome back, {user?.full_name?.split(' ')[0]}!
        </h2>
        <p className="text-xs text-slate-400 font-medium">
          Ready to manage your financial portfolio?
        </p>
      </div>

      {/* Action Tray */}
      <div className="flex items-center gap-4">
        
        {/* Notifications Panel */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800/80 bg-white/50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-all duration-300 hover:scale-105 active:scale-95 shadow-sm"
          >
            <FiBell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-5 h-5 bg-danger text-white rounded-full text-[10px] font-bold flex items-center justify-center border border-white dark:border-slate-950 animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Popover Dropdown */}
          {showDropdown && (
            <div className="absolute right-0 mt-3 w-80 glass-panel border border-slate-200 dark:border-slate-800/80 p-4 rounded-2xl shadow-glass z-50 animate-in fade-in slide-in-from-top-3 duration-200">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800 mb-2">
                <span className="font-bold text-sm text-slate-800 dark:text-white">
                  Notifications ({unreadCount})
                </span>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="text-xs font-semibold text-primary dark:text-primary-light hover:underline flex items-center gap-1"
                  >
                    <FiCheck className="w-3.5 h-3.5" /> Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-64 overflow-y-auto space-y-2 py-1 pr-1">
                {notifications.length === 0 ? (
                  <div className="text-center py-6 text-xs text-slate-400 font-medium">
                    No notifications yet.
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`flex gap-3 p-2.5 rounded-xl text-left text-xs transition-colors border border-transparent ${
                        notif.is_read === 0 
                          ? 'bg-primary/5 dark:bg-primary/10 border-primary/10' 
                          : 'bg-transparent hover:bg-slate-50 dark:hover:bg-slate-800/30'
                      }`}
                    >
                      <div className="mt-0.5">{getNotifIcon(notif.type)}</div>
                      <div className="overflow-hidden">
                        <h4 className="font-bold text-slate-700 dark:text-slate-200 leading-snug">
                          {notif.title}
                        </h4>
                        <p className="text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                          {notif.message}
                        </p>
                        <span className="text-[10px] text-slate-400 mt-1 block">
                          {new Date(notif.created_at).toLocaleString([], {month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit'})}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 mt-2 pt-2 text-center">
                <Link
                  to="/notifications"
                  onClick={() => setShowDropdown(false)}
                  className="text-xs font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors block py-0.5"
                >
                  View All Notifications
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Mode Switch Toggle */}
        <ThemeToggle />
      </div>
    </header>
  );
};

export default Navbar;
