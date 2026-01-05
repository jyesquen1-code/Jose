
import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { ArrowUpRight, ArrowDownLeft, Wallet, Users, Bell, AlertCircle, Sparkles, AlertTriangle } from 'lucide-react';
import { FinancialStats, Transaction, Client, TransactionType } from '../types';

interface DashboardProps {
  stats: FinancialStats;
  transactions: Transaction[];
  clients: Client[];
}

const Dashboard: React.FC<DashboardProps> = ({ stats, transactions, clients }) => {
  const chartData = [
    { name: 'Ingresos', value: stats.totalIncome, color: '#10b981' },
    { name: 'Egresos', value: stats.totalExpenses, color: '#ef4444' },
  ];

  const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#fb923c'];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-green-100 text-green-600 rounded-lg">
              <ArrowUpRight size={24} />
            </div>
          </div>
          <p className="text-slate-500 text-sm font-medium">Ingresos</p>
          <p className="text-2xl font-bold text-slate-900">S/ {stats.totalIncome.toLocaleString()}</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-red-100 text-red-600 rounded-lg">
              <ArrowDownLeft size={24} />
            </div>
          </div>
          <p className="text-slate-500 text-sm font-medium">Egresos</p>
          <p className="text-2xl font-bold text-slate-900">S/ {stats.totalExpenses.toLocaleString()}</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
              <Wallet size={24} />
            </div>
          </div>
          <p className="text-slate-500 text-sm font-medium">Balance</p>
          <p className={`text-2xl font-bold ${stats.balance >= 0 ? 'text-slate-900' : 'text-red-600'}`}>
            S/ {stats.balance.toLocaleString()}
          </p>
        </div>

        <div className="bg-rose-50 p-6 rounded-2xl shadow-sm border border-rose-200">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-rose-100 text-rose-600 rounded-lg">
              <AlertTriangle size={24} />
            </div>
          </div>
          <p className="text-rose-600 text-sm font-bold uppercase tracking-tighter">Deuda Total x Cobrar</p>
          <p className="text-2xl font-black text-rose-700">S/ {stats.totalDebt?.toLocaleString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">Ingresos vs Egresos</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '12px', border: 'none' }} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
