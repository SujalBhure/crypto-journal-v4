import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Row } from "@tanstack/react-table";
import { Trade } from "@/types";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

interface ExpandedTradePanelProps {
  row: Row<Trade>;
  updateTrade: (tradeId: string, updatedValues: Partial<Trade>) => Promise<void>;
}

const panelSchema = z.object({
  notes: z.string().optional(),
  tags: z.string().optional(),
});

type PanelFormValues = z.infer<typeof panelSchema>;

export function ExpandedTradePanel({ row, updateTrade }: ExpandedTradePanelProps) {
  const trade = row.original;

  const form = useForm<PanelFormValues>({
    resolver: zodResolver(panelSchema),
    defaultValues: {
      notes: trade.notes || "",
      tags: trade.tags || "",
    },
  });

  const onSubmit = (values: PanelFormValues) => {
    updateTrade(trade.id, values);
  };

  return (
    <div className="p-4 bg-slate-900 rounded-lg">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
                <h4 className="font-semibold text-text-primary">Trade Details</h4>
                <div className="text-sm text-text-secondary space-y-1">
                    <p><strong>Capital Used:</strong> ${trade.capitalUsed.toFixed(2)}</p>
                    <p><strong>Stop Loss:</strong> {trade.stopLoss ? `$${trade.stopLoss.toFixed(2)}` : 'N/A'}</p>
                    <p><strong>Target:</strong> {trade.target ? `$${trade.target.toFixed(2)}` : 'N/A'}</p>
                    <p><strong>Risk/Reward:</strong> {trade.riskReward ? `1 : ${trade.riskReward.toFixed(2)}` : 'N/A'}</p>
                </div>
            </div>
            <div className="space-y-4">
                <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Notes</FormLabel>
                    <FormControl>
                        <Textarea placeholder="e.g. Broke key resistance level..." {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="tags"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Tags</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g. scalp, btc, breakout" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
          </div>
          <div className="flex justify-end">
            <Button type="submit" size="sm">Save Changes</Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
