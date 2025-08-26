"use client"

import { Cross2Icon } from "@radix-ui/react-icons"
import { Table } from "@tanstack/react-table"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DataTableViewOptions } from "./DataTableViewOptions"

import { DataTableFacetedFilter } from "./DataTableFacetedFilter"
import { DateRangePicker } from "./DateRangePicker"
import { DateRange } from "react-day-picker"
import { Trade } from "@/types"

interface DataTableToolbarProps<TData> {
  table: Table<TData>
  dateFilter: DateRange | undefined
  setDateFilter: React.Dispatch<React.SetStateAction<DateRange | undefined>>
  deleteMultipleTrades: (tradeIds: string[]) => Promise<void>
  exportTrades: (trades: Trade[]) => void
}

export function DataTableToolbar<TData>({
  table,
  dateFilter,
  setDateFilter,
  deleteMultipleTrades,
}: DataTableToolbarProps<TData>) {
  const isFiltered = table.getState().columnFilters.length > 0 || !!dateFilter

  const handleDeleteSelected = () => {
    const selectedIds = table.getFilteredSelectedRowModel().rows.map(row => (row.original as any).id);
    deleteMultipleTrades(selectedIds);
    table.resetRowSelection();
  }
  
  return (
    <div className="flex items-center justify-between">
      <div className="flex flex-1 items-center space-x-2">
        <Input
          placeholder="Filter by symbol..."
          value={(table.getColumn("symbol")?.getFilterValue() as string) ?? ""}
          onChange={(event) =>
            table.getColumn("symbol")?.setFilterValue(event.target.value)
          }
          className="h-8 w-[150px] lg:w-[250px]"
        />
        <DateRangePicker date={dateFilter} setDate={setDateFilter} />
        {table.getColumn("status") && (
          <DataTableFacetedFilter
            column={table.getColumn("status")}
            title="Status"
            options={[{label: 'Open', value: 'Open'}, {label: 'Closed', value: 'Closed'}]}
          />
        )}
        {table.getColumn("pnl") && (
          <DataTableFacetedFilter
            column={table.getColumn("pnl")}
            title="Result"
            options={[{label: 'Win', value: 'Win'}, {label: 'Loss', value: 'Loss'}]}
          />
        )}
        {isFiltered && (
          <Button
            variant="ghost"
            onClick={() => {
              table.resetColumnFilters();
              setDateFilter(undefined);
            }}
            className="h-8 px-2 lg:px-3"
          >
            Reset
            <Cross2Icon className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
      <div className="flex items-center space-x-2">
        {table.getFilteredSelectedRowModel().rows.length > 0 && (
            <Button variant="destructive" size="sm" className="h-8" onClick={handleDeleteSelected}>
              Delete ({table.getFilteredSelectedRowModel().rows.length})
            </Button>
        )}
        <DataTableViewOptions table={table} />
      </div>
    </div>
  )
}
