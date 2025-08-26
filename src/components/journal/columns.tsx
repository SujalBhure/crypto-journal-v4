"use client"

import { ColumnDef } from "@tanstack/react-table"
import { format } from "date-fns"
import { Checkbox } from "@/components/ui/checkbox"
import { DataTableColumnHeader } from "./DataTableColumnHeader"
import { DataTableRowActions } from "./DataTableRowActions"
import { Trade } from "@/types"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { ChevronDown, ChevronRight } from "lucide-react"

export const columns: ColumnDef<Trade>[] = [
  {
    id: "expander",
    header: () => null,
    cell: ({ row }) => {
      return (
        <button
          {...{
            onClick: row.getToggleExpandedHandler(),
            style: { cursor: 'pointer' },
          }}
        >
          {row.getIsExpanded() ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </button>
      )
    },
    size: 20,
  },
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
        onClick={(e) => e.stopPropagation()}
      />
    ),
    enableSorting: false,
    enableHiding: false,
    size: 40,
  },
  {
    accessorKey: "date",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Date" />
    ),
    cell: ({ row }) => <div>{format(new Date(row.getValue("date")), "PP")}</div>,
  },
  {
    accessorKey: "symbol",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Symbol" />
    ),
  },
  {
    accessorKey: "status",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Status" />
    ),
    cell: ({ row }) => {
      const status = row.getValue("status") as string;
      return <Badge variant={status === 'Open' ? 'secondary' : 'default'} className={cn(status === 'Open' ? 'bg-blue-500/20 text-blue-300' : 'bg-slate-700 text-slate-300')}>{status}</Badge>
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id))
    },
  },
  {
    accessorKey: "side",
    header: "Side",
    cell: ({ row }) => {
      const side = row.getValue("side") as string;
      return <span className={cn(side === 'Long' ? 'text-accent-green' : 'text-accent-red')}>{side}</span>
    }
  },
  {
    accessorKey: "entryPrice",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Entry" />
    ),
    cell: ({ row }) => <div>${(row.getValue("entryPrice") as number).toFixed(2)}</div>,
  },
  {
    accessorKey: "exitPrice",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Exit" />
    ),
    cell: ({ row }) => {
      const exitPrice = row.getValue("exitPrice") as number | undefined;
      return exitPrice ? <div>${exitPrice.toFixed(2)}</div> : <span>-</span>;
    },
  },
  {
    accessorKey: "pnl",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="P/L" />
    ),
    cell: ({ row }) => {
      const pnl = row.getValue("pnl") as number | undefined;
      if (pnl === undefined) return <span>-</span>
      const isWin = pnl > 0;
      return <span className={cn(isWin ? 'text-accent-green' : 'text-accent-red')}>${pnl.toFixed(2)}</span>
    },
    filterFn: (row, id, value) => {
      const pnl = row.getValue(id) as number;
      if (pnl === undefined) return false;
      if (value.includes('Win') && pnl > 0) return true;
      if (value.includes('Loss') && pnl <= 0) return true;
      return false;
    },
  },
  {
    accessorKey: "roe",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="ROE %" />
    ),
    cell: ({ row }) => {
      const roe = row.getValue("roe") as number | undefined;
      if (roe === undefined) return <span>-</span>;
      const isWin = roe > 0;
      return <span className={cn(isWin ? 'text-accent-green' : 'text-accent-red')}>{roe.toFixed(2)}%</span>;
    },
  },
  {
    id: "actions",
    cell: ({ row, table }) => <DataTableRowActions row={row} table={table} />,
    size: 50,
  },
]
