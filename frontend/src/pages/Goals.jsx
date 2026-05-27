import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Loader from '../components/Loader';
import Modal from '../components/Modal';
import toast, { Toaster } from 'react-hot-toast';
import { FiPlus, FiTrash2, FiEdit, FiTarget, FiDollarSign, FiCalendar, FiTrendingUp } from 'react-icons/fi';

const Goals = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Modal States
  const [showModal, setShowModal] = useState(false);
  const [modalTitle, setModalTitle] = useState('Add Savings Goal');
  const [currentGoal, setCurrentGoal] = useState(null);

  // Contribution Modal States
  const [showContribModal, setShowContribModal] = useState(false);
  const [contribAmount, setContribAmount] = useState('');
  const [selectedGoal, setSelectedGoal] = useState(null);

  // Form Fields
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');

  const fetchGoals = async () => {
    try {
      const response = await api.get('/goals/get_goals.php');
      if (response.data.status === 'success') {
        setGoals(response.data.data);
      }
    } catch (e) {
      toast.error("Failed to load savings goals.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const openAddModal = () => {
    setCurrentGoal(null);
    setModalTitle('Add Savings Goal');
    setName('');
    setTargetAmount('');
    setCurrentAmount('0');
    setTargetDate('');
    setShowModal(true);
  };

  const openEditModal = (goal) => {
    setCurrentGoal(goal);
    setModalTitle('Edit Savings Goal');
    setName(goal.name);
    setTargetAmount(goal.target_amount);
    setCurrentAmount(goal.current_amount);
    setTargetDate(goal.target_date || '');
    setShowModal(true);
  };

  const openContribModal = (goal) => {
    setSelectedGoal(goal);
    setContribAmount('');
    setShowContribModal(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!name || !targetAmount || targetAmount <= 0) {
      toast.error("Please provide valid goal name and target amount.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name,
        target_amount: parseFloat(targetAmount),
        current_amount: parseFloat(currentAmount || 0),
        target_date: targetDate || null
      };

      let response;
      if (currentGoal) {
        payload.id = currentGoal.id;
        response = await api.post('/goals/update_goal.php', payload);
      } else {
        response = await api.post('/goals/add_goal.php', payload);
      }

      if (response.data.status === 'success') {
        toast.success(response.data.message);
        setShowModal(false);
        fetchGoals();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save savings goal.");
    } finally {
      setSaving(false);
    }
  };

  const handleContribSubmit = async (e) => {
    e.preventDefault();
    if (!contribAmount || parseFloat(contribAmount) <= 0 || !selectedGoal) {
      toast.error("Please specify a valid contribution amount.");
      return;
    }

    setSaving(true);
    try {
      const newCurrent = parseFloat(selectedGoal.current_amount) + parseFloat(contribAmount);
      const response = await api.post('/goals/update_goal.php', {
        id: selectedGoal.id,
        name: selectedGoal.name,
        target_amount: parseFloat(selectedGoal.target_amount),
        current_amount: newCurrent,
        target_date: selectedGoal.target_date
      });

      if (response.data.status === 'success') {
        toast.success(response.data.message);
        setShowContribModal(false);
        fetchGoals();
      }
    } catch (err) {
      toast.error("Failed to add contribution.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to permanently delete this savings goal?")) return;
    try {
      const response = await api.post('/goals/delete_goal.php', { id });
      if (response.data.status === 'success') {
        toast.success("Goal deleted successfully.");
        fetchGoals();
      }
    } catch (e) {
      toast.error("Failed to delete goal.");
    }
  };

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />
      
      {/* Top Banner Row */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white font-sans">
            Savings Goals
          </h1>
          <p className="text-xs text-slate-400 font-semibold">
            Define savings milestones (e.g. Dream House, Vacation fund), track contributions, and celebrate!
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary/95 text-white text-sm font-semibold flex items-center gap-2 shadow-lg shadow-primary/10 transition-all duration-300"
        >
          <FiPlus /> New Savings Goal
        </button>
      </div>

      {/* Main Grid */}
      {loading ? (
        <Loader />
      ) : goals.length === 0 ? (
        <div className="glass-panel p-12 text-center rounded-2xl border border-slate-200/50 dark:border-slate-800/50 flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-450">
            <FiTarget className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350">No Savings Goals Set</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">
              milestones make savings easier. Tap the button above to declare your first goal target!
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.map((g) => {
            const target = parseFloat(g.target_amount);
            const current = parseFloat(g.current_amount);
            const percent = Math.min(100, target > 0 ? (current / target) * 100 : 0);
            const remaining = Math.max(0, target - current);
            const isAchieved = current >= target;

            return (
              <div 
                key={g.id} 
                className={`glass-panel p-6 rounded-2xl border flex flex-col justify-between transition-all duration-300 relative overflow-hidden ${
                  isAchieved 
                    ? 'border-success/30 bg-success/5 dark:bg-success/5 shadow-lg shadow-success/5 border-2' 
                    : 'glass-panel-hover border-slate-200/50 dark:border-slate-800/50'
                }`}
              >
                {/* Header card details */}
                <div className="space-y-1 mb-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
                      <FiTarget className={isAchieved ? 'text-success animate-bounce' : 'text-primary'} />
                      {g.name}
                    </h3>
                    
                    {isAchieved && (
                      <span className="px-2 py-0.5 rounded-full bg-success/20 text-success text-[9px] font-bold uppercase tracking-wider animate-pulse">
                        Achieved! 🎉
                      </span>
                    )}
                  </div>
                  
                  {g.target_date && (
                    <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                      <FiCalendar className="w-3.5 h-3.5" /> Target: {new Date(g.target_date).toLocaleDateString([], {month:'short', day:'numeric', year:'numeric'})}
                    </span>
                  )}
                </div>

                {/* Progress bar container */}
                <div className="space-y-2 mt-2">
                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase">
                    <span>Saved: ${current.toLocaleString('en-US', {minimumFractionDigits:2})}</span>
                    <span>{percent.toFixed(0)}%</span>
                  </div>

                  <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        isAchieved ? 'bg-success' : 'bg-primary'
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>

                {/* Summary amounts */}
                <div className="grid grid-cols-2 gap-4 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/40 text-xs font-semibold text-slate-400">
                  <div>
                    <span className="block text-[9px] font-bold uppercase tracking-wider">Target Goal</span>
                    <strong className="text-slate-700 dark:text-slate-200 text-sm">
                      ${target.toLocaleString('en-US', {minimumFractionDigits:2})}
                    </strong>
                  </div>
                  <div className="text-right">
                    <span className="block text-[9px] font-bold uppercase tracking-wider">Needed</span>
                    <strong className={`text-sm ${isAchieved ? 'text-success' : 'text-slate-700 dark:text-slate-200'}`}>
                      {isAchieved ? '$0.00' : `$${remaining.toLocaleString('en-US', {minimumFractionDigits:2})}`}
                    </strong>
                  </div>
                </div>

                {/* Action button options */}
                <div className="flex items-center justify-between mt-6 pt-3 border-t border-slate-100 dark:border-slate-800/25">
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditModal(g)}
                      className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-700 dark:hover:text-slate-350 transition-colors"
                      title="Edit"
                    >
                      <FiEdit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(g.id)}
                      className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-danger/5 text-danger/80 hover:text-danger transition-colors"
                      title="Delete"
                    >
                      <FiTrash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {!isAchieved && (
                    <button
                      onClick={() => openContribModal(g)}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-[10px] flex items-center gap-1.5 transition-all duration-300"
                    >
                      <FiTrendingUp className="w-3.5 h-3.5" /> Contribute
                    </button>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Savings Goal Modal overlay */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={modalTitle}>
        <form onSubmit={handleFormSubmit} className="space-y-4 text-xs font-medium">
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Goal Name *</label>
            <input
              type="text"
              placeholder="e.g. Europe Vacation Fund, New Electric Car"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-250 bg-transparent text-slate-800 dark:text-white dark:border-slate-750 focus:outline-none focus:border-primary"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Target Amount ($) *</label>
              <input
                type="number"
                placeholder="0.00"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-250 bg-transparent text-slate-800 dark:text-white dark:border-slate-750 focus:outline-none focus:border-primary"
                required
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Initial Savings ($)</label>
              <input
                type="number"
                placeholder="0.00"
                value={currentAmount}
                onChange={(e) => setCurrentAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-250 bg-transparent text-slate-800 dark:text-white dark:border-slate-750 focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Target Achievement Date</label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-250 bg-transparent text-slate-800 dark:text-white dark:border-slate-750 focus:outline-none"
            />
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
              {saving ? "SAVING..." : "SAVE GOAL"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Contribute Modal overlay */}
      <Modal isOpen={showContribModal} onClose={() => setShowContribModal(false)} title={`Contribute to: ${selectedGoal?.name}`}>
        <form onSubmit={handleContribSubmit} className="space-y-4 text-xs font-medium">
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1.5">Contribution Amount ($) *</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                <FiDollarSign className="w-4 h-4" />
              </span>
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={contribAmount}
                onChange={(e) => setContribAmount(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-250 bg-transparent text-slate-800 dark:text-white dark:border-slate-750 focus:outline-none focus:border-success font-bold text-base"
                required
                autoFocus
              />
            </div>
            <span className="text-[9.5px] text-slate-400 block mt-2 leading-relaxed">
              This contribution increases your savings in this fund. It does not record an external transaction.
            </span>
          </div>

          <div className="flex gap-3 pt-3">
            <button
              type="button"
              onClick={() => setShowContribModal(false)}
              className="w-1/2 py-2.5 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl font-bold text-slate-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="w-1/2 py-2.5 rounded-xl bg-success hover:bg-success/95 text-white font-bold shadow-lg shadow-success/10 disabled:opacity-50"
            >
              {saving ? "SAVING..." : "CONFIRM DEPOSIT"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Goals;
