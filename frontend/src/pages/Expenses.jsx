import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Loader from '../components/Loader';
import Modal from '../components/Modal';
import toast, { Toaster } from 'react-hot-toast';
import { 
  FiSearch, FiFilter, FiPlus, FiTrash2, FiEdit2, 
  FiFile, FiEye, FiDownload, FiChevronLeft, FiChevronRight, FiAlertTriangle
} from 'react-icons/fi';

const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [modalTitle, setModalTitle] = useState('Add Expense');
  const [currentExpense, setCurrentExpense] = useState(null); // Null for Add, Expense object for Edit
  
  // Receipt Viewer Modal
  const [receiptUrl, setReceiptUrl] = useState(null);

  // Search, Filters & Pagination States
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total_pages: 1, current_page: 1 });

  // Form states
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split('T')[0]);
  const [partyName, setPartyName] = useState('');
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [paymentReason, setPaymentReason] = useState('');
  const [remarks, setRemarks] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [receiptFile, setReceiptFile] = useState(null);
  const [isRecurring, setIsRecurring] = useState(0);

  const fetchExpenses = async () => {
    try {
      const response = await api.get('/expenses/get_expenses.php', {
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
        setExpenses(response.data.data);
        setPagination(response.data.pagination);
      }
    } catch (e) {
      toast.error("Failed to load expenses.");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories/get_categories.php');
      if (response.data.status === 'success') {
        // Only expense categories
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
    fetchExpenses();
  }, [page, catFilter, startDate, endDate]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchExpenses();
  };

  const handleResetFilters = () => {
    setSearch('');
    setCatFilter('');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  const openAddModal = () => {
    setCurrentExpense(null);
    setModalTitle('Add Expense');
    setExpenseDate(new Date().toISOString().split('T')[0]);
    setPartyName('');
    setPaymentMode('Cash');
    setPaymentReason('');
    setRemarks('');
    setAmount('');
    setCategoryId('');
    setReceiptFile(null);
    setIsRecurring(0);
    setShowModal(true);
  };

  const openEditModal = (exp) => {
    setCurrentExpense(exp);
    setModalTitle('Edit Expense');
    setExpenseDate(exp.expense_date);
    setPartyName(exp.party_name);
    setPaymentMode(exp.payment_mode);
    setPaymentReason(exp.payment_reason);
    setRemarks(exp.remarks || '');
    setAmount(exp.amount);
    setCategoryId(exp.category_id || '');
    setReceiptFile(null);
    setIsRecurring(exp.is_recurring);
    setShowModal(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!expenseDate || !partyName || !paymentMode || !paymentReason || !amount || !categoryId) {
      toast.error("Please fill out all required fields.");
      return;
    }

    setSaving(true);
    try {
      // Use FormData to support file uploads
      const formData = new FormData();
      formData.append('expense_date', expenseDate);
      formData.append('party_name', partyName);
      formData.append('payment_mode', paymentMode);
      formData.append('payment_reason', paymentReason);
      formData.append('remarks', remarks);
      formData.append('amount', amount);
      formData.append('category_id', categoryId);
      formData.append('is_recurring', isRecurring);
      if (receiptFile) {
        formData.append('receipt', receiptFile);
      }

      let response;
      if (currentExpense) {
        formData.append('id', currentExpense.id);
        response = await api.post('/expenses/update_expense.php', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        response = await api.post('/expenses/add_expense.php', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      if (response.data.status === 'success') {
        toast.success(response.data.message);
        setShowModal(false);
        fetchExpenses();
      } else {
        toast.error(response.data.message || "Failed to save expense.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save transaction.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to permanently delete this expense?")) return;
    try {
      const response = await api.post('/expenses/delete_expense.php', { id });
      if (response.data.status === 'success') {
        toast.success("Expense deleted successfully.");
        fetchExpenses();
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
            Expense Register
          </h1>
          <p className="text-xs text-slate-400 font-semibold">
            Track outgoing payments, capture receipts, and manage spending limits.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary/95 text-white text-sm font-semibold flex items-center gap-2 shadow-lg shadow-primary/10 transition-all duration-300"
        >
          <FiPlus /> Add Expense
        </button>
      </div>

      {/* Dynamic Search Filters panel */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 space-y-4">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
              <FiSearch className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search party or reason..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:border-primary"
            />
          </div>
          
          <div>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-primary"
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
              placeholder="Start Date"
            />
          </div>

          <div className="flex gap-2">
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none"
              placeholder="End Date"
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

      {/* Main Expense Table */}
      {loading ? (
        <Loader />
      ) : (
        <div className="glass-panel rounded-2xl border border-slate-200/50 dark:border-slate-800/50 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-800/20 border-b border-slate-200/40 dark:border-slate-800/40 text-slate-400 font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Party</th>
                  <th className="px-6 py-4">Reason / Notes</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Mode</th>
                  <th className="px-6 py-4 text-right">Amount</th>
                  <th className="px-6 py-4 text-center">Receipt</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/30">
                {expenses.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center py-12 text-slate-400 font-medium">
                      No expense records matched the filter criteria.
                    </td>
                  </tr>
                ) : (
                  expenses.map((exp) => (
                    <tr key={exp.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-800/10 transition-colors">
                      <td className="px-6 py-4 text-slate-500 font-semibold">
                        {new Date(exp.expense_date).toLocaleDateString([], {year:'numeric', month:'short', day:'numeric'})}
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-200">
                        {exp.party_name}
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-semibold text-slate-700 dark:text-slate-300 block">{exp.payment_reason}</span>
                        {exp.remarks && <span className="text-[10px] text-slate-400 block mt-0.5">{exp.remarks}</span>}
                      </td>
                      <td className="px-6 py-4">
                        <span 
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-bold text-[10px] border"
                          style={{ 
                            color: exp.category_color, 
                            borderColor: exp.category_color + '20',
                            backgroundColor: exp.category_color + '10' 
                          }}
                        >
                          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: exp.category_color }} />
                          {exp.category_name}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-400 font-semibold">{exp.payment_mode}</td>
                      <td className="px-6 py-4 text-right font-extrabold text-danger text-sm">
                        -${parseFloat(exp.amount).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-center">
                        {exp.receipt_path ? (
                          <button
                            onClick={() => setReceiptUrl(`http://localhost/projects/expance%20management/backend/${exp.receipt_path}`)}
                            className="p-1.5 rounded-lg text-primary hover:bg-primary/10 transition-colors inline-flex items-center gap-1 font-semibold text-[10px]"
                            title="View Receipt"
                          >
                            <FiEye className="w-3.5 h-3.5" /> View
                          </button>
                        ) : (
                          <span className="text-[10px] text-slate-300 dark:text-slate-700 font-medium">None</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => openEditModal(exp)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            title="Edit"
                          >
                            <FiEdit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(exp.id)}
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

          {/* Pagination Controls */}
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

      {/* Overlay modal for Add/Edit Expense */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={modalTitle}>
        <form onSubmit={handleFormSubmit} className="space-y-4 text-xs font-medium">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Date *</label>
              <input
                type="date"
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-250 bg-transparent text-slate-800 dark:text-white dark:border-slate-750 focus:outline-none focus:border-primary"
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
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-250 bg-transparent text-slate-800 dark:text-white dark:border-slate-750 focus:outline-none focus:border-primary"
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
            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Party Name *</label>
            <input
              type="text"
              placeholder="e.g. Walmart, landlord, etc."
              value={partyName}
              onChange={(e) => setPartyName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-250 bg-transparent text-slate-800 dark:text-white dark:border-slate-750 focus:outline-none focus:border-primary"
              required
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Payment Reason *</label>
            <input
              type="text"
              placeholder="e.g. Monthly rent, groceries supply, dinner"
              value={paymentReason}
              onChange={(e) => setPaymentReason(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-250 bg-transparent text-slate-800 dark:text-white dark:border-slate-750 focus:outline-none focus:border-primary"
              required
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Remarks / Note</label>
            <textarea
              placeholder="Any additional notes..."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-250 bg-transparent text-slate-800 dark:text-white dark:border-slate-750 focus:outline-none focus:border-primary h-16 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Upload Receipt</label>
              <input
                type="file"
                onChange={(e) => setReceiptFile(e.target.files[0])}
                className="w-full text-slate-400 text-[10px] file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-[10px] file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer"
                accept=".jpg,.jpeg,.png,.pdf"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Recurring Transaction?</label>
              <select
                value={isRecurring}
                onChange={(e) => setIsRecurring(parseInt(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-250 bg-transparent text-slate-800 dark:text-white dark:border-slate-750 focus:outline-none"
              >
                <option value="0" className="bg-slate-900">One-time expense</option>
                <option value="1" className="bg-slate-900">Recurring</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-3">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="w-1/2 py-2.5 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl font-bold text-slate-500 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="w-1/2 py-2.5 rounded-xl bg-primary hover:bg-primary/95 text-white font-bold shadow-lg shadow-primary/10 disabled:opacity-50"
            >
              {saving ? "SAVING..." : "SAVE TRANSACTION"}
            </button>
          </div>
        </form>
      </Modal>

      {/* overlay Modal for Receipt Viewing */}
      {receiptUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setReceiptUrl(null)} />
          <div className="relative max-w-3xl w-full bg-white dark:bg-slate-900 p-4 rounded-2xl z-10 border border-slate-200 dark:border-slate-800 max-h-[85vh] overflow-auto flex flex-col items-center">
            <div className="w-full flex justify-between mb-2">
              <span className="font-bold text-sm text-slate-800 dark:text-white">Receipt Viewer</span>
              <button onClick={() => setReceiptUrl(null)} className="text-danger font-bold text-xs hover:underline">Close</button>
            </div>
            
            {receiptUrl.endsWith('.pdf') ? (
              <iframe src={receiptUrl} className="w-full h-[60vh] rounded-xl border border-slate-200 dark:border-slate-800" title="PDF Receipt"></iframe>
            ) : (
              <img src={receiptUrl} alt="Receipt Document" className="max-w-full max-h-[60vh] object-contain rounded-xl border border-slate-200 dark:border-slate-800" />
            )}
            
            <a 
              href={receiptUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="mt-4 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-350 flex items-center gap-2 font-semibold text-xs transition-colors"
            >
              <FiDownload /> Open in New Tab
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

export default Expenses;
