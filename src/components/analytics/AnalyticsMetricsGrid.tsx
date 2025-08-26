import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Counter from '../Counter';

interface AnalyticsMetricsGridProps {
  metrics: {
    totalTrades?: number;
    maxDrawdown?: number;
    winStreak?: number;
    lossStreak?: number;
    largestWin?: number;
    largestLoss?: number;
    avgRiskReward?: number;
  };
}

const MetricItem: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="bg-slate-800/50 p-4 rounded-lg text-center">
    <dt className="text-sm text-slate-400">{label}</dt>
    <dd className="mt-1 text-xl font-semibold text-slate-50">{value}</dd>
  </div>
);

export const AnalyticsMetricsGrid: React.FC<AnalyticsMetricsGridProps> = ({ metrics }) => {
  return (
    <div>
      <h3 className="text-lg font-semibold text-slate-200 mb-4">Detailed Metrics</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        <MetricItem label="Total Trades" value={<Counter to={metrics.totalTrades || 0} decimals={0} />} />
        <MetricItem label="Max Drawdown" value={<><span className="text-red-500">$<Counter to={metrics.maxDrawdown || 0} /></span></>} />
        <MetricItem label="Win Streak" value={<Counter to={metrics.winStreak || 0} decimals={0} />} />
        <MetricItem label="Loss Streak" value={<Counter to={metrics.lossStreak || 0} decimals={0} />} />
        <MetricItem label="Largest Win" value={<><span className="text-emerald-500">$<Counter to={metrics.largestWin || 0} /></span></>} />
        <MetricItem label="Largest Loss" value={<><span className="text-red-500">$<Counter to={metrics.largestLoss || 0} /></span></>} />
        <MetricItem label="Avg R:R" value={metrics.avgRiskReward ? `1 : ${metrics.avgRiskReward.toFixed(2)}` : 'N/A'} />
      </div>
    </div>
  );
};
