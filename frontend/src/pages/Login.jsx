import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast, { Toaster } from 'react-hot-toast';
import { FiUser, FiLock, FiMail, FiShield, FiArrowRight } from 'react-icons/fi';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  
  // View states: 'login', 'forgot', 'reset'
  const [view, setView] = useState('login');
  const [loading, setLoading] = useState(false);

  // Form Fields
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      toast.error("Please enter both username and password.");
      return;
    }
    setLoading(true);
    try {
      const response = await api.post('/auth/login.php', { username, password });
      if (response.data.status === 'success') {
        login(response.data.user, response.data.token);
        toast.success("Login successful!");
        navigate('/');
      } else {
        toast.error(response.data.message || "Login failed.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter your registered email.");
      return;
    }
    setLoading(true);
    try {
      const response = await api.post('/auth/forgot_password.php', { email });
      if (response.data.status === 'success') {
        toast.success(response.data.message, { duration: 6000 });
        setView('reset');
      } else {
        toast.error(response.data.message || "Failed to trigger recovery.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Error during request.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    if (!otp || !newPassword) {
      toast.error("Please fill in both the OTP and your new password.");
      return;
    }
    setLoading(true);
    try {
      const response = await api.post('/auth/reset_password.php', { email, otp, new_password: newPassword });
      if (response.data.status === 'success') {
        toast.success("Password reset successful! You can now log in.");
        setView('login');
        setPassword('');
      } else {
        toast.error(response.data.message || "Reset failed.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid OTP or request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 overflow-hidden relative p-4">
      <Toaster position="top-right" />
      
      {/* Dynamic Background Glowing Blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[100px] animate-pulse"></div>
      <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-accent/20 rounded-full blur-[80px] animate-pulse delay-700"></div>

      {/* Glass card container */}
      <div className="w-full max-w-md glass-panel p-8 rounded-3xl border border-white/10 dark:bg-slate-950/75 shadow-glass z-10 animate-in fade-in zoom-in-95 duration-300">
        
        {/* Logo and Greeting */}
        <div className="text-center mb-8">
          <div className="inline-flex w-12 h-12 rounded-2xl grad-primary items-center justify-center text-white font-extrabold text-2xl mb-4 shadow-lg shadow-primary/30">
            A
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">
            {view === 'login' && "Sign in to Apex"}
            {view === 'forgot' && "Recover your account"}
            {view === 'reset' && "Set new password"}
          </h2>
          <p className="text-xs text-slate-400 font-medium mt-1">
            {view === 'login' && "Manage your income, expenses, and monthly budgets."}
            {view === 'forgot' && "We will issue an email containing your recovery OTP."}
            {view === 'reset' && "Enter the OTP received in your email inbox."}
          </p>
        </div>

        {/* View forms */}
        {view === 'login' && (
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">Username / Email</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                  <FiUser className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  placeholder="Enter username or email"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-sm bg-slate-900/60 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-primary transition-colors focus:ring-1 focus:ring-primary"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-semibold text-slate-300 block">Password</label>
                <button
                  type="button"
                  onClick={() => setView('forgot')}
                  className="text-xs font-semibold text-primary-light hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                  <FiLock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-sm bg-slate-900/60 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-primary transition-colors focus:ring-1 focus:ring-primary"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-primary hover:bg-primary-dark font-bold text-sm text-white transition-all duration-300 flex items-center justify-center gap-2 group hover:shadow-lg hover:shadow-primary/25 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]"
            >
              {loading ? "AUTHENTICATING..." : "SIGN IN"}
              <FiArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            <div className="text-center pt-2 text-xs text-slate-400">
              Don't have an account?{' '}
              <Link to="/register" className="font-bold text-primary-light hover:underline">
                Create account
              </Link>
            </div>
          </form>
        )}

        {view === 'forgot' && (
          <form onSubmit={handleForgot} className="space-y-5">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">Registered Email</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                  <FiMail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  placeholder="your-email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-sm bg-slate-900/60 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-primary transition-colors focus:ring-1 focus:ring-primary"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-primary hover:bg-primary-dark font-bold text-sm text-white transition-all duration-300 flex items-center justify-center gap-2 group hover:shadow-lg hover:shadow-primary/25 disabled:opacity-50"
            >
              {loading ? "SENDING CODE..." : "SEND RECOVERY OTP"}
            </button>

            <button
              type="button"
              onClick={() => setView('login')}
              className="w-full py-3 rounded-xl border border-white/10 hover:bg-white/5 font-semibold text-sm text-slate-300 transition-colors block text-center"
            >
              BACK TO LOGIN
            </button>
          </form>
        )}

        {view === 'reset' && (
          <form onSubmit={handleReset} className="space-y-5">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5 font-medium">OTP Verification Code</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                  <FiShield className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  placeholder="Enter 6-digit OTP code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-sm bg-slate-900/60 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-primary transition-colors focus:ring-1 focus:ring-primary"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">New Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                  <FiLock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  placeholder="Enter a strong new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-sm bg-slate-900/60 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-primary transition-colors focus:ring-1 focus:ring-primary"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-primary hover:bg-primary-dark font-bold text-sm text-white transition-all duration-300 flex items-center justify-center gap-2 group hover:shadow-lg hover:shadow-primary/25 disabled:opacity-50"
            >
              {loading ? "RESETTING PASSWORD..." : "SAVE NEW PASSWORD"}
            </button>

            <button
              type="button"
              onClick={() => setView('login')}
              className="w-full py-3 rounded-xl border border-white/10 hover:bg-white/5 font-semibold text-sm text-slate-300 transition-colors block text-center"
            >
              CANCEL
            </button>
          </form>
        )}

      </div>
    </div>
  );
};

export default Login;
