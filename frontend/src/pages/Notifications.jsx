import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Loader from '../components/Loader';
import toast, { Toaster } from 'react-hot-toast';
import { FiBell, FiCheck, FiTrash2, FiMail, FiTarget, FiAlertCircle } from 'react-icons/fi';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/notifications/get_notifications.php');
      if (response.data.status === 'success') {
        setNotifications(response.data.data);
      }
    } catch (e) {
      toast.error("Failed to load notifications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    try {
      const response = await api.post('/notifications/mark_as_read.php');
      if (response.data.status === 'success') {
        toast.success("All notifications marked as read.");
        fetchNotifications();
      }
    } catch (e) {
      toast.error("Failed to update notifications.");
    }
  };

  const getNotifIcon = (type) => {
    switch (type) {
      case 'budget_alert':
        return (
          <div className="w-10 h-10 rounded-xl bg-danger/10 text-danger flex items-center justify-center border border-danger/10">
            <FiAlertCircle className="w-5 h-5" />
          </div>
        );
      case 'goal_achieved':
        return (
          <div className="w-10 h-10 rounded-xl bg-success/10 text-success flex items-center justify-center border border-success/10 animate-pulse">
            <FiTarget className="w-5 h-5 animate-bounce" />
          </div>
        );
      default:
        return (
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center border border-primary/10">
            <FiMail className="w-5 h-5" />
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />
      
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white font-sans">
            Notifications Center
          </h1>
          <p className="text-xs text-slate-400 font-semibold">
            Track system milestones, overspending limits, and password recovery records.
          </p>
        </div>
        
        {notifications.some(n => n.is_read === 0) && (
          <button
            onClick={handleMarkAllRead}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-2 transition-all duration-300"
          >
            <FiCheck /> Mark All as Read
          </button>
        )}
      </div>

      {loading ? (
        <Loader />
      ) : notifications.length === 0 ? (
        <div className="glass-panel p-12 text-center rounded-2xl border border-slate-200/50 dark:border-slate-800/50 flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-450">
            <FiBell className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350">Notifications Inbox Empty</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">
              We'll broadcast notices here whenever budgets are breached or savings goals are fully met.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4 max-w-3xl">
          {notifications.map((notif) => (
            <div 
              key={notif.id}
              className={`glass-panel p-4 rounded-2xl border flex gap-4 transition-all duration-300 ${
                notif.is_read === 0 
                  ? 'border-primary/20 bg-primary/5 dark:bg-primary/10' 
                  : 'border-slate-200/50 dark:border-slate-800/50'
              }`}
            >
              {getNotifIcon(notif.type)}
              
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-sm font-extrabold text-slate-800 dark:text-white">
                    {notif.title}
                  </h3>
                  <span className="text-[10px] text-slate-400 font-bold">
                    {new Date(notif.created_at).toLocaleString([], { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' })}
                  </span>
                </div>
                
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
                  {notif.message}
                </p>

                {notif.is_read === 0 && (
                  <button
                    onClick={async () => {
                      await api.post('/notifications/mark_as_read.php', { id: notif.id });
                      fetchNotifications();
                    }}
                    className="text-[10px] text-primary dark:text-primary-light hover:underline font-extrabold mt-1 block uppercase"
                  >
                    Mark as read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
