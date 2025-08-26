import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { ChartCard } from './ChartCard';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';

interface WinLossDonutChartProps {
  data: {
    wins: number;
    losses: number;
    winRate: number;
  };
}

const COLORS = ['hsl(var(--accent-green))', 'hsl(var(--accent-red))'];

export const WinLossDonutChart: React.FC<WinLossDonutChartProps> = ({ data }) => {
  const chartData = [
    { name: 'Wins', value: data.wins },
    { name: 'Losses', value: data.losses },
  ];

  const chartConfig = {
    wins: { label: "Wins", color: "hsl(var(--accent-green))" },
    losses: { label: "Losses", color: "hsl(var(--accent-red))" },
  }

  return (
    <ChartCard title="Win vs. Loss">
      <ChartContainer config={chartConfig} className="h-full w-full relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-slate-50">{data.winRate.toFixed(1)}%</span>
          <span className="text-sm text-slate-400">Win Rate</span>
        </div>
      </ChartContainer>
    </ChartCard>
  );
};
