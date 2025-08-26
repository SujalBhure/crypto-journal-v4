import * as React from "react"
import {
  ColumnDef,
  ColumnFiltersState,
  Row,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { cn } from "@/lib/utils"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import { DataTableToolbar } from "./DataTableToolbar"
import { DataTablePagination } from "./DataTablePagination"
import { Trade } from "@/types"
import { DateRange } from "react-day-picker"
import { ExpandedTradePanel } from "./ExpandedTradePanel"

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  updateTrade: (tradeId: string, updatedValues: Partial<Trade>) => Promise<void>
  closeTrade: (tradeId: string, exitPrice: number) => Promise<void>
  deleteTrade: (tradeId: string) => Promise<void>
  deleteMultipleTrades: (tradeIds: string[]) => Promise<void>
  exportTrades: (trades: Trade[]) => void
  dateFilter: DateRange | undefined
  setDateFilter: React.Dispatch<React.SetStateAction<DateRange | undefined>>
  lastClosedTradeId: string | null;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  updateTrade,
  closeTrade,
  deleteTrade,
  deleteMultipleTrades,
  exportTrades,
  dateFilter,
  setDateFilter,
  lastClosedTradeId,
}: DataTableProps<TData, TValue>) {
  const [rowSelection, setRowSelection] = React.useState({})
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({})
  const [columnFilters, setColumnFilters] =
    React.useState<ColumnFiltersState>([])
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [expanded, setExpanded] = React.useState({})

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      expanded,
    },
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onExpandedChange: setExpanded,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getExpandedRowModel: getExpandedRowModel(),
    getRowCanExpand: () => true,
    meta: {
      updateTrade,
      closeTrade,
      deleteTrade,
      deleteMultipleTrades,
    }
  })

  return (
    <div className="space-y-4 h-full flex flex-col">
      <DataTableToolbar 
        table={table} 
        dateFilter={dateFilter} 
        setDateFilter={setDateFilter} 
        deleteMultipleTrades={deleteMultipleTrades}
        exportTrades={exportTrades}
      />
      <div className="rounded-md border border-slate-800 flex-grow overflow-auto">
        <Table>
          <TableHeader className="sticky top-0 bg-slate-800 z-10">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id} style={{ width: header.getSize() !== 150 ? header.getSize() : undefined }}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => {
                const trade = row.original as Trade;
                const isJustClosed = lastClosedTradeId === trade.id;
                const isWin = trade.pnl !== undefined && trade.pnl > 0;
                
                return (
                <React.Fragment key={row.id}>
                  <TableRow
                    data-state={row.getIsSelected() && "selected"}
                    className={cn(
                      "cursor-pointer",
                      isJustClosed && (isWin ? "animate-flash-green" : "animate-flash-red")
                    )}
                    onClick={() => row.toggleExpanded()}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                  {row.getIsExpanded() && (
                    <TableRow key={`${row.id}-expanded`} className="bg-slate-900/50 hover:bg-slate-900/50">
                      <TableCell colSpan={columns.length}>
                        <ExpandedTradePanel row={row as Row<Trade>} updateTrade={updateTrade} />
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              )})
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <DataTablePagination table={table} />
    </div>
  )
}
