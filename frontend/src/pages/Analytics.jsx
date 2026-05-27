import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Loader from '../components/Loader';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, Legend
} from 'recharts';
import { FiTrendingUp, FiTrendingDown, FiPieChart, FiDollarSign, FiPlusCircle } from 'react-icons/fi';
import toast, { Toaster } from 'react-hot-toast';

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    try {
      const response = await api.get('/analytics/get_analytics.php');
      if (response.data.status === 'success') {
        setData(response.data.data);
      }
    } catch (e) {
      toast.error("Failed to fetch analytics statistics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) return <Loader fullScreen />;

  const trendData = data?.months_trend || [];
  const categoryExpenses = data?.category_expenses || [];
  const categoryIncome = data?.category_income || [];
  const summary = data?.summary || { total_income: 0, total_expenses: 0, balance: 0 };
  
  // High-level metrics
  const totalSpend = categoryExpenses.reduce((a, b) => a + parseFloat(b.value), 0);
  const totalEarn = categoryIncome.reduce((a, b) => a + parseFloat(b.value), 0);
  const savingsRate = totalEarn > 0 ? ((totalEarn - totalSpend) / totalEarn) * 100 : 0;

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />
      
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white font-sans">
          Advanced Financial Analytics
        </h1>
        <p className="text-xs text-slate-400 font-semibold">
          Check deep category distributions, multi-month timelines, and core budget analysis.
        </p>
      </div>

      {/* Analytics KPI rows */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/50">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Net Inflows</span>
          <h3 className="text-2xl font-extrabold text-success mt-1">
            ${totalEarn.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </h3>
          <p className="text-[10px] text-slate-400 font-bold block mt-1">Aggregated recorded income</p>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/50">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Net Outflows</span>
          <h3 className="text-2xl font-extrabold text-danger mt-1">
            ${totalSpend.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </h3>
          <p className="text-[10px] text-slate-400 font-bold block mt-1">Aggregated recorded expenses</p>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/50">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Net Savings Rate</span>
          <h3 className={`text-2xl font-extrabold mt-1 ${savingsRate >= 0 ? 'text-primary' : 'text-danger'}`}>
            {savingsRate.toFixed(1)}%
          </h3>
          <p className="text-[10px] text-slate-400 font-bold block mt-1">Percentage of income retained</p>
        </div>
      </div>

      {/* Dynamic spending comparisons area */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/50">
        <div className="mb-6">
          <h3 className="text-base font-bold text-slate-800 dark:text-white">Comparative Timeline Analysis</h3>
          <p className="text-xs text-slate-400 font-medium">Income streams versus spending cycles</p>
        </div>

        <div className="h-80 w-full text-xs">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorInc" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e115" vertical={false} />
              <XAxis dataKey="month" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(15, 23, 42, 0.95)', 
                  borderColor: 'rgba(255,255,255,0.08)',
                  borderRadius: '12px',
                  color: '#fff'
                }} 
              />
              <Legend />
              <Area type="monotone" name="Income Streams" dataKey="income" stroke="#22c55e" strokeWidth={2.5} fillOpacity={1} fill="url(#colorInc)" />
              <Area type="monotone" name="Expenses Flow" dataKey="expense" stroke="#ef4444" strokeWidth={2.5} fillOpacity={1} fill="url(#colorExp)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Categories visual split bars */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Expense categories */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/50">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-white">Expense Distribution</h3>
              <p className="text-xs text-slate-400 font-medium">Split of outgoing costs</p>
            </div>
            <FiPieChart className="w-5 h-5 text-slate-400" />
          </div>

          <div className="h-64 w-full text-xs">
            {categoryExpenses.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-400 font-medium">No expenses recorded yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryExpenses} layout="vertical" margin={{ left: -10, right: 10, top: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e110" horizontal={false} />
                  <XAxis type="number" stroke="#94a3b8" />
                  <YAxis dataKey="name" type="category" stroke="#94a3b8" />
                  <Tooltip 
                    formatter={(value) => `$${value}`}
                    contentStyle={{ 
                      backgroundColor: 'rgba(15, 23, 42, 0.95)', 
                      borderColor: 'rgba(255,255,255,0.08)',
                      borderRadius: '12px',
                      color: '#fff'
                    }}
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {categoryExpenses.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color || '#ef4444'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Income categories */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/50">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-white">Income Sources</h3>
              <p className="text-xs text-slate-400 font-medium">Split of incoming earnings</p>
            </div>
            <FiTrendingUp className="w-5 h-5 text-slate-400" />
          </div>

          <div className="h-64 w-full text-xs">
            {categoryIncome.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-400 font-medium">No income recorded yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryIncome} layout="vertical" margin={{ left: -10, right: 10, top: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e110" horizontal={false} />
                  <XAxis type="number" stroke="#94a3b8" />
                  <YAxis dataKey="name" type="category" stroke="#94a3b8" />
                  <Tooltip 
                    formatter={(value) => `$${value}`}
                    contentStyle={{ 
                      backgroundColor: 'rgba(15, 23, 42, 0.95)', 
                      borderColor: 'rgba(255,255,255,0.08)',
                      borderRadius: '12px',
                      color: '#fff'
                    }}
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {categoryIncome.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color || '#22c55e'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Analytics;
