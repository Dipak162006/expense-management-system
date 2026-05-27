import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Loader from '../components/Loader';
import Modal from '../components/Modal';
import toast, { Toaster } from 'react-hot-toast';
import { FiPlus, FiAlertTriangle, FiCalendar, FiDollarSign } from 'react-icons/fi';

const Budgets = () => {
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Month & Year controls
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  // Budget Modal State
  const [showModal, setShowModal] = useState(false);
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');

  const fetchBudgets = async () => {
    try {
      const response = await api.get('/budgets/get_budgets.php', {
        params: { month, year }
      });
      if (response.data.status === 'success') {
        setBudgets(response.data.data);
      }
    } catch (e) {
      toast.error("Failed to load monthly budgets.");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories/get_categories.php');
      if (response.data.status === 'success') {
        setCategories(response.data.data.filter(c => c.type === 'expense'));
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchBudgets();
  }, [month, year]);

  const handleBudgetSubmit = async (e) => {
    e.preventDefault();
    if (!categoryId || !amount || amount <= 0) {
      toast.error("Please select a valid category and input a positive budget amount.");
      return;
    }

    setSaving(true);
    try {
      const response = await api.post('/budgets/set_budget.php', {
        category_id: categoryId,
        amount: parseFloat(amount),
        month,
        year
      });
      if (response.data.status === 'success') {
        toast.success(response.data.message);
        setShowModal(false);
        setCategoryId('');
        setAmount('');
        fetchBudgets();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to set budget threshold.");
    } finally {
      setSaving(false);
    }
  };

  const months = [
    { value: 1, name: 'January' }, { value: 2, name: 'February' }, { value: 3, name: 'March' },
    { value: 4, name: 'April' }, { value: 5, name: 'May' }, { value: 6, name: 'June' },
    { value: 7, name: 'July' }, { value: 8, name: 'August' }, { value: 9, name: 'September' },
    { value: 10, name: 'October' }, { value: 11, name: 'November' }, { value: 12, name: 'December' }
  ];

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />
      
      {/* Top Banner Row */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white font-sans">
            Monthly Budgets
          </h1>
          <p className="text-xs text-slate-400 font-semibold">
            Establish limits per expense category, check visual thresholds, and control outflows.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary/95 text-white text-sm font-semibold flex items-center gap-2 shadow-lg shadow-primary/10 transition-all duration-300"
        >
          <FiPlus /> Set Budget
        </button>
      </div>

      {/* Date controls */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-semibold">
          <FiCalendar className="w-4 h-4 text-primary" /> Select Period:
        </div>
        
        <div>
          <select
            value={month}
            onChange={(e) => setMonth(parseInt(e.target.value))}
            className="px-3.5 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none"
          >
            {months.map(m => (
              <option key={m.value} value={m.value}>{m.name}</option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={year}
            onChange={(e) => setYear(parseInt(e.target.value))}
            className="px-3.5 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none"
          >
            {[2024, 2025, 2026, 2027].map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Budget Grid */}
      {loading ? (
        <Loader />
      ) : budgets.length === 0 ? (
        <div className="glass-panel p-12 text-center rounded-2xl border border-slate-200/50 dark:border-slate-800/50 flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
            <FiDollarSign className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350">No Budgets Defined</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">
              You haven't defined any budget thresholds for {months.find(m => m.value === month)?.name} {year}. Click the button above to assign monthly category limits.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {budgets.map((b) => {
            const spent = parseFloat(b.current_spend);
            const limit = parseFloat(b.amount);
            const percent = limit > 0 ? Math.min(100, (spent / limit) * 100) : 0;
            const remaining = limit - spent;
            const isExceeded = spent > limit;

            return (
              <div 
                key={b.id} 
                className={`glass-panel p-6 rounded-2xl border flex flex-col justify-between transition-all duration-300 relative overflow-hidden ${
                  isExceeded 
                    ? 'border-danger/25 bg-danger/5 dark:bg-danger/5 shadow-lg shadow-danger/5 animate-pulse' 
                    : 'glass-panel-hover border-slate-200/50 dark:border-slate-800/50'
                }`}
              >
                {/* Header info */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span 
                      className="inline-flex w-3.5 h-3.5 rounded-full" 
                      style={{ backgroundColor: b.category_color }} 
                    />
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-800 dark:text-white">
                        {b.category_name}
                      </h3>
                      <span className="text-[10px] text-slate-400 font-bold block">Category Budget</span>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <span className="text-xs font-semibold text-slate-400 tracking-wider">LIMIT</span>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      ${limit.toLocaleString('en-US', {minimumFractionDigits:2})}
                    </h4>
                  </div>
                </div>

                {/* Progress Visual Tracker */}
                <div className="space-y-2 mt-2">
                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase">
                    <span>Spent: ${spent.toLocaleString('en-US', {minimumFractionDigits:2})}</span>
                    <span>{percent.toFixed(0)}%</span>
                  </div>
                  
                  {/* Slider background */}
                  <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        isExceeded ? 'bg-danger' : percent > 85 ? 'bg-amber-500' : 'bg-primary'
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>

                {/* Bottom Row remaining status */}
                <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100 dark:border-slate-800/40 text-xs font-semibold">
                  <div>
                    {isExceeded ? (
                      <span className="text-danger flex items-center gap-1">
                        <FiAlertTriangle className="w-4 h-4 animate-bounce" /> Exceeded by ${Math.abs(remaining).toLocaleString('en-US', {minimumFractionDigits:2})}
                      </span>
                    ) : (
                      <span className="text-slate-400">
                        Remaining: <strong className="text-slate-600 dark:text-slate-200">${remaining.toLocaleString('en-US', {minimumFractionDigits:2})}</strong>
                      </span>
                    )}
                  </div>
                  
                  <div>
                    <button
                      onClick={() => {
                        setCategoryId(b.category_id);
                        setAmount(b.amount);
                        setShowModal(true);
                      }}
                      className="text-[10px] font-bold text-primary dark:text-primary-light hover:underline uppercase"
                    >
                      Update Threshold
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Set/Edit Budget Modal overlay */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Configure Category Budget">
        <form onSubmit={handleBudgetSubmit} className="space-y-4 text-xs font-medium">
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Expense Category *</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-250 bg-transparent text-slate-800 dark:text-white dark:border-slate-750 focus:outline-none focus:border-primary"
              required
            >
              <option value="" className="bg-slate-900">Select Category</option>
              {categories.map(c => (
                <option key={c.id} value={c.id} className="bg-slate-900">{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Monthly Budget Limit ($) *</label>
            <input
              type="number"
              step="1"
              placeholder="e.g. 500"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-250 bg-transparent text-slate-800 dark:text-white dark:border-slate-750 focus:outline-none focus:border-primary"
              required
            />
            <span className="text-[9px] text-slate-400 font-bold block mt-1.5">
              Applies only to the selected period: {months.find(m => m.value === month)?.name} {year}.
            </span>
          </div>

          <div className="flex gap-3 pt-3">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="w-1/2 py-2.5 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl font-bold text-slate-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="w-1/2 py-2.5 rounded-xl bg-primary hover:bg-primary/95 text-white font-bold shadow-lg shadow-primary/10 disabled:opacity-50"
            >
              {saving ? "CONFIGURING..." : "SAVE BUDGET"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Budgets;
