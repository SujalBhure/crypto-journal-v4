import React from 'react';
import { Trade } from "@/types";
import { DateRange } from "react-day-picker";
import { DataTable } from "./journal/DataTable";
import { columns } from "./journal/columns";
import { Card, CardContent } from './ui/card';

interface TradingJournalProps {
  trades: Trade[];
  addTrade: (trade: Partial<Trade>) => Promise<void>;
  updateTrade: (tradeId: string, updatedValues: Partial<Trade>) => Promise<void>;
  closeTrade: (tradeId: string, exitPrice: number, fees?: number) => Promise<void>;
  deleteTrade: (tradeId: string) => Promise<void>;
  deleteMultipleTrades: (tradeIds: string[]) => Promise<void>;
  exportTrades: (trades: Trade[]) => void;
  lastClosedTradeId: string | null;
}

const TradingJournal: React.FC<TradingJournalProps> = ({
  trades,
  updateTrade,
  closeTrade,
  deleteTrade,
  deleteMultipleTrades,
  exportTrades,
  lastClosedTradeId
}) => {
  const [dateFilter, setDateFilter] = React.useState<DateRange | undefined>();

  const filteredTrades = React.useMemo(() => {
    if (!dateFilter || (!dateFilter.from && !dateFilter.to)) {
      return trades;
    }
    return trades.filter(trade => {
      const tradeDate = new Date(trade.date);
      if (dateFilter.from && dateFilter.to) {
        return tradeDate >= dateFilter.from && tradeDate <= dateFilter.to;
      }
      if (dateFilter.from) {
        return tradeDate >= dateFilter.from;
      }
      if (dateFilter.to) {
        return tradeDate <= dateFilter.to;
      }
      return true;
    });
  }, [trades, dateFilter]);

  return (
    <div className="relative h-full">
      <Card className="h-full bg-transparent border-0 shadow-none">
        <CardContent className="p-0 h-full">
          <DataTable
            columns={columns}
            data={filteredTrades}
            updateTrade={updateTrade}
            closeTrade={closeTrade}
            deleteTrade={deleteTrade}
            deleteMultipleTrades={deleteMultipleTrades}
            exportTrades={exportTrades}
            dateFilter={dateFilter}
            setDateFilter={setDateFilter}
            lastClosedTradeId={lastClosedTradeId}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default TradingJournal;
