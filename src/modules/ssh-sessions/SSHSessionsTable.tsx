"use client";

import { DatePickerWithRange } from "@components/DatePickerWithRange";
import SquareIcon from "@components/SquareIcon";
import { DataTable } from "@components/table/DataTable";
import DataTableHeader from "@components/table/DataTableHeader";
import DataTableRefreshButton from "@components/table/DataTableRefreshButton";
import {
  formatRadioChip,
  RadioOption,
  RadioPicker,
} from "@components/table/filters/RadioPicker";
import {
  TableFilterChips,
  TableFilterDef,
  TableFiltersButton,
} from "@components/table/TableFilters";
import GetStartedTest from "@components/ui/GetStartedTest";
import type { ColumnDef, SortingState } from "@tanstack/react-table";
import { cn } from "@utils/helpers";
import dayjs from "dayjs";
import { SquareTerminalIcon } from "lucide-react";
import React, { useCallback, useMemo, useState } from "react";
import { DateRange } from "react-day-picker";
import { useServerPagination } from "@/contexts/ServerPaginationProvider";
import { ReverseProxyEventsTimeCell } from "@/modules/reverse-proxy/events/ReverseProxyEventsTimeCell";
import {
  SSHSession,
  SSHSessionStatus,
} from "@/modules/ssh-sessions/SSHSession";
import SSHSessionPlayerModal from "@/modules/ssh-sessions/SSHSessionPlayerModal";

const statusStyle: Record<SSHSessionStatus, { label: string; dot: string }> = {
  recording: { label: "Recording", dot: "bg-red-500 animate-pulse" },
  completed: { label: "Completed", dot: "bg-green-500" },
  interrupted: { label: "Interrupted", dot: "bg-yellow-500" },
  failed: { label: "Failed", dot: "bg-nb-gray-500" },
};

