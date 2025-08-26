import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Trade } from "@/types"
import { useState } from "react"

interface CloseTradeDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  trade: Trade
  closeTrade: (tradeId: string, exitPrice: number, fees?: number) => Promise<void>
}

export function CloseTradeDialog({ isOpen, onOpenChange, trade, closeTrade }: CloseTradeDialogProps) {
  const [exitPrice, setExitPrice] = useState<number | ''>('');
  const [fees, setFees] = useState<number | ''>('');

  const handleClose = () => {
    if (typeof exitPrice === 'number' && exitPrice > 0) {
      closeTrade(trade.id, exitPrice, typeof fees === 'number' ? fees : undefined);
      onOpenChange(false);
      setExitPrice('');
      setFees('');
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Close Trade: {trade.symbol}</DialogTitle>
          <DialogDescription>
            Enter the exit price to close this position. Fees are optional.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="exit-price" className="text-right">
              Exit Price
            </Label>
            <Input
              id="exit-price"
              type="number"
              value={exitPrice}
              onChange={(e) => setExitPrice(e.target.value === '' ? '' : parseFloat(e.target.value))}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="fees" className="text-right">
              Fees (optional)
            </Label>
            <Input
              id="fees"
              type="number"
              value={fees}
              onChange={(e) => setFees(e.target.value === '' ? '' : parseFloat(e.target.value))}
              className="col-span-3"
            />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleClose} disabled={!exitPrice}>Close Trade</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
