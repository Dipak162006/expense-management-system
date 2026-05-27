import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Loader from '../components/Loader';
import toast, { Toaster } from 'react-hot-toast';
import { FiUser, FiMail, FiPhone, FiLock, FiActivity, FiShield } from 'react-icons/fi';

const Profile = () => {
  const { user, updateProfileState } = useAuth();
  
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [logs, setLogs] = useState([]);

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  // Password Fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const fetchProfile = async () => {
    try {
      const response = await api.get('/profile/get_profile.php');
      if (response.data.status === 'success') {
        const prof = response.data.data.profile;
        setFullName(prof.full_name);
        setEmail(prof.email);
        setPhone(prof.phone || '');
        setLogs(response.data.data.logs);
      }
    } catch (e) {
      toast.error("Failed to load user profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleDetailsSubmit = async (e) => {
    e.preventDefault();
    if (!fullName || !email) {
      toast.error("Please fill out both full name and email.");
      return;
    }

    setUpdating(true);
    try {
      const response = await api.post('/profile/update_profile.php', {
        full_name: fullName,
        email,
        phone
      });
      if (response.data.status === 'success') {
        toast.success("Profile details updated successfully!");
        updateProfileState({ ...user, full_name: fullName, email, phone });
        fetchProfile();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save profile.");
    } finally {
      setUpdating(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all password fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New password and confirm password do not match.");
      return;
    }

    setUpdating(true);
    try {
      const response = await api.post('/profile/update_profile.php', {
        full_name: fullName,
        email,
        phone,
        current_password: currentPassword,
        new_password: newPassword
      });
      if (response.data.status === 'success') {
        toast.success("Password successfully changed!");
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        fetchProfile();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Password change failed.");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div className="space-y-8 text-xs font-semibold text-slate-600 dark:text-slate-350">
      <Toaster position="top-right" />
      
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white font-sans">
          Profile & Security Settings
        </h1>
        <p className="text-xs text-slate-400 font-semibold mt-0.5">
          Edit your details, adjust security credentials, and review recent activity logs.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Profile Card Form */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 space-y-6">
          <div className="flex items-center gap-3">
            <FiUser className="w-5 h-5 text-primary" />
            <h3 className="text-base font-bold text-slate-800 dark:text-white">Account Information</h3>
          </div>
          
          <form onSubmit={handleDetailsSubmit} className="space-y-4">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Username (Static)</label>
              <input
                type="text"
                value={`@${user?.username}`}
                disabled
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/50 bg-slate-100 dark:bg-slate-900/40 text-slate-400 dark:border-slate-800 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Full Name *</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <FiUser className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  placeholder="Enter full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-250 bg-transparent text-slate-800 dark:text-white dark:border-slate-750 focus:outline-none focus:border-primary"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Email *</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                    <FiMail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    placeholder="email@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-250 bg-transparent text-slate-800 dark:text-white dark:border-slate-750 focus:outline-none focus:border-primary"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Phone</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                    <FiPhone className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="Optional contact"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-250 bg-transparent text-slate-800 dark:text-white dark:border-slate-750 focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={updating}
              className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary/95 text-white font-bold tracking-wider shadow-lg shadow-primary/10 disabled:opacity-50 transition-all duration-300"
            >
              {updating ? "SAVING..." : "UPDATE DETAILS"}
            </button>
          </form>
        </div>

        {/* Change Password Card Form */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 space-y-6">
          <div className="flex items-center gap-3">
            <FiLock className="w-5 h-5 text-primary" />
            <h3 className="text-base font-bold text-slate-800 dark:text-white">Change Credentials</h3>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Current Password *</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <FiLock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  placeholder="Enter current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-250 bg-transparent text-slate-800 dark:text-white dark:border-slate-750 focus:outline-none focus:border-primary"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">New Password *</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                    <FiLock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-250 bg-transparent text-slate-800 dark:text-white dark:border-slate-750 focus:outline-none focus:border-primary"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Confirm New Password *</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                    <FiLock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-250 bg-transparent text-slate-800 dark:text-white dark:border-slate-750 focus:outline-none focus:border-primary"
                    required
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={updating}
              className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary/95 text-white font-bold tracking-wider shadow-lg shadow-primary/10 disabled:opacity-50 transition-all duration-300"
            >
              {updating ? "RESETTING..." : "SAVE NEW PASSWORD"}
            </button>
          </form>
        </div>

      </div>

      {/* Security Audit Log Grid */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 space-y-4">
        <div className="flex items-center gap-3">
          <FiActivity className="w-5 h-5 text-primary" />
          <h3 className="text-base font-bold text-slate-800 dark:text-white">Security & Activity Log</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200/50 dark:border-slate-800/50 text-slate-450 uppercase font-bold tracking-wider">
                <th className="pb-3">Action</th>
                <th className="pb-3">Details</th>
                <th className="pb-3">IP Address</th>
                <th className="pb-3 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/30">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center py-6 text-slate-400 font-medium">No activity registered.</td>
                </tr>
              ) : (
                logs.map((log, index) => (
                  <tr key={index} className="hover:bg-slate-50/30 dark:hover:bg-slate-800/10 transition-colors">
                    <td className="py-3 font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <FiShield className="text-primary w-3.5 h-3.5" /> {log.action}
                    </td>
                    <td className="py-3 text-slate-500 font-semibold">{log.details}</td>
                    <td className="py-3 text-slate-400 font-semibold">{log.ip_address}</td>
                    <td className="py-3 text-right text-slate-450 font-medium">
                      {new Date(log.created_at).toLocaleString([], { month:'short', day:'numeric', year:'numeric', hour:'2-digit', minute:'2-digit' })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Profile;
