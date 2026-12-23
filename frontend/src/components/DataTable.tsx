import { useMemo, useState } from "react";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Loader2,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import type {
  ModuleDefinition,
  ModuleField,
  RecordItem,
  RecordValue,
} from "@/schemas/record.schema";
import { usePreferences } from "@/contexts/PreferencesContext";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

interface DataTableProps {
  module: ModuleDefinition;
  records: RecordItem[];
  loading: boolean;
  error: string | null;
  compact?: boolean;
  page: number;
  pageSize: number;
  totalCount: number;
  onPageChange: (nextPage: number) => void;
  onRetry: () => void;
  onEdit: (record: RecordItem) => void;
  onDelete: (record: RecordItem) => void;
}

function getStatusBadgeVariant(value: string): BadgeProps["variant"] {
  const normalized = value.toLowerCase();
  if (
    normalized.includes("ativo") ||
    normalized.includes("conclu") ||
    normalized.includes("confirm") ||
    normalized.includes("pago") ||
    normalized.includes("aprov") ||
    normalized.includes("active") ||
    normalized.includes("done")
  ) {
    return "success";
  }
  if (
    normalized.includes("pend") ||
    normalized.includes("andamento") ||
    normalized.includes("aguard") ||
    normalized.includes("lead") ||
    normalized.includes("agend") ||
    normalized.includes("progress")
  ) {
    return "warning";
  }
  if (
    normalized.includes("cancel") ||
    normalized.includes("atras") ||
    normalized.includes("erro")
  ) {
    return "destructive";
  }
  return "neutral";
}

