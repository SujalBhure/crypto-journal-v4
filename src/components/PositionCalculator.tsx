import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
import Counter from './Counter';
import { LOT_SIZES, FEE_RATE } from '@/types';
import { Progress } from './ui/progress';

interface CalculationOutput {
  lots?: number;
  quantity?: number;
  positionSize?: number;
  margin?: number;
  leverage?: number;
  potentialLoss?: number;
  potentialProfit?: number;
  riskReward?: number;
  error?: string;
  baseSymbol?: string;
}

const PositionCalculator: React.FC = () => {
  const [capital, setCapital] = useState<number>(10000);
  const [riskPct, setRiskPct] = useState<number>(1);
  const [riskUsd, setRiskUsd] = useState<number>(100);
  const [symbol, setSymbol] = useState<string>('BTC/USDT');
  const [entryPrice, setEntryPrice] = useState<number>(0);
  const [stopLoss, setStopLoss] = useState<number>(0);
  const [target, setTarget] = useState<number>(0);
  const [leverage, setLeverage] = useState<number>(10);
  const [output, setOutput] = useState<CalculationOutput>({});

  const leverageOptions = [1, 2, 5, 10, 15, 20, 25, 50, 100];

  const handleRiskPctChange = (value: number) => {
    setRiskPct(value);
    setRiskUsd(capital * (value / 100));
  };

  const handleRiskUsdChange = (value: number) => {
    setRiskUsd(value);
    setRiskPct((value / capital) * 100);
  };
  
  const calcPosition = () => {
    if (!capital || !entryPrice || !stopLoss || entryPrice === stopLoss) {
      setOutput({});
      return;
    }

    if (!riskUsd) {
      setOutput({ error: '⚠️ Enter Risk % or Risk $' });
      return;
    }

    const base = symbol.split('/')[0];
    const lot = LOT_SIZES[base as keyof typeof LOT_SIZES];
    
    const qty = riskUsd / Math.abs(entryPrice - stopLoss);
    const lots = qty / lot;
    const positionSize = qty * entryPrice;
    
    // New fee and margin calculation based on user's request
    const baseMargin = positionSize / leverage;
    const entryFee = positionSize * FEE_RATE;
    // Use target for exit fee calculation if available, otherwise use entry price as a conservative estimate
    const estimatedExitPrice = target > 0 ? target : entryPrice;
    const exitFee = (estimatedExitPrice * qty) * FEE_RATE;
    const totalFees = entryFee + exitFee;
    const totalMarginRequired = baseMargin + totalFees;

    const potentialLoss = riskUsd + totalFees;
    
    let potentialProfit: number | undefined;
    let riskReward: number | undefined;
    
    if (target > 0 && target !== entryPrice) {
      potentialProfit = Math.abs(target - entryPrice) * qty - totalFees;
      if (potentialLoss > 0) {
        riskReward = potentialProfit / potentialLoss;
      }
    }

    setOutput({
      lots,
      quantity: qty,
      positionSize: positionSize,
      margin: totalMarginRequired,
      leverage,
      potentialLoss: potentialLoss,
      potentialProfit,
      riskReward,
      baseSymbol: base,
      error: ''
    });
  };

  useEffect(() => {
    calcPosition();
  }, [capital, riskPct, riskUsd, entryPrice, stopLoss, target, symbol, leverage]);

  const riskBarColor = riskPct > 5 ? 'bg-red-500' : riskPct > 2 ? 'bg-yellow-500' : 'bg-emerald-500';

  return (
    <div className="space-y-6">
      <Card className="bg-surface border-slate-800 rounded-xl">
        <CardHeader>
          <CardTitle className="text-xl text-text-primary">Position Calculator</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            <div>
              <Label htmlFor="capital">Capital ($)</Label>
              <Input id="capital" type="number" step="0.01" value={capital || ''} onChange={(e) => setCapital(parseFloat(e.target.value) || 0)} />
            </div>
            <div>
              <Label htmlFor="riskPct">Risk %</Label>
              <Input id="riskPct" type="number" step="0.01" value={riskPct || ''} onChange={(e) => handleRiskPctChange(parseFloat(e.target.value) || 0)} />
            </div>
            <div>
              <Label htmlFor="riskUsd">Risk $</Label>
              <Input id="riskUsd" type="number" step="0.01" value={riskUsd || ''} onChange={(e) => handleRiskUsdChange(parseFloat(e.target.value) || 0)} />
            </div>
            <div className="lg:col-span-3 space-y-2">
              <Label>Risk Presets</Label>
              <div className="flex gap-2 items-center">
                <Button variant="outline" size="sm" onClick={() => handleRiskPctChange(1)}>1%</Button>
                <Button variant="outline" size="sm" onClick={() => handleRiskPctChange(2)}>2%</Button>
                <Button variant="outline" size="sm" onClick={() => handleRiskPctChange(5)}>5%</Button>
              </div>
            </div>
            <div className="lg:col-span-3 space-y-2">
              <Label>Risk Level</Label>
              <div className="flex gap-4 items-center">
                <Progress value={riskPct * 10} className="w-full h-2" indicatorClassName={riskBarColor} />
                <span className="text-sm font-mono w-24 text-right">{riskPct.toFixed(2)}%</span>
              </div>
            </div>
            <div>
              <Label htmlFor="symbol">Symbol</Label>
              <Select value={symbol} onValueChange={setSymbol}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="BTC/USDT">BTC/USDT</SelectItem><SelectItem value="ETH/USDT">ETH/USDT</SelectItem><SelectItem value="SOL/USDT">SOL/USDT</SelectItem></SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="entry">Entry $</Label>
              <Input id="entry" type="number" step="0.01" value={entryPrice || ''} onChange={(e) => setEntryPrice(parseFloat(e.target.value) || 0)} />
            </div>
            <div>
              <Label htmlFor="stopLoss">Stop-Loss $</Label>
              <Input id="stopLoss" type="number" step="0.01" value={stopLoss || ''} onChange={(e) => setStopLoss(parseFloat(e.target.value) || 0)} />
            </div>
            <div>
              <Label htmlFor="target">Target $ (optional)</Label>
              <Input id="target" type="number" step="0.01" value={target || ''} onChange={(e) => setTarget(parseFloat(e.target.value) || 0)} />
            </div>
            <div>
              <Label htmlFor="leverage">Leverage</Label>
              <Select value={leverage.toString()} onValueChange={(val) => setLeverage(Number(val))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{leverageOptions.map(opt => <SelectItem key={opt} value={opt.toString()}>{opt}x</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>

          {leverage >= 50 && (
            <Alert variant="destructive" className="mb-6 bg-red-900/30 border-red-500/50 text-red-300">
              <AlertTriangle className="h-4 w-4 !text-red-300" />
              <AlertTitle>High Leverage Warning</AlertTitle>
              <AlertDescription>Trading with leverage of {leverage}x or more is extremely risky and can lead to rapid liquidation. Proceed with caution.</AlertDescription>
            </Alert>
          )}

          <Card className="bg-background border-slate-800">
            <CardContent className="pt-6">
              {output.error ? (
                <p className="text-text-secondary">{output.error}</p>
              ) : Object.keys(output).length > 1 ? (
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm leading-relaxed text-text-secondary">
                  <span className="font-medium">Lots:</span><span className="font-bold text-text-primary text-right"><Counter to={output.lots || 0} decimals={2} /></span>
                  <span className="font-medium">Quantity:</span><span className="font-bold text-text-primary text-right"><Counter to={output.quantity || 0} decimals={4} /> {output.baseSymbol}</span>
                  <span className="font-medium">Position Size:</span><span className="font-bold text-text-primary text-right">$<Counter to={output.positionSize || 0} /></span>
                  <span className="font-medium">Margin Required:</span><span className="font-bold text-text-primary text-right">$<Counter to={output.margin || 0} /></span>
                  <span className="font-medium">Leverage:</span><span className="font-bold text-text-primary text-right">{output.leverage}x</span>
                  <span className="font-medium text-accent-red">Potential Loss:</span><span className="font-bold text-accent-red text-right">$<Counter to={output.potentialLoss || 0} /></span>
                  {output.potentialProfit !== undefined && <><span className="font-medium text-accent-green">Potential Profit:</span><span className="font-bold text-accent-green text-right">$<Counter to={output.potentialProfit} /></span></>}
                  {output.riskReward !== undefined && <><span className="font-medium">Risk/Reward:</span><span className="font-bold text-text-primary text-right">1 : <Counter to={output.riskReward} /></span></>}
                </div>
              ) : (
                <p className="text-text-secondary">Enter trade details to calculate position.</p>
              )}
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  );
};

export default PositionCalculator;