function duration(s: SSHSession): string {
  if (!s.ended_at) return "—";
  const secs = Math.max(
    0,
    dayjs(s.ended_at).diff(dayjs(s.started_at), "second"),
  );
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const rest = secs % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${rest}s`;
  return `${rest}s`;
}

const columns: ColumnDef<SSHSession>[] = [
  {
    id: "started_at",
    accessorKey: "started_at",
    header: ({ column }) => (
      <DataTableHeader column={column} sorting={false}>
        Started
      </DataTableHeader>
    ),
    cell: ({ row }) => (
      <ReverseProxyEventsTimeCell timestamp={row.original.started_at} />
    ),
  },
  {
    id: "from",
    accessorFn: (s) =>
      `${s.source_peer_name} ${s.source_peer_ip} ${s.user_email}`,
    header: ({ column }) => (
      <DataTableHeader column={column} sorting={false}>
        From
      </DataTableHeader>
    ),
    cell: ({ row }) => {
      const s = row.original;
      return (
        <div className={"flex flex-col py-2"}>
          <span className={"text-nb-gray-200"}>
            {s.source_peer_name || s.source_peer_ip || "Unknown"}
          </span>
          <span className={"text-nb-gray-400 text-xs"}>
            {s.user_email || s.user_name || s.source_peer_ip}
          </span>
        </div>
      );
    },
  },
  {
    id: "peer",
    accessorFn: (s) => `${s.os_username}@${s.peer_name}`,
    header: ({ column }) => (
      <DataTableHeader column={column} sorting={false}>
        Session
      </DataTableHeader>
    ),
    cell: ({ row }) => (
      <div className={"flex flex-col py-2"}>
        <span className={"text-nb-gray-200 font-mono text-[0.82rem]"}>
          {row.original.os_username}@{row.original.peer_name}
        </span>
        <span className={"text-nb-gray-400 text-xs"}>
          {row.original.peer_ip}
        </span>
      </div>
    ),
  },
  {
    id: "duration",
    accessorFn: duration,
    header: ({ column }) => (
      <DataTableHeader column={column} sorting={false}>
        Duration
      </DataTableHeader>
    ),
    cell: ({ row }) => (
      <span className={"text-nb-gray-300"}>{duration(row.original)}</span>
    ),
  },
  {
    id: "status",
    accessorKey: "status",
    header: ({ column }) => (
      <DataTableHeader column={column} sorting={false}>
        Status
      </DataTableHeader>
    ),
    cell: ({ row }) => {
      const st = statusStyle[row.original.status] ?? statusStyle.failed;
      return (
        <span className={"flex items-center gap-2 text-nb-gray-300"}>
          <span className={cn("h-2 w-2 rounded-full", st.dot)} />
          {st.label}
        </span>
      );
    },
    filterFn: "exactMatch",
  },
];

type Props = {
  headingTarget?: HTMLHeadingElement | null;
};

export default function SSHSessionsTable({ headingTarget }: Readonly<Props>) {
  const {
    data: sessions,
    isLoading,
    mutate,
    setFilter,
    getFilter,
    hasActiveFilters,
    ...paginationProps
  } = useServerPagination<SSHSession[]>();
  const [playing, setPlaying] = useState<SSHSession>();
  const [sorting, setSorting] = useState<SortingState>([]);

  const statusOptions = useMemo<RadioOption<string | undefined>[]>(
    () => [
      { value: undefined, label: "All", dotClass: "bg-nb-gray-500" },
      ...Object.entries(statusStyle).map(([value, s]) => ({
        value,
        label: s.label,
        dotClass: s.dot,
      })),
    ],
    [],
  );

  const filterDefs = useMemo<TableFilterDef[]>(
    () => [
      {
        id: "status",
        label: "Status",
        renderPicker: (p) => (
          <RadioPicker
            value={p.value as string | undefined}
            onChange={(next) => {
              p.onChange(next);
              setFilter("status", next ?? undefined);
            }}
            close={p.close}
            options={statusOptions}
          />
        ),
        formatChip: (v) =>
          formatRadioChip(v as string | undefined, statusOptions),
      },
    ],
    [statusOptions, setFilter],
  );

  const dateRange = useMemo<DateRange | undefined>(() => {
    const start = getFilter("start_date");
    const end = getFilter("end_date");
    if (!start && !end) return undefined;
    return {
      from: start ? dayjs(start).toDate() : undefined,
      to: end ? dayjs(end).toDate() : undefined,
    };
  }, [getFilter]);

  const onDateChange = useCallback(
    (range?: DateRange) => {
      setFilter(
        "start_date",
        range?.from ? dayjs(range.from).toISOString() : undefined,
      );
      setFilter(
        "end_date",
        range?.to ? dayjs(range.to).toISOString() : undefined,
      );
    },
    [setFilter],
  );

  const initialFilters = useMemo(() => {
    const status = getFilter("status");
    return status ? [{ id: "status", value: status }] : [];
  }, [getFilter]);

  const empty = !sessions?.length && !hasActiveFilters;

  return (
    <>
      <SSHSessionPlayerModal
        session={playing}
        onClose={() => setPlaying(undefined)}
      />
      <DataTable
        {...paginationProps}
        data={sessions}
        headingTarget={headingTarget}
        isLoading={isLoading}
        inset={false}
        tableCellClassName={"py-1 px-2"}
        text={"SSH Sessions"}
        sorting={sorting}
        setSorting={setSorting}
        columns={columns}
        initialFilters={initialFilters}
        onRowClick={(row) => setPlaying(row.original)}
        aboveTable={(table) => (
          <TableFilterChips table={table} filters={filterDefs} />
        )}
        searchPlaceholder={"Search by peer, OS user, user or IP..."}
        getStartedCard={
          <GetStartedTest
            icon={
              <SquareIcon
                icon={
                  <SquareTerminalIcon
                    className={"text-nb-gray-200"}
                    size={20}
                  />
                }
                color={"gray"}
                size={"large"}
              />
            }
            title={"No SSH Sessions Yet"}
            description={
              "Recorded SSH sessions appear here. Turn recording on for peer groups in Settings › Clients."
            }
          />
        }
      >
        {(table) => (
          <>
            <DatePickerWithRange
              value={dateRange}
              onChange={onDateChange}
              disabled={empty}
            />
            <TableFiltersButton
              table={table}
              filters={filterDefs}
              disabled={empty}
            />
            <DataTableRefreshButton
              isDisabled={empty}
              onClick={() => mutate()}
            />
          </>
        )}
      </DataTable>
    </>
  );
}
