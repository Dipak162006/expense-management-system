import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Loader from '../components/Loader';
import Modal from '../components/Modal';
import toast, { Toaster } from 'react-hot-toast';
import { 
  FiSearch, FiFilter, FiPlus, FiTrash2, FiEdit2, 
  FiChevronLeft, FiChevronRight
} from 'react-icons/fi';

const Income = () => {
  const [incomes, setIncomes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [modalTitle, setModalTitle] = useState('Add Income');
  const [currentIncome, setCurrentIncome] = useState(null); 
  
  // Search, Filters & Pagination States
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total_pages: 1, current_page: 1 });

  // Form states
  const [incomeDate, setIncomeDate] = useState(new Date().toISOString().split('T')[0]);
  const [partyName, setPartyName] = useState('');
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [paymentReason, setPaymentReason] = useState('');
  const [remarks, setRemarks] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [isRecurring, setIsRecurring] = useState(0);

  const fetchIncomes = async () => {
    try {
      const response = await api.get('/income/get_income.php', {
        params: {
          page,
          search,
          category_id: catFilter,
          start_date: startDate,
          end_date: endDate,
          limit: 10
        }
      });
      if (response.data.status === 'success') {
        setIncomes(response.data.data);
        setPagination(response.data.pagination);
      }
    } catch (e) {
      toast.error("Failed to load income records.");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories/get_categories.php');
      if (response.data.status === 'success') {
        // Only income categories
        setCategories(response.data.data.filter(c => c.type === 'income'));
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
    fetchIncomes();
  }, [page, catFilter, startDate, endDate]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchIncomes();
  };

  const handleResetFilters = () => {
    setSearch('');
    setCatFilter('');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  const openAddModal = () => {
    setCurrentIncome(null);
    setModalTitle('Add Income');
    setIncomeDate(new Date().toISOString().split('T')[0]);
    setPartyName('');
    setPaymentMode('Cash');
    setPaymentReason('');
    setRemarks('');
    setAmount('');
    setCategoryId('');
    setIsRecurring(0);
    setShowModal(true);
  };

  const openEditModal = (inc) => {
    setCurrentIncome(inc);
    setModalTitle('Edit Income');
    setIncomeDate(inc.income_date);
    setPartyName(inc.party_name);
    setPaymentMode(inc.payment_mode);
    setPaymentReason(inc.payment_reason);
    setRemarks(inc.remarks || '');
    setAmount(inc.amount);
    setCategoryId(inc.category_id || '');
    setIsRecurring(inc.is_recurring);
    setShowModal(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!incomeDate || !partyName || !paymentMode || !paymentReason || !amount || !categoryId) {
      toast.error("Please fill out all required fields.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        income_date: incomeDate,
        party_name: partyName,
        payment_mode: paymentMode,
        payment_reason: paymentReason,
        remarks,
        amount,
        category_id: categoryId,
        is_recurring: isRecurring
      };

      let response;
      if (currentIncome) {
        payload.id = currentIncome.id;
        response = await api.post('/income/update_income.php', payload);
      } else {
        response = await api.post('/income/add_income.php', payload);
      }

      if (response.data.status === 'success') {
        toast.success(response.data.message);
        setShowModal(false);
        fetchIncomes();
      } else {
        toast.error(response.data.message || "Failed to save income.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save transaction.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to permanently delete this income record?")) return;
    try {
      const response = await api.post('/income/delete_income.php', { id });
      if (response.data.status === 'success') {
        toast.success("Income record deleted successfully.");
        fetchIncomes();
      }
    } catch (e) {
      toast.error("Failed to delete transaction.");
    }
  };

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />
      
      {/* Top row controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white font-sans">
            Income Ledger
          </h1>
          <p className="text-xs text-slate-400 font-semibold">
            Monitor incoming cash flows, salary trackings, and business revenue.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="px-4 py-2.5 rounded-xl bg-success hover:bg-success/95 text-white text-sm font-semibold flex items-center gap-2 shadow-lg shadow-success/15 transition-all duration-300 animate-pulse"
        >
          <FiPlus /> Add Income
        </button>
      </div>

      {/* Filters panel */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 space-y-4">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
              <FiSearch className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search source or reason..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:border-success"
            />
          </div>
          
          <div>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-success"
            >
              <option value="">All Categories</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none"
            />
          </div>

          <div className="flex gap-2">
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 text-xs font-semibold"
            >
              Reset
            </button>
          </div>
        </form>
      </div>

      {/* Main Income Table */}
      {loading ? (
        <Loader />
      ) : (
        <div className="glass-panel rounded-2xl border border-slate-200/50 dark:border-slate-800/50 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-800/20 border-b border-slate-200/40 dark:border-slate-800/40 text-slate-400 font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Source / Party</th>
                  <th className="px-6 py-4">Reason / Notes</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Mode</th>
                  <th className="px-6 py-4 text-right">Amount</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/30">
                {incomes.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-12 text-slate-400 font-medium">
                      No income records registered yet.
                    </td>
                  </tr>
                ) : (
                  incomes.map((inc) => (
                    <tr key={inc.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-800/10 transition-colors">
                      <td className="px-6 py-4 text-slate-500 font-semibold">
                        {new Date(inc.income_date).toLocaleDateString([], {year:'numeric', month:'short', day:'numeric'})}
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-200">
                        {inc.party_name}
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-semibold text-slate-700 dark:text-slate-300 block">{inc.payment_reason}</span>
                        {inc.remarks && <span className="text-[10px] text-slate-400 block mt-0.5">{inc.remarks}</span>}
                      </td>
                      <td className="px-6 py-4">
                        <span 
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-bold text-[10px] border"
                          style={{ 
                            color: inc.category_color, 
                            borderColor: inc.category_color + '20',
                            backgroundColor: inc.category_color + '10' 
                          }}
                        >
                          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: inc.category_color }} />
                          {inc.category_name}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-400 font-semibold">{inc.payment_mode}</td>
                      <td className="px-6 py-4 text-right font-extrabold text-success text-sm">
                        +${parseFloat(inc.amount).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => openEditModal(inc)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            title="Edit"
                          >
                            <FiEdit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(inc.id)}
                            className="p-1.5 rounded-lg text-danger/80 hover:text-danger hover:bg-danger/5 transition-colors"
                            title="Delete"
                          >
                            <FiTrash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.total_pages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/20 dark:bg-slate-900/10">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Page {pagination.current_page} of {pagination.total_pages}
              </span>
              <div className="flex gap-2">
                <button
                  disabled={page === 1}
                  onClick={() => setPage(prev => Math.max(1, prev - 1))}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                >
                  <FiChevronLeft className="w-4 h-4" />
                </button>
                <button
                  disabled={page === pagination.total_pages}
                  onClick={() => setPage(prev => Math.min(pagination.total_pages, prev + 1))}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                >
                  <FiChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal dialog for Income */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={modalTitle}>
        <form onSubmit={handleFormSubmit} className="space-y-4 text-xs font-medium">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Date *</label>
              <input
                type="date"
                value={incomeDate}
                onChange={(e) => setIncomeDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-250 bg-transparent text-slate-800 dark:text-white dark:border-slate-750 focus:outline-none focus:border-success"
                required
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Amount ($) *</label>
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-250 bg-transparent text-slate-800 dark:text-white dark:border-slate-750 focus:outline-none focus:border-success"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Category *</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-250 bg-transparent text-slate-800 dark:text-white dark:border-slate-750 focus:outline-none focus:border-success"
                required
              >
                <option value="" className="bg-slate-900">Select Category</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id} className="bg-slate-900">{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Payment Mode *</label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-250 bg-transparent text-slate-800 dark:text-white dark:border-slate-750 focus:outline-none"
                required
              >
                <option value="Cash" className="bg-slate-900">Cash</option>
                <option value="Card" className="bg-slate-900">Card</option>
                <option value="Bank Transfer" className="bg-slate-900">Bank Transfer</option>
                <option value="UPI" className="bg-slate-900">UPI</option>
                <option value="Other" className="bg-slate-900">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Party / Source *</label>
            <input
              type="text"
              placeholder="e.g. Acme Corp, Client X, Uncle Dave"
              value={partyName}
              onChange={(e) => setPartyName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-250 bg-transparent text-slate-800 dark:text-white dark:border-slate-750 focus:outline-none focus:border-success"
              required
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Payment Reason *</label>
            <input
              type="text"
              placeholder="e.g. Monthly salary retainer, consulting work"
              value={paymentReason}
              onChange={(e) => setPaymentReason(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-250 bg-transparent text-slate-800 dark:text-white dark:border-slate-750 focus:outline-none focus:border-success"
              required
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Remarks / Note</label>
            <textarea
              placeholder="Any additional notes..."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-250 bg-transparent text-slate-800 dark:text-white dark:border-slate-750 focus:outline-none focus:border-success h-20 resize-none"
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Recurring Transaction?</label>
            <select
              value={isRecurring}
              onChange={(e) => setIsRecurring(parseInt(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-250 bg-transparent text-slate-800 dark:text-white dark:border-slate-750 focus:outline-none"
            >
              <option value="0" className="bg-slate-900">One-time income</option>
              <option value="1" className="bg-slate-900">Recurring</option>
            </select>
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
              className="w-1/2 py-2.5 rounded-xl bg-success hover:bg-success/95 text-white font-bold shadow-lg shadow-success/10 disabled:opacity-50"
            >
              {saving ? "SAVING..." : "SAVE TRANSACTION"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Income;
