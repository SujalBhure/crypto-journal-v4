import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx';

import { Trade, FEE_RATE } from '@/types';
import { Button } from '@/components/ui/button';
import { AddTradeDialog } from '@/components/journal/AddTradeDialog';
import TradingJournal from '@/components/TradingJournal';
import PositionCalculator from '@/components/PositionCalculator';
import HeroMetrics from '@/components/HeroMetrics';
import { AnimatedIcon } from '@/components/AnimatedIcon';
import { Download } from 'lucide-react';
import Dashboard from './Dashboard';

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  in: { opacity: 1, y: 0 },
  out: { opacity: 0, y: -20 },
};

const pageTransition = {
  type: 'tween',
  ease: 'anticipate',
  duration: 0.4,
};

const Index = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [trades, setTrades] = useState<Trade[]>([]);
  const [startingCapital, setStartingCapital] = useState<number>(0);
  const [lastClosedTradeId, setLastClosedTradeId] = useState<string | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    try {
      const storedTrades = localStorage.getItem('crypto_trades');
      const storedCapital = localStorage.getItem('crypto_capital');
      if (storedTrades) setTrades(JSON.parse(storedTrades));
      if (storedCapital) setStartingCapital(JSON.parse(storedCapital));
    } catch (error) {
      console.error("Failed to parse from localStorage", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('crypto_trades', JSON.stringify(trades));
  }, [trades]);

  useEffect(() => {
    localStorage.setItem('crypto_capital', JSON.stringify(startingCapital));
  }, [startingCapital]);

  const addTrade = useCallback(async (trade: Partial<Trade>) => {
    const newTrade: Trade = {
      id: Date.now().toString(),
      ...trade,
    } as Trade;
    setTrades(prev => [newTrade, ...prev].sort((a, b) => new Date(`${b.date}T${b.time}`).getTime() - new Date(`${a.date}T${a.time}`).getTime()));
    toast.success("Trade added successfully!");
  }, []);

  const updateTrade = useCallback(async (tradeId: string, updatedValues: Partial<Trade>) => {
    setTrades(prev => prev.map(t => t.id === tradeId ? { ...t, ...updatedValues } : t));
    toast.success("Trade updated!");
  }, []);

  const closeTrade = useCallback(async (tradeId: string, exitPrice: number) => {
    setTrades(prev => {
      return prev.map(t => {
        if (t.id === tradeId) {
          const grossPnL = (t.side === 'Long') ? (exitPrice - t.entryPrice) * t.quantity : (t.entryPrice - exitPrice) * t.quantity;
          const notionalValue = t.capitalUsed * t.leverage;
          const tradeFees = notionalValue * FEE_RATE * 2;
          const pnl = grossPnL - tradeFees;
          const roe = (pnl / t.capitalUsed) * 100;
          
          toast.success(`Trade closed with P/L of $${pnl.toFixed(2)}`);
          setLastClosedTradeId(t.id);
          setTimeout(() => setLastClosedTradeId(null), 1200);

          return { ...t, status: 'Closed', exitPrice, pnl, fees: tradeFees, roe, exitDate: new Date().toISOString() };
        }
        return t;
      });
    });
  }, []);

  const deleteTrade = useCallback(async (tradeId: string) => {
    setTrades(prev => prev.filter(t => t.id !== tradeId));
    toast.error("Trade deleted.");
  }, []);
  
  const deleteMultipleTrades = useCallback(async (tradeIds: string[]) => {
    setTrades(prev => prev.filter(t => !tradeIds.includes(t.id)));
    toast.error(`${tradeIds.length} trades deleted.`);
  }, []);

  const exportTrades = (tradesToExport: Trade[]) => {
    setIsExporting(true);
    setTimeout(() => {
      let balance = startingCapital;
      const dataForExport = tradesToExport
        .slice()
        .sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime())
        .map(trade => {
          const balanceBefore = balance;
          if (trade.status === 'Closed' && trade.pnl) {
            balance += trade.pnl;
          }
          return {
            Date: trade.date,
            Time: trade.time,
            Symbol: trade.symbol,
            Side: trade.side,
            'Entry Price': trade.entryPrice.toFixed(2),
            'Exit Price': trade.exitPrice?.toFixed(2) || '-',
            Quantity: trade.quantity,
            'P/L ($)': trade.pnl?.toFixed(2) || '-',
            'ROE (%)': trade.roe?.toFixed(2) || '-',
            'Fees ($)': trade.fees?.toFixed(2) || '-',
            'Balance Before ($)': balanceBefore.toFixed(2),
            'Ending Balance ($)': trade.status === 'Closed' ? balance.toFixed(2) : '-',
          };
        });

      const worksheet = XLSX.utils.json_to_sheet(dataForExport);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Trades");
      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
      const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });
      saveAs(data, "crypto-trades-history.xlsx");
      setIsExporting(false);
      toast.success("Trade history exported!");
    }, 500);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-7xl">
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <AnimatedIcon />
            <h1 className="text-2xl font-semibold text-slate-200">CryptoTrader Pro</h1>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" onClick={() => exportTrades(trades)} disabled={isExporting}>
              <Download className={`h-4 w-4 mr-2 ${isExporting ? 'animate-spin' : ''}`} />
              {isExporting ? 'Exporting...' : 'Export to Excel'}
            </Button>
            <Button onClick={() => setIsAddDialogOpen(true)}>Add Trade</Button>
          </div>
        </header>

        <AddTradeDialog isOpen={isAddDialogOpen} onOpenChange={setIsAddDialogOpen} addTrade={addTrade} />

        <div className="mb-8">
          <HeroMetrics trades={trades} startingCapital={startingCapital} setStartingCapital={setStartingCapital} isLoading={isLoading} />
        </div>

        <div className="border-b border-slate-800 mb-6">
          <nav className="-mb-px flex space-x-6" aria-label="Tabs">
            {['dashboard', 'journal', 'calculator'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`relative whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm capitalize transition-colors
                  ${activeTab === tab ? 'border-emerald-400 text-emerald-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>

        <main>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
            >
              {activeTab === 'dashboard' && <Dashboard trades={trades} startingCapital={startingCapital} />}
              {activeTab === 'journal' && <TradingJournal trades={trades} updateTrade={updateTrade} closeTrade={closeTrade} deleteTrade={deleteTrade} deleteMultipleTrades={deleteMultipleTrades} exportTrades={exportTrades} lastClosedTradeId={lastClosedTradeId} />}
              {activeTab === 'calculator' && <PositionCalculator />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default Index;
