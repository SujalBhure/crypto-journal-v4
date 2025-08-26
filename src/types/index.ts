import { z } from 'zod';

export const tradeSchema = z.object({
  id: z.string(),
  date: z.string(),
  time: z.string(),
  symbol: z.string(),
  side: z.enum(['Long', 'Short']),
  status: z.enum(['Open', 'Closed']),
  entryPrice: z.number(),
  quantity: z.number(),
  leverage: z.number(),
  capitalUsed: z.number(),
  stopLoss: z.number().optional(),
  target: z.number().optional(),
  riskReward: z.number().optional(),
  exitPrice: z.number().optional(),
  exitDate: z.string().optional(),
  exitTime: z.string().optional(),
  fees: z.number().optional(),
  pnl: z.number().optional(),
  roe: z.number().optional(),
  notes: z.string().optional(),
  tags: z.string().optional(),
  screenshotUrl: z.string().url().optional(),
});

export type Trade = z.infer<typeof tradeSchema>;

export const LOT_SIZES = {
  BTC: 0.001,
  ETH: 0.01,
  SOL: 1,
};

export const FEE_RATE = 0.0005; // 0.05%
