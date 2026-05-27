import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Loader from '../components/Loader';
import toast, { Toaster } from 'react-hot-toast';
import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import { FiDownload, FiSearch, FiFileText, FiFilter } from 'react-icons/fi';

const Reports = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Dates
  const [startDate, setStartDate] = useState(() => {
    // Default to first day of current month
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split('T')[0];
  });
  
  const [endDate, setEndDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  const fetchReports = async () => {
    setLoading(true);
    try {
      // Fetch both income and expenses for reports
      const incRes = await api.get('/income/get_income.php', {
        params: { limit: 100, start_date: startDate, end_date: endDate }
      });
      const expRes = await api.get('/expenses/get_expenses.php', {
        params: { limit: 100, start_date: startDate, end_date: endDate }
      });
      
      const incomes = (incRes.data.data || []).map(i => ({ ...i, type: 'income', date: i.income_date }));
      const expenses = (expRes.data.data || []).map(e => ({ ...e, type: 'expense', date: e.expense_date }));
      
      // Combine and sort by date descending
      const combined = [...incomes, ...expenses].sort((a, b) => new Date(b.date) - new Date(a.date));
      setTransactions(combined);
    } catch (e) {
      toast.error("Failed to compile financial reports.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [startDate, endDate]);

  const exportExcel = () => {
    if (transactions.length === 0) {
      toast.error("No transaction records available to export.");
      return;
    }
    
    const data = transactions.map(t => ({
      Date: t.date,
      Type: t.type.toUpperCase(),
      Party: t.party_name,
      Category: t.category_name || 'Others',
      'Payment Mode': t.payment_mode,
      Reason: t.payment_reason,
      Remarks: t.remarks || '',
      'Amount ($)': t.type === 'income' ? parseFloat(t.amount) : -parseFloat(t.amount)
    }));
    
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Ledger");
    XLSX.writeFile(workbook, `Apex_Financial_Ledger_${startDate}_to_${endDate}.xlsx`);
    toast.success("Excel report exported successfully!");
  };

  const exportPDF = () => {
    if (transactions.length === 0) {
      toast.error("No transaction records available to export.");
      return;
    }

    const doc = new jsPDF();
    
    // Header Branding
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(37, 99, 235); // Blue primary
    doc.text("APEX FINANCE SYSTEM", 14, 20);
    
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139); // Slate-500
    doc.text(`Financial Ledger Statement: ${startDate} to ${endDate}`, 14, 26);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 31);
    
    // Summary KPI calculation
    const totalInc = transactions.filter(t => t.type === 'income').reduce((a,b)=> a + parseFloat(b.amount), 0);
    const totalExp = transactions.filter(t => t.type === 'expense').reduce((a,b)=> a + parseFloat(b.amount), 0);
    const netSavings = totalInc - totalExp;

    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42); // slate-900
    doc.text(`Total Income: $${totalInc.toFixed(2)}`, 14, 42);
    doc.text(`Total Expenses: $${totalExp.toFixed(2)}`, 80, 42);
    doc.text(`Net Savings: $${netSavings.toFixed(2)}`, 140, 42);
    
    // Line separation
    doc.setDrawColor(226, 232, 240);
    doc.line(14, 46, 196, 46);
    
    // Table Headers
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(9);
    doc.text("Date", 14, 53);
    doc.text("Type", 40, 53);
    doc.text("Party / Source", 65, 53);
    doc.text("Category", 115, 53);
    doc.text("Payment Mode", 145, 53);
    doc.text("Amount", 175, 53);
    
    doc.line(14, 56, 196, 56);
    
    doc.setFont("Helvetica", "normal");
    let y = 62;
    
    // Rows
    transactions.forEach((t) => {
      if (y > 280) {
        doc.addPage();
        y = 20; // reset y coordinate on new page
      }
      
      const dateStr = new Date(t.date).toLocaleDateString([], {month:'short', day:'numeric', year:'2-digit'});
      doc.text(dateStr, 14, y);
      
      doc.setFont("Helvetica", "bold");
      if (t.type === 'income') {
        doc.setTextColor(34, 197, 94); // Green
        doc.text("INCOME", 40, y);
      } else {
        doc.setTextColor(239, 68, 68); // Red
        doc.text("EXPENSE", 40, y);
      }
      
      doc.setTextColor(15, 23, 42);
      doc.setFont("Helvetica", "normal");
      doc.text(t.party_name.substring(0, 22), 65, y);
      doc.text((t.category_name || 'Others').substring(0, 15), 115, y);
      doc.text(t.payment_mode.substring(0, 15), 145, y);
      
      doc.setFont("Helvetica", "bold");
      const amtStr = `${t.type === 'income' ? '+' : '-'}$${parseFloat(t.amount).toFixed(2)}`;
      doc.text(amtStr, 175, y);
      doc.setFont("Helvetica", "normal");
      
      y += 8;
    });
    
    doc.save(`Apex_Financial_Report_${startDate}_to_${endDate}.pdf`);
    toast.success("PDF statement exported successfully!");
  };

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />
      
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white font-sans">
            Statements & Reports
          </h1>
          <p className="text-xs text-slate-400 font-semibold">
            Define duration periods, review overall balance calculations, and generate PDF or spreadsheet exports.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={exportExcel}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-2 transition-all duration-300"
          >
            <FiDownload /> Export Excel
          </button>
          <button
            onClick={exportPDF}
            className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary/95 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-primary/10 transition-all duration-300"
          >
            <FiFileText /> Export PDF Report
          </button>
        </div>
      </div>

      {/* Date selections */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 flex flex-wrap gap-4 items-center">
        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 uppercase">
          <FiFilter className="text-primary" /> Filter duration:
        </span>
        
        <div className="flex items-center gap-2 text-xs">
          <label className="text-slate-400 font-bold uppercase">From:</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-3.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 text-xs">
          <label className="text-slate-400 font-bold uppercase">To:</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-3.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none"
          />
        </div>
      </div>

      {/* Main results list table */}
      {loading ? (
        <Loader />
      ) : (
        <div className="glass-panel rounded-2xl border border-slate-200/50 dark:border-slate-800/50 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-800/20 border-b border-slate-200/40 dark:border-slate-800/40 text-slate-400 font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Transaction Type</th>
                  <th className="px-6 py-4">Party / Source</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Payment Mode</th>
                  <th className="px-6 py-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/30">
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-12 text-slate-400 font-medium">
                      No transactions registered within this selected duration.
                    </td>
                  </tr>
                ) : (
                  transactions.map((t, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/40 dark:hover:bg-slate-800/10 transition-colors">
                      <td className="px-6 py-4 text-slate-500 font-semibold">
                        {new Date(t.date).toLocaleDateString([], {year:'numeric', month:'short', day:'numeric'})}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full font-bold text-[9px] uppercase tracking-wider ${
                          t.type === 'income' 
                            ? 'bg-success/20 text-success' 
                            : 'bg-danger/20 text-danger'
                        }`}>
                          {t.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-200">
                        {t.party_name}
                      </td>
                      <td className="px-6 py-4">
                        <span 
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-bold text-[10px] border"
                          style={{ 
                            color: t.category_color, 
                            borderColor: t.category_color + '20',
                            backgroundColor: t.category_color + '10' 
                          }}
                        >
                          {t.category_name || 'Others'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-400 font-semibold">{t.payment_mode}</td>
                      <td className={`px-6 py-4 text-right font-extrabold text-sm ${
                        t.type === 'income' ? 'text-success' : 'text-danger'
                      }`}>
                        {t.type === 'income' ? '+' : '-'}${parseFloat(t.amount).toFixed(2)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
