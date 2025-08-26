import { Trade } from '@/types';
import { subMonths, isWithinInterval, format, startOfMonth, endOfMonth } from 'date-fns';

type EquityPoint = { date: string; value: number };

export const filterTradesByDateRange = (trades: Trade[], range: string): Trade[] => {
  const now = new Date();
  let start: Date;

  switch (range) {
    case '1m':
      start = subMonths(now, 1);
      break;
    case '3m':
      start = subMonths(now, 3);
      break;
    case 'ytd':
      start = new Date(now.getFullYear(), 0, 1);
      break;
    case 'all':
    default:
      return trades;
  }
  
  return trades.filter(trade => {
    const tradeDate = new Date(trade.date);
    return isWithinInterval(tradeDate, { start, end: now });
  });
};

export const calculateEquityCurve = (trades: Trade[], startingCapital: number): EquityPoint[] => {
  if (trades.length === 0) return [{ date: 'Start', value: startingCapital }];
  
  const sortedTrades = [...trades].sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime());
  
  let currentCapital = startingCapital;
  const curve: EquityPoint[] = [{ date: 'Start', value: startingCapital }];
  
  sortedTrades.forEach(trade => {
    currentCapital += trade.pnl ?? 0;
    curve.push({ date: trade.date, value: currentCapital });
  });
  
  return curve;
};

export const calculateMonthlyPnl = (trades: Trade[]): Record<string, number> => {
  return trades.reduce((acc, trade) => {
    const monthKey = format(new Date(trade.date), 'yyyy-MM');
    acc[monthKey] = (acc[monthKey] || 0) + (trade.pnl || 0);
    return acc;
  }, {} as Record<string, number>);
};

export const calculateWinLoss = (trades: Trade[]) => {
  const wins = trades.filter(t => t.pnl! > 0).length;
  const losses = trades.filter(t => t.pnl! <= 0).length;
  const total = trades.length;
  const winRate = total > 0 ? (wins / total) * 100 : 0;
  return { wins, losses, winRate };
};

export const calculateProfitByPair = (trades: Trade[]) => {
  const pnlByPair = trades.reduce((acc, trade) => {
    acc[trade.symbol] = (acc[trade.symbol] || 0) + trade.pnl!;
    return acc;
  }, {} as Record<string, number>);
  
  return Object.entries(pnlByPair)
    .map(([symbol, pnl]) => ({ symbol, pnl }))
    .sort((a, b) => b.pnl - a.pnl);
};

export const getRecentActivity = (trades: Trade[]) => {
  const latestTrades = [...trades].sort((a, b) => new Date(`${b.date}T${b.time}`).getTime() - new Date(`${a.date}T${a.time}`).getTime()).slice(0, 5);
  
  const closedTrades = trades.filter(t => t.status === 'Closed');
  let insight = "No trading activity yet.";
  if (closedTrades.length > 0) {
    const pnlByDay = closedTrades.reduce((acc, trade) => {
      const day = new Date(trade.date).toLocaleString('en-us', { weekday: 'short' });
      acc[day] = (acc[day] || 0) + trade.pnl!;
      return acc;
    }, {} as Record<string, number>);
    const bestDay = Object.entries(pnlByDay).reduce((a, b) => a[1] > b[1] ? a : b, ['', -Infinity]);
    if (bestDay[0]) {
      insight = `Best day = ${bestDay[0]} ($${bestDay[1].toFixed(2)})`;
    }
  }
  
  return { latestTrades, insight };
};

export const calculateAdvancedMetrics = (trades: Trade[], equityCurve: EquityPoint[]) => {
  const totalTrades = trades.length;
  if (totalTrades === 0) return {};

  const totalPnl = trades.reduce((sum, t) => sum + t.pnl!, 0);

  // Max Drawdown
  let peak = -Infinity;
  let maxDrawdown = 0;
  equityCurve.forEach(point => {
    if (point.value > peak) {
      peak = point.value;
    }
    const drawdown = peak - point.value; // Drawdown in dollars
    if (drawdown > maxDrawdown) {
      maxDrawdown = drawdown;
    }
  });

  // Streaks
  let winStreak = 0;
  let lossStreak = 0;
  let currentWinStreak = 0;
  let currentLossStreak = 0;
  trades.forEach(t => {
    if (t.pnl! > 0) {
      currentWinStreak++;
      currentLossStreak = 0;
    } else {
      currentLossStreak++;
      currentWinStreak = 0;
    }
    if (currentWinStreak > winStreak) winStreak = currentWinStreak;
    if (currentLossStreak > lossStreak) lossStreak = currentLossStreak;
  });
  
  const tradesWithRR = trades.filter(t => typeof t.riskReward === 'number' && isFinite(t.riskReward));
  const avgRiskReward = tradesWithRR.length > 0
    ? tradesWithRR.reduce((sum, t) => sum + t.riskReward!, 0) / tradesWithRR.length
    : 0;

  return {
    totalTrades,
    avgTradeSize: trades.reduce((sum, t) => sum + t.capitalUsed, 0) / totalTrades,
    maxDrawdown: maxDrawdown,
    winStreak,
    lossStreak,
    largestWin: Math.max(0, ...trades.map(t => t.pnl!)),
    largestLoss: Math.min(0, ...trades.map(t => t.pnl!)),
    avgRiskReward,
  };
};
