import React from 'react';
import { Trade } from '@/types';
import {
  calculateEquityCurve,
  calculateWinLoss,
  calculateAdvancedMetrics,
} from '@/lib/analytics';
import { AnalyticsMetricsGrid } from '@/components/analytics/AnalyticsMetricsGrid';
import { EquityCurveChart } from '@/components/analytics/EquityCurveChart';
import { WinLossDonutChart } from '@/components/analytics/WinLossDonutChart';

interface DashboardProps {
  trades: Trade[];
  startingCapital: number;
}

const Dashboard: React.FC<DashboardProps> = ({ trades, startingCapital }) => {
  const closedTrades = React.useMemo(() => trades.filter(t => t.status === 'Closed'), [trades]);

  const analyticsData = React.useMemo(() => {
    if (closedTrades.length === 0) {
      return {
        equityCurve: [{ date: 'Start', value: startingCapital }],
        winLoss: { wins: 0, losses: 0, winRate: 0 },
        advancedMetrics: {
          totalTrades: 0,
          maxDrawdown: 0,
          winStreak: 0,
          lossStreak: 0,
          largestWin: 0,
          largestLoss: 0,
          avgRiskReward: 0,
        },
      };
    }
    const equityCurve = calculateEquityCurve(closedTrades, startingCapital);
    const winLoss = calculateWinLoss(closedTrades);
    const advancedMetrics = calculateAdvancedMetrics(closedTrades, equityCurve);

    return {
      equityCurve,
      winLoss,
      advancedMetrics,
    };
  }, [closedTrades, startingCapital]);

  if (closedTrades.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 rounded-lg bg-slate-800/40">
        <p className="text-slate-500">No closed trades yet. Complete some trades to see your analytics.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AnalyticsMetricsGrid metrics={analyticsData.advancedMetrics} />
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3">
          <EquityCurveChart data={analyticsData.equityCurve} />
        </div>
        <div className="lg:col-span-2">
          <WinLossDonutChart data={analyticsData.winLoss} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
