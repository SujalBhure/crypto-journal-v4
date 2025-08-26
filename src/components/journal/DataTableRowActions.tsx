import { Row, Table } from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MoreHorizontal } from "lucide-react"
import { Trade } from "@/types"
import { useState } from "react"
import { CloseTradeDialog } from "./CloseTradeDialog"

interface DataTableRowActionsProps<TData> {
  row: Row<TData>
  table: Table<TData>
}

export function DataTableRowActions<TData>({
  row,
  table,
}: DataTableRowActionsProps<TData>) {
  const trade = row.original as Trade
  const { deleteTrade, closeTrade } = (table.options.meta as any);
  const [isCloseDialogOpen, setIsCloseDialogOpen] = useState(false);

  return (
    <>
      <CloseTradeDialog 
        isOpen={isCloseDialogOpen}
        onOpenChange={setIsCloseDialogOpen}
        trade={trade}
        closeTrade={closeTrade}
      />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {trade.status === 'Open' && (
            <DropdownMenuItem onClick={() => setIsCloseDialogOpen(true)}>
              Close Trade
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => deleteTrade(trade.id)}
            className="text-red-500 focus:bg-red-500/10 focus:text-red-500"
          >
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}
