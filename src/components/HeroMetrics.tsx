import React, { useState } from 'react';
import { Trade } from '@/types';
import { MetricCard, MetricCardSkeleton } from './MetricCard';
import { EditCapitalDialog } from './EditCapitalDialog';

interface HeroMetricsProps {
  trades: Trade[];
  startingCapital: number;
  setStartingCapital: (capital: number) => void;
  isLoading: boolean;
}

const HeroMetrics: React.FC<HeroMetricsProps> = ({ trades, startingCapital, setStartingCapital, isLoading }) => {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const metrics = React.useMemo(() => {
    const closedTrades = trades.filter(t => t.status === 'Closed');
    const totalPnl = closedTrades.reduce((acc, trade) => acc + (trade.pnl || 0), 0);
    const portfolioValue = startingCapital + totalPnl;
    const wins = closedTrades.filter(t => t.pnl && t.pnl > 0).length;
    const winRate = closedTrades.length > 0 ? (wins / closedTrades.length) * 100 : 0;

    const pnlByPair = closedTrades.reduce((acc, trade) => {
      acc[trade.symbol] = (acc[trade.symbol] || 0) + (trade.pnl || 0);
      return acc;
    }, {} as Record<string, number>);

    const bestPair = Object.entries(pnlByPair).sort((a, b) => b[1] - a[1])[0];

    return {
      portfolioValue,
      totalPnl,
      winRate,
      bestPair: bestPair ? `${bestPair[0]} ($${bestPair[1].toFixed(2)})` : 'N/A',
    };
  }, [trades, startingCapital]);

  if (isLoading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <MetricCardSkeleton />
        <MetricCardSkeleton />
        <MetricCardSkeleton />
        <MetricCardSkeleton />
      </div>
    );
  }

  return (
    <>
      <EditCapitalDialog
        isOpen={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        currentCapital={startingCapital}
        onSave={setStartingCapital}
      />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="Capital" value={metrics.portfolioValue} isCurrency onEdit={() => setIsEditDialogOpen(true)} />
        <MetricCard title="Total P/L" value={metrics.totalPnl} isCurrency showTrend />
        <MetricCard title="Win Rate" value={metrics.winRate} suffix="%" />
        <MetricCard title="Best Pair" value={metrics.bestPair} />
      </div>
    </>
  );
};

export default HeroMetrics;
