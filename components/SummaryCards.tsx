'use client';

import { SummaryStats } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { TrendingUp, TrendingDown, Wallet, Calendar, BarChart2, ArrowUpCircle } from 'lucide-react';

interface Props {
  stats: SummaryStats;
}

function NetBadge({ value }: { value: number }) {
  if (value === 0) return null;
  const positive = value >= 0;
  return (
    <span
      className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
        positive ? 'text-emerald-600 bg-emerald-50' : 'text-red-600 bg-red-50'
      }`}
    >
      {positive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
      {positive ? 'Surplus' : 'Deficit'}
    </span>
  );
}

function netColor(value: number) {
  if (value > 0) return 'text-emerald-600';
  if (value < 0) return 'text-red-600';
  return 'text-gray-900';
}

export default function SummaryCards({ stats }: Props) {
  const monthChange =
    stats.netLastMonth !== 0
      ? ((stats.netThisMonth - stats.netLastMonth) / Math.abs(stats.netLastMonth)) * 100
      : 0;

  const cards = [
    {
      label: 'Net This Month',
      value: formatCurrency(Math.abs(stats.netThisMonth)),
      valueColor: netColor(stats.netThisMonth),
      sub:
        stats.netLastMonth !== 0
          ? `${monthChange >= 0 ? '+' : ''}${monthChange.toFixed(1)}% vs last month`
          : 'No data from last month',
      icon: Calendar,
      iconBg: 'bg-indigo-100',
      iconColor: 'text-indigo-600',
      badge: <NetBadge value={stats.netThisMonth} />,
    },
    {
      label: 'Net Balance (All Time)',
      value: formatCurrency(Math.abs(stats.netAll)),
      valueColor: netColor(stats.netAll),
      sub: `${stats.expenseCount} expense${stats.expenseCount !== 1 ? 's' : ''}, ${stats.depositCount} deposit${stats.depositCount !== 1 ? 's' : ''}`,
      icon: Wallet,
      iconBg: 'bg-emerald-100',
      iconColor: 'text-emerald-600',
      badge: <NetBadge value={stats.netAll} />,
    },
    {
      label: 'Total Spent (All Time)',
      value: formatCurrency(stats.totalSpentAll),
      valueColor: 'text-gray-900',
      sub: `Avg ${formatCurrency(stats.avgPerExpense)} per expense`,
      icon: BarChart2,
      iconBg: 'bg-red-100',
      iconColor: 'text-red-500',
      badge: null,
    },
    {
      label: 'Total Deposited',
      value: formatCurrency(stats.totalDepositsAll),
      valueColor: 'text-gray-900',
      sub: 'All time income / deposits',
      icon: ArrowUpCircle,
      iconBg: 'bg-emerald-100',
      iconColor: 'text-emerald-600',
      badge: null,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map(({ label, value, valueColor, sub, icon: Icon, iconBg, iconColor, badge }) => (
        <div key={label} className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className={`w-11 h-11 rounded-xl ${iconBg} flex items-center justify-center`}>
              <Icon size={22} className={iconColor} />
            </div>
            {badge}
          </div>
          <p className={`text-2xl font-bold mb-1 ${valueColor}`}>{value}</p>
          <p className="text-sm text-gray-500 font-medium">{label}</p>
          <p className="text-xs text-gray-400 mt-1">{sub}</p>
        </div>
      ))}
    </div>
  );
}
