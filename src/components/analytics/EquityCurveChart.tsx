import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ChartCard } from './ChartCard';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';

interface EquityCurveChartProps {
  data: { date: string; value: number }[];
}

export const EquityCurveChart: React.FC<EquityCurveChartProps> = ({ data }) => {
  const chartConfig = {
    pnl: {
      label: "Cumulative P/L",
      color: "hsl(var(--accent-green))",
    },
  };

  return (
    <ChartCard title="Capital Growth Tracker">
      <ChartContainer config={chartConfig} className="h-full w-full">
        <AreaChart
          data={data}
          margin={{
            top: 5,
            right: 20,
            left: 10,
            bottom: 5,
          }}
        >
          <defs>
            <linearGradient id="colorPnl" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--accent-green))" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="hsl(var(--accent-green))" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border) / 0.5)" />
          <XAxis dataKey="date" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickLine={false} axisLine={false} />
          <YAxis tickFormatter={(value) => `$${value}`} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickLine={false} axisLine={false} />
          <Tooltip
            cursor={{ stroke: 'hsl(var(--border))', strokeWidth: 1, strokeDasharray: '3 3' }}
            content={<ChartTooltipContent indicator="dot" />}
          />
          <Area type="monotone" dataKey="value" stroke="hsl(var(--accent-green))" fillOpacity={1} fill="url(#colorPnl)" />
        </AreaChart>
      </ChartContainer>
    </ChartCard>
  );
};
