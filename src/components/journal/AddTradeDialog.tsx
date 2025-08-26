import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { format } from "date-fns"
import { motion } from "framer-motion"

import { useIsMobile } from "@/hooks/use-mobile"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerFooter,
  DrawerDescription,
  DrawerClose
} from "@/components/ui/drawer"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Trade, LOT_SIZES, FEE_RATE } from "@/types"
import { cn } from "@/lib/utils"

interface AddTradeDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  addTrade: (trade: Partial<Trade>) => Promise<void>
}

const formSchema = z.object({
  status: z.enum(["Open", "Closed"]),
  date: z.string().min(1, "Date is required"),
  time: z.string().min(1, "Time is required"),
  symbol: z.string().min(1, "Symbol is required"),
  side: z.enum(["Long", "Short"]),
  lotSize: z.coerce.number().min(0.01).max(1000),
  quantity: z.coerce.number().gt(0),
  entryPrice: z.coerce.number().gt(0),
  capitalUsed: z.coerce.number().gt(0),
  leverage: z.coerce.number().min(1),
  stopLoss: z.coerce.number().optional(),
  target: z.coerce.number().optional(),
  exitPrice: z.coerce.number().optional(),
  notes: z.string().optional(),
  tags: z.string().optional(),
}).refine(data => {
  if (data.status === 'Closed') {
    return !!data.exitPrice && data.exitPrice > 0;
  }
  return true;
}, {
  message: "Exit price is required for closed trades",
  path: ["exitPrice"],
});

type FormValues = z.infer<typeof formSchema>;

const AnimatedSwitch = ({ value, onValueChange }: { value: 'Open' | 'Closed', onValueChange: (value: 'Open' | 'Closed') => void }) => {
  const isToggled = value === 'Closed';
  const toggle = () => onValueChange(isToggled ? 'Open' : 'Closed');

  return (
    <div onClick={toggle} className="w-40 h-10 flex items-center bg-slate-800 rounded-full p-1 cursor-pointer relative">
      <motion.div
        className="absolute h-8 w-1/2 bg-emerald-500 rounded-full"
        layout
        transition={{ type: "spring", stiffness: 700, damping: 30 }}
        initial={{ x: isToggled ? '100%' : '0%' }}
        animate={{ x: isToggled ? '100%' : '0%' }}
      />
      <div className="w-1/2 text-center z-10 text-white">Open</div>
      <div className="w-1/2 text-center z-10 text-white">Closed</div>
    </div>
  );
};