export function DataTable({
  module,
  records,
  loading,
  error,
  compact = false,
  page,
  pageSize,
  totalCount,
  onPageChange,
  onRetry,
  onEdit,
  onDelete,
}: DataTableProps) {
  const { language, t } = usePreferences();
  const [search, setSearch] = useState("");

  const numberFormatter = useMemo(
    () =>
      new Intl.NumberFormat(language === "en" ? "en-US" : "pt-BR", {
        maximumFractionDigits: 4,
      }),
    [language]
  );

  const formatValue = (
    value: RecordValue | undefined,
    field: ModuleField
  ): string => {
    if (value === null || value === undefined || value === "") {
      return "—";
    }

    if (field.type === "number") {
      const num = typeof value === "number" ? value : Number(value);
      return Number.isFinite(num) ? numberFormatter.format(num) : String(value);
    }

    if (field.type === "date" && typeof value === "string") {
      const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
      if (match) {
        return language === "en"
          ? `${match[2]}/${match[3]}/${match[1]}`
          : `${match[3]}/${match[2]}/${match[1]}`;
      }
    }

    return String(value);
  };

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const rangeStart = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const rangeEnd = Math.min(totalCount, (page - 1) * pageSize + records.length);

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return records;

    return records.filter((record) =>
      module.fields.some((field) => {
        const raw = record.data[field.key];
        if (raw === null || raw === undefined) return false;
        const formatted = formatValue(raw, field).toLowerCase();
        return (
          String(raw).toLowerCase().includes(query) ||
          formatted.includes(query)
        );
      })
    );
  }, [module.fields, records, search, language]);

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white transition-colors duration-200 hover:border-zinc-300 dark:border-white/[0.08] dark:bg-[#111113] dark:hover:border-white/[0.14]">
      <div className="flex flex-col gap-2.5 border-b border-zinc-200 px-4 py-2.5 dark:border-white/[0.08] sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400 dark:text-zinc-500"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t.table.searchPlaceholder(module.name)}
            aria-label={t.table.searchAria(module.name)}
            className="h-8 w-full rounded-md border border-transparent bg-transparent pl-8 pr-2 text-[13px] text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-zinc-300 focus:bg-zinc-50 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-white/[0.12] dark:focus:bg-[#09090b]"
          />
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
          {search.trim() !== "" && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="text-xs text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              {t.common.clear}
            </button>
          )}
          <p className="text-xs text-zinc-500 tabular-nums" aria-live="polite">
            {loading
              ? t.common.loading
              : search.trim() !== ""
                ? t.table.inThisPage(filteredRecords.length)
                : t.table.totalRecords(totalCount)}
          </p>
        </div>
      </div>

      {loading ? (
        <div
          role="status"
          className="flex items-center justify-center gap-2.5 px-6 py-10 text-[13px] text-zinc-500 dark:text-zinc-400"
        >
          <Loader2
            className="h-4 w-4 animate-spin text-zinc-600 dark:text-zinc-300"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span>{t.table.loadingRecords(module.name)}</span>
        </div>
      ) : error ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center gap-2.5 px-6 py-10 text-center"
        >
          <AlertCircle
            className="h-5 w-5 text-red-500 dark:text-red-400"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <div className="space-y-0.5">
            <p className="text-[13px] font-medium text-zinc-900 dark:text-zinc-200">
              {t.table.loadErrorTitle}
            </p>
            <p className="max-w-md text-xs text-zinc-500 dark:text-zinc-400">
              {error}
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={onRetry}>
            {t.common.tryAgain}
          </Button>
        </div>
      ) : records.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-1.5 px-6 py-10 text-center">
          <Inbox
            className="h-5 w-5 text-zinc-400 dark:text-zinc-500"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <p className="text-[13px] font-medium text-zinc-900 dark:text-zinc-200">
            {t.table.emptyTitle(module.name)}
          </p>
          <p className="text-xs text-zinc-500">{t.table.emptyDescription}</p>
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">
          <Search
            className="h-5 w-5 text-zinc-400 dark:text-zinc-500"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <p className="text-[13px] font-medium text-zinc-900 dark:text-zinc-200">
            {t.table.noResultsTitle(search)}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setSearch("")}
          >
            {t.common.clearSearch}
          </Button>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent dark:hover:bg-transparent">
              {module.fields.map((field) => (
                <TableHead
                  key={field.key}
                  className={compact ? "h-8 px-3.5 text-[11px]" : undefined}
                >
                  {field.label}
                </TableHead>
              ))}
              <TableHead
                className={cn(
                  "w-[92px] text-right",
                  compact && "h-8 px-3.5 text-[11px]"
                )}
              >
                {t.table.actions}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredRecords.map((record) => (
              <TableRow key={record.id} className="group/row">
                {module.fields.map((field) => {
                  const formatted = formatValue(record.data[field.key], field);
                  const isNumericOrDate =
                    field.type === "number" || field.type === "date";
                  return (
                    <TableCell
                      key={field.key}
                      className={cn(
                        compact && "px-3.5 py-1.5 text-xs",
                        field.type === "textarea"
                          ? "max-w-[280px] truncate text-zinc-500 dark:text-zinc-400"
                          : isNumericOrDate
                            ? "whitespace-nowrap tabular-nums text-zinc-800 dark:text-zinc-200"
                            : "whitespace-nowrap"
                      )}
                      title={formatted === "—" ? undefined : formatted}
                    >
                      {field.type === "select" && formatted !== "—" ? (
                        <Badge variant={getStatusBadgeVariant(formatted)}>
                          {formatted}
                        </Badge>
                      ) : formatted === "—" ? (
                        <span className="text-zinc-300 dark:text-zinc-600">
                          —
                        </span>
                      ) : (
                        formatted
                      )}
                    </TableCell>
                  );
                })}
                <TableCell
                  className={cn(
                    "whitespace-nowrap text-right",
                    compact && "px-3.5 py-1.5"
                  )}
                >
                  <div className="inline-flex items-center justify-end gap-0.5 opacity-60 transition-opacity duration-150 focus-within:opacity-100 sm:opacity-0 sm:group-hover/row:opacity-100">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.07] dark:hover:text-zinc-100"
                      aria-label={t.table.editRecordAria(module.name)}
                      title={t.common.edit}
                      onClick={() => onEdit(record)}
                    >
                      <Pencil
                        className="h-3.5 w-3.5"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-zinc-500 hover:bg-red-50 hover:text-red-600 dark:text-zinc-400 dark:hover:bg-red-500/15 dark:hover:text-red-300"
                      aria-label={t.table.deleteRecordAria(module.name)}
                      title={t.common.delete}
                      onClick={() => onDelete(record)}
                    >
                      <Trash2
                        className="h-3.5 w-3.5"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {!loading && !error && totalCount > 0 && (
        <div className="flex flex-col gap-2 border-t border-zinc-200 px-4 py-2.5 text-xs text-zinc-500 dark:border-white/[0.08] sm:flex-row sm:items-center sm:justify-between">
          <p className="tabular-nums">
            {t.table.showing(rangeStart, rangeEnd, totalCount)}
          </p>

          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <span className="tabular-nums">
              {t.table.pageOf(page, totalPages)}
            </span>
            <div className="inline-flex items-center gap-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 px-2 text-xs"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
              >
                <ChevronLeft
                  className="h-3.5 w-3.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                {t.table.previous}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 px-2 text-xs"
                disabled={page >= totalPages}
                onClick={() => onPageChange(page + 1)}
              >
                {t.table.next}
                <ChevronRight
                  className="h-3.5 w-3.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
