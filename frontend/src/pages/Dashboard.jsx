import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Loader from '../components/Loader';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { 
  FiTrendingUp, FiTrendingDown, FiDollarSign, FiActivity,
  FiArrowRight, FiInfo, FiPlusCircle, FiCheckCircle
} from 'react-icons/fi';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/analytics/get_analytics.php');
      if (response.data.status === 'success') {
        setData(response.data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) return <Loader fullScreen />;

  const summary = data?.summary || {
    total_income: 0, total_expenses: 0, balance: 0,
    monthly_income: 0, monthly_expenses: 0, monthly_savings: 0
  };

  const trendData = data?.months_trend || [];
  const categoryExpenses = data?.category_expenses || [];
  const recentTransactions = data?.recent_transactions || [];
  const insights = data?.insights || [];

  return (
    <div className="space-y-8">
      {/* Top Banner Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-white font-sans">
            Financial Dashboard
          </h1>
          <p className="text-sm text-slate-400 font-medium">
            Real-time analytics, budgeting metrics, and spending visualizations.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/income"
            className="px-4 py-2.5 rounded-xl bg-success hover:bg-success/90 text-white text-sm font-semibold flex items-center gap-2 shadow-lg shadow-success/15 active:scale-95 transition-all"
          >
            <FiPlusCircle /> Record Income
          </Link>
          <Link
            to="/expenses"
            className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white text-sm font-semibold flex items-center gap-2 shadow-lg shadow-primary/15 active:scale-95 transition-all"
          >
            <FiPlusCircle /> Record Expense
          </Link>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Card 1: Balance */}
        <div className="glass-panel p-6 rounded-2xl border flex items-center justify-between group glass-panel-hover">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase block">Total Net Worth</span>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
              ${summary.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <span className="text-[10px] text-slate-400 font-bold block">Current aggregate balance</span>
          </div>
          <div className="w-12 h-12 rounded-xl grad-primary flex items-center justify-center text-white shadow-md shadow-primary/10">
            <FiDollarSign className="w-6 h-6 group-hover:rotate-12 transition-transform" />
          </div>
        </div>

        {/* Card 2: Income */}
        <div className="glass-panel p-6 rounded-2xl border flex items-center justify-between group glass-panel-hover">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase block">Monthly Income</span>
            <h3 className="text-2xl font-bold text-success">
              ${summary.monthly_income.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <span className="text-[10px] text-slate-400 font-bold block">Received this month</span>
          </div>
          <div className="w-12 h-12 rounded-xl grad-success flex items-center justify-center text-white shadow-md shadow-success/10">
            <FiTrendingUp className="w-6 h-6 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>

        {/* Card 3: Expenses */}
        <div className="glass-panel p-6 rounded-2xl border flex items-center justify-between group glass-panel-hover">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase block">Monthly Spending</span>
            <h3 className="text-2xl font-bold text-danger">
              ${summary.monthly_expenses.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <span className="text-[10px] text-slate-400 font-bold block">Expended this month</span>
          </div>
          <div className="w-12 h-12 rounded-xl grad-danger flex items-center justify-center text-white shadow-md shadow-danger/10">
            <FiTrendingDown className="w-6 h-6 group-hover:translate-y-0.5 transition-transform" />
          </div>
        </div>

        {/* Card 4: Savings */}
        <div className="glass-panel p-6 rounded-2xl border flex items-center justify-between group glass-panel-hover">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase block">Monthly Savings</span>
            <h3 className={`text-2xl font-bold ${summary.monthly_savings >= 0 ? 'text-slate-800 dark:text-white' : 'text-danger'}`}>
              ${summary.monthly_savings.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <span className="text-[10px] text-slate-400 font-bold block">Retained income</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500 flex items-center justify-center text-white shadow-md shadow-amber-500/10">
            <FiActivity className="w-6 h-6 group-hover:scale-110 transition-transform" />
          </div>
        </div>

      </div>

      {/* Analytics Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Trend Area Chart (Col span 2) */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-white">6-Month Trend</h3>
              <p className="text-xs text-slate-400 font-medium">Income vs. expenses analysis</p>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-success rounded-full"></span> Income</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-primary rounded-full"></span> Expense</span>
            </div>
          </div>
          
          <div className="h-72 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e120" />
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                    borderColor: 'rgba(255,255,255,0.08)',
                    borderRadius: '12px',
                    color: '#fff'
                  }} 
                />
                <Area type="monotone" dataKey="income" stroke="#22c55e" strokeWidth={2} fillOpacity={1} fill="url(#colorIncome)" />
                <Area type="monotone" dataKey="expense" stroke="#2563eb" strokeWidth={2} fillOpacity={1} fill="url(#colorExpense)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expense Categories Distribution Pie Chart */}
        <div className="glass-panel p-6 rounded-2xl border flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-white">Expense Distribution</h3>
            <p className="text-xs text-slate-400 font-medium mb-6">Spending percentage by categories</p>
          </div>
          
          <div className="h-52 w-full flex items-center justify-center text-xs relative">
            {categoryExpenses.length === 0 ? (
              <span className="text-xs text-slate-400 font-medium">Record expenses to display.</span>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryExpenses}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {categoryExpenses.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color || '#3b82f6'} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value) => `$${value}`} 
                    contentStyle={{ 
                      backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                      borderColor: 'rgba(255,255,255,0.08)',
                      borderRadius: '12px',
                      color: '#fff'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
            {categoryExpenses.length > 0 && (
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-[10px] uppercase font-bold text-slate-400">Total</span>
                <span className="text-sm font-bold text-slate-800 dark:text-white">
                  ${categoryExpenses.reduce((a, b) => a + parseFloat(b.value), 0).toLocaleString([], {maximumFractionDigits:0})}
                </span>
              </div>
            )}
          </div>

          <div className="mt-4 max-h-24 overflow-y-auto space-y-1.5 text-xs pr-1">
            {categoryExpenses.slice(0, 4).map((entry, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-medium text-slate-500 dark:text-slate-400">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                  {entry.name}
                </span>
                <span className="font-bold text-slate-700 dark:text-slate-200">
                  ${parseFloat(entry.value).toLocaleString([], {minimumFractionDigits:2, maximumFractionDigits:2})}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Row 3: Unified Transactions & Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Unified Transaction Table Feed (Col span 2) */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-800 dark:text-white">Recent Transactions</h3>
                <p className="text-xs text-slate-400 font-medium">unified ledger of income and expenses</p>
              </div>
              <Link
                to="/reports"
                className="text-xs font-semibold text-primary dark:text-primary-light hover:underline flex items-center gap-1 group"
              >
                Full Reports <FiArrowRight className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200/50 dark:border-slate-800/50 text-slate-400 font-bold uppercase tracking-wider">
                    <th className="pb-3">Date</th>
                    <th className="pb-3">Party / Reason</th>
                    <th className="pb-3">Category</th>
                    <th className="pb-3">Mode</th>
                    <th className="pb-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                  {recentTransactions.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center py-8 text-slate-400 font-medium">
                        No transactions registered yet.
                      </td>
                    </tr>
                  ) : (
                    recentTransactions.slice(0, 5).map((t, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                        <td className="py-3 text-slate-500 font-medium">
                          {new Date(t.transaction_date).toLocaleDateString([], {month:'short', day:'numeric'})}
                        </td>
                        <td className="py-3">
                          <h4 className="font-bold text-slate-800 dark:text-slate-200">{t.party_name}</h4>
                          <span className="text-[10px] text-slate-400 block truncate max-w-[150px]">{t.payment_reason}</span>
                        </td>
                        <td className="py-3">
                          <span 
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-bold text-[10px] border"
                            style={{ 
                              color: t.category_color, 
                              borderColor: t.category_color + '20',
                              backgroundColor: t.category_color + '10' 
                            }}
                          >
                            {t.category_name}
                          </span>
                        </td>
                        <td className="py-3 text-slate-400 font-semibold">{t.payment_mode}</td>
                        <td className={`py-3 text-right font-extrabold ${t.transaction_type === 'income' ? 'text-success' : 'text-danger'}`}>
                          {t.transaction_type === 'income' ? '+' : '-'}${parseFloat(t.amount).toFixed(2)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Spending Insights Panel */}
        <div className="glass-panel p-6 rounded-2xl border flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-white">Smart Insights</h3>
            <p className="text-xs text-slate-400 font-medium mb-4">AI financial recommendations</p>
            
            <div className="space-y-4">
              {insights.map((ins, idx) => (
                <div 
                  key={idx} 
                  className={`p-3.5 rounded-2xl border flex gap-3 ${
                    ins.type === 'warning' 
                      ? 'bg-danger/5 border-danger/10 text-danger' 
                      : ins.type === 'success' 
                        ? 'bg-success/5 border-success/10 text-success' 
                        : 'bg-primary/5 border-primary/10 text-primary dark:text-primary-light'
                  }`}
                >
                  <div className="mt-0.5">
                    {ins.type === 'success' ? <FiCheckCircle className="w-5 h-5" /> : <FiInfo className="w-5 h-5" />}
                  </div>
                  <div>
                    <span className="text-xs font-semibold leading-relaxed block">
                      {ins.message}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 dark:border-slate-800/80 pt-4 bg-gradient-to-r from-primary/5 to-accent/5 rounded-2xl p-4 border border-primary/10">
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Tip of the day:</h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Setting budgets helps reduce impulsive expenses by 20% on average. Go set limits on entertainment!
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