export function AddTradeDialog({ isOpen, onOpenChange, addTrade }: AddTradeDialogProps) {
  const isMobile = useIsMobile();
  const [lastEdited, setLastEdited] = React.useState<'lotSize' | 'quantity' | 'capitalUsed' | null>('lotSize');
  const [highlighted, setHighlighted] = React.useState<string[]>([]);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      status: "Open",
      date: format(new Date(), "yyyy-MM-dd"),
      time: format(new Date(), "HH:mm"),
      symbol: "BTC/USDT",
      side: "Long",
      leverage: 25,
      lotSize: 1,
      quantity: 0,
      entryPrice: 0,
      capitalUsed: 0,
      notes: "",
      tags: "",
      stopLoss: undefined,
      target: undefined,
      exitPrice: undefined,
    },
  });

  const { watch, setValue, trigger, formState: { errors } } = form;
  const formValues = watch();

  const triggerHighlight = (fields: string[]) => {
    setHighlighted(fields);
    setTimeout(() => setHighlighted([]), 300);
  };

  React.useEffect(() => {
    const { symbol, entryPrice, leverage, lotSize, quantity, capitalUsed } = formValues;
    if (!symbol || !leverage) return;

    const base = symbol.split('/')[0] as keyof typeof LOT_SIZES;
    const lotMultiplier = LOT_SIZES[base];
    if (!lotMultiplier) return;

    if (lastEdited === 'lotSize' && lotSize > 0 && entryPrice > 0) {
      const newQuantity = lotSize * lotMultiplier;
      const newCapitalUsed = (newQuantity * entryPrice) / leverage;
      setValue('quantity', parseFloat(newQuantity.toFixed(6)), { shouldValidate: true });
      setValue('capitalUsed', parseFloat(newCapitalUsed.toFixed(2)), { shouldValidate: true });
      triggerHighlight(['quantity', 'capitalUsed']);
    } else if (lastEdited === 'quantity' && quantity > 0 && entryPrice > 0) {
      const newLotSize = quantity / lotMultiplier;
      const newCapitalUsed = (quantity * entryPrice) / leverage;
      setValue('lotSize', parseFloat(newLotSize.toFixed(2)), { shouldValidate: true });
      setValue('capitalUsed', parseFloat(newCapitalUsed.toFixed(2)), { shouldValidate: true });
      triggerHighlight(['lotSize', 'capitalUsed']);
    } else if (lastEdited === 'capitalUsed' && capitalUsed > 0 && entryPrice > 0) {
      const newQuantity = (capitalUsed * leverage) / entryPrice;
      const newLotSize = newQuantity / lotMultiplier;
      setValue('quantity', parseFloat(newQuantity.toFixed(6)), { shouldValidate: true });
      setValue('lotSize', parseFloat(newLotSize.toFixed(2)), { shouldValidate: true });
      triggerHighlight(['quantity', 'lotSize']);
    }
  }, [formValues.symbol, formValues.entryPrice, formValues.leverage, formValues.lotSize, formValues.quantity, formValues.capitalUsed, lastEdited, setValue]);


  const onSubmit = (values: FormValues) => {
    let finalTrade: Partial<Trade> = { ...values };

    if (values.stopLoss && values.target && values.entryPrice) {
      const rr = Math.abs(values.target - values.entryPrice) / Math.abs(values.entryPrice - values.stopLoss);
      finalTrade.riskReward = rr;
    }

    if (values.status === 'Closed' && values.exitPrice) {
      const grossPnL = (values.side === 'Long')
        ? (values.exitPrice - values.entryPrice) * values.quantity
        : (values.entryPrice - values.exitPrice) * values.quantity;

      const notionalValue = values.capitalUsed * values.leverage;
      const tradeFees = notionalValue * FEE_RATE * 2;
      const pnl = grossPnL - tradeFees;
      const roe = (pnl / values.capitalUsed) * 100;
      finalTrade = { ...finalTrade, fees: tradeFees, pnl, roe };
    }

    addTrade(finalTrade);
    onOpenChange(false);
    form.reset();
  };

  const content = (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 p-4">
        <FormField control={form.control} name="status" render={({ field }) => (<FormItem><AnimatedSwitch value={field.value} onValueChange={field.onChange} /></FormItem>)} />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField name="date" control={form.control} render={({ field }) => (<FormItem><FormLabel>Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>)} />
          <FormField name="time" control={form.control} render={({ field }) => (<FormItem><FormLabel>Time</FormLabel><FormControl><Input type="time" {...field} /></FormControl><FormMessage /></FormItem>)} />
          
          <FormField name="symbol" control={form.control} render={({ field }) => (<FormItem><FormLabel>Symbol</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="BTC/USDT">BTC/USDT</SelectItem><SelectItem value="ETH/USDT">ETH/USDT</SelectItem><SelectItem value="SOL/USDT">SOL/USDT</SelectItem></SelectContent></Select><FormMessage /></FormItem>)} />
          <FormField name="side" control={form.control} render={({ field }) => (<FormItem><FormLabel>Side</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="Long">Long</SelectItem><SelectItem value="Short">Short</SelectItem></SelectContent></Select><FormMessage /></FormItem>)} />

          <FormField name="entryPrice" control={form.control} render={({ field }) => (<FormItem><FormLabel>Entry Price</FormLabel><FormControl><Input type="number" step="any" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>)} />
          <FormField name="lotSize" control={form.control} render={({ field }) => (<FormItem><FormLabel>Lot Size</FormLabel><FormControl><Input type="number" step="0.01" {...field} value={field.value ?? ''} onChange={e => { field.onChange(e); setLastEdited('lotSize'); }} /></FormControl><FormMessage /></FormItem>)} />
          
          <FormField name="quantity" control={form.control} render={({ field }) => (<FormItem><FormLabel>Quantity</FormLabel><FormControl><Input type="number" step="any" {...field} value={field.value ?? ''} onChange={e => { field.onChange(e); setLastEdited('quantity'); }} className={cn(highlighted.includes('quantity') && 'bg-emerald-900/50 transition-colors duration-200')} /></FormControl><FormMessage /></FormItem>)} />
          <FormField name="capitalUsed" control={form.control} render={({ field }) => (<FormItem><FormLabel>Capital Used ($)</FormLabel><FormControl><Input type="number" step="any" {...field} value={field.value ?? ''} onChange={e => { field.onChange(e); setLastEdited('capitalUsed'); }} className={cn(highlighted.includes('capitalUsed') && 'bg-emerald-900/50 transition-colors duration-200')} /></FormControl><FormMessage /></FormItem>)} />
          
          <FormField name="leverage" control={form.control} render={({ field }) => (<FormItem><FormLabel>Leverage</FormLabel><FormControl><Select onValueChange={(val) => field.onChange(Number(val))} defaultValue={String(field.value)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{[1, 5, 10, 15, 20, 25, 50, 75, 100].map(l => <SelectItem key={l} value={String(l)}>{l}x</SelectItem>)}</SelectContent></Select></FormControl><FormMessage /></FormItem>)} />
          <FormField name="stopLoss" control={form.control} render={({ field }) => (<FormItem><FormLabel>Stop Loss (Optional)</FormLabel><FormControl><Input type="number" step="any" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>)} />
          
          <FormField name="target" control={form.control} render={({ field }) => (<FormItem><FormLabel>Target (Optional)</FormLabel><FormControl><Input type="number" step="any" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>)} />
          {formValues.status === "Closed" && (
            <FormField name="exitPrice" control={form.control} render={({ field }) => (<FormItem><FormLabel>Exit Price</FormLabel><FormControl><Input type="number" step="any" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>)} />
          )}
        </div>
        <div className="pt-4">
          <Button type="submit" className="w-full">Add Trade</Button>
        </div>
      </form>
    </Form>
  );

  if (isMobile) {
    return (
      <Drawer open={isOpen} onOpenChange={onOpenChange}>
        <DrawerContent>
          <ScrollArea className="h-[80vh]">
            <DrawerHeader className="text-left">
              <DrawerTitle>Add New Trade</DrawerTitle>
              <DrawerDescription>Fill in the details of your trade.</DrawerDescription>
            </DrawerHeader>
            {content}
            <DrawerFooter className="pt-2">
              <DrawerClose asChild>
                <Button variant="outline">Cancel</Button>
              </DrawerClose>
            </DrawerFooter>
          </ScrollArea>
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add New Trade</DialogTitle>
          <DialogDescription>Fill in the details of your trade.</DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[70vh]">
          {content}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
