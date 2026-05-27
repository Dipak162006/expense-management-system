import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import toast, { Toaster } from 'react-hot-toast';
import { FiUser, FiLock, FiMail, FiPhone, FiArrowRight, FiEdit2 } from 'react-icons/fi';

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // Form Fields
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!username || !email || !password || !fullName) {
      toast.error("Please fill in all required fields.");
      return;
    }
    
    setLoading(true);
    try {
      const response = await api.post('/auth/register.php', {
        username,
        email,
        password,
        full_name: fullName,
        phone
      });
      if (response.data.status === 'success') {
        toast.success("Account created successfully! Redirecting...");
        setTimeout(() => {
          navigate('/login');
        }, 1500);
      } else {
        toast.error(response.data.message || "Registration failed.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed. Username/Email may already be in use.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 overflow-hidden relative p-4">
      <Toaster position="top-right" />
      
      {/* Background Glowing Blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[100px] animate-pulse"></div>
      <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-accent/20 rounded-full blur-[80px] animate-pulse delay-700"></div>

      {/* Glass card container */}
      <div className="w-full max-w-md glass-panel p-8 rounded-3xl border border-white/10 dark:bg-slate-950/75 shadow-glass z-10 animate-in fade-in zoom-in-95 duration-300">
        
        {/* Logo and Greeting */}
        <div className="text-center mb-6">
          <div className="inline-flex w-12 h-12 rounded-2xl grad-accent items-center justify-center text-white font-extrabold text-2xl mb-4 shadow-lg shadow-accent/30">
            A
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white font-sans">
            Create an Account
          </h2>
          <p className="text-xs text-slate-400 font-medium mt-1">
            Sign up to access dashboards, charts, and budget analytics.
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="text-[10px] font-bold text-slate-400 tracking-wider block mb-1 uppercase">Full Name *</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                <FiEdit2 className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Enter full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-slate-900/60 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-accent transition-colors focus:ring-1 focus:ring-accent"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 tracking-wider block mb-1 uppercase">Username *</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                <FiUser className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Choose a username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-slate-900/60 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-accent transition-colors focus:ring-1 focus:ring-accent"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 tracking-wider block mb-1 uppercase">Email Address *</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                <FiMail className="w-4 h-4" />
              </span>
              <input
                type="email"
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-slate-900/60 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-accent transition-colors focus:ring-1 focus:ring-accent"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 tracking-wider block mb-1 uppercase">Phone Number</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                <FiPhone className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Optional contact number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-slate-900/60 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-accent transition-colors focus:ring-1 focus:ring-accent"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 tracking-wider block mb-1 uppercase">Password *</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                <FiLock className="w-4 h-4" />
              </span>
              <input
                type="password"
                placeholder="Select a secure password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-slate-900/60 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-accent transition-colors focus:ring-1 focus:ring-accent"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-accent hover:bg-accent-dark font-bold text-sm text-white transition-all duration-300 flex items-center justify-center gap-2 group hover:shadow-lg hover:shadow-accent/25 disabled:opacity-50 active:scale-[0.98] mt-2"
          >
            {loading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
            <FiArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>

          <div className="text-center pt-2 text-xs text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-accent-light hover:underline">
              Sign In
            </Link>
          </div>
        </form>

      </div>
    </div>
  );
};

export default Register;
