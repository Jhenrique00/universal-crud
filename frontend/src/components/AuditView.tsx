import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ChevronDown,
  ChevronRight,
  History,
  Loader2,
  RefreshCw,
} from "lucide-react";
import type { AuditAction, AuditLogItem } from "@/schemas/record.schema";
import { listAuditLogs } from "@/services/supabase";
import { usePreferences } from "@/contexts/PreferencesContext";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ACTION_FILTER_VALUES: Array<"ALL" | AuditAction> = [
  "ALL",
  "INSERT",
  "UPDATE",
  "SOFT_DELETE",
  "DELETE",
];

const ACTION_BADGE_VARIANT: Record<AuditAction, BadgeProps["variant"]> = {
  INSERT: "success",
  UPDATE: "info",
  SOFT_DELETE: "warning",
  DELETE: "destructive",
};

export function AuditView() {
  const { language, t } = usePreferences();
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"ALL" | AuditAction>("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const dateTimeFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(language === "en" ? "en-US" : "pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
    [language]
  );

  const formatTimestamp = (iso: string): string => {
    const date = new Date(iso);
    return Number.isNaN(date.getTime()) ? iso : dateTimeFormatter.format(date);
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await listAuditLogs(50);
      setLogs(items);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t.audit.loadErrorFallback
      );
    } finally {
      setLoading(false);
    }
  }, [t.audit.loadErrorFallback]);

  useEffect(() => {
    void load();
  }, [load]);

  const filteredLogs = useMemo(() => {
    if (filter === "ALL") return logs;
    return logs.filter((entry) => entry.action === filter);
  }, [filter, logs]);

  const activeFilterLabel = t.audit.actions[filter];

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white transition-colors duration-200 hover:border-zinc-300 dark:border-white/[0.08] dark:bg-[#111113] dark:hover:border-white/[0.14]">
        <div className="flex flex-col gap-3 border-b border-zinc-200 px-4 py-3 dark:border-white/[0.08] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {ACTION_FILTER_VALUES.map((actionKey) => {
              const active = filter === actionKey;
              return (
                <button
                  key={actionKey}
                  type="button"
                  onClick={() => setFilter(actionKey)}
                  className={cn(
                    "inline-flex h-7 items-center rounded-md border px-2.5 text-xs font-medium transition-all duration-150 active:scale-[0.98]",
                    active
                      ? "border-zinc-300 bg-white text-zinc-900 shadow-sm dark:border-white/[0.10] dark:bg-white/[0.08] dark:text-zinc-100"
                      : "border-transparent bg-transparent text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.04] dark:hover:text-zinc-200"
                  )}
                >
                  {t.audit.actions[actionKey]}
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center justify-between gap-2.5 sm:justify-end">
            <span className="shrink-0 text-xs text-zinc-500 tabular-nums">
              {loading ? t.common.loading : t.audit.eventCount(filteredLogs.length)}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 shrink-0 px-2.5 text-xs"
              disabled={loading}
              onClick={() => void load()}
            >
              <RefreshCw
                className={cn("h-3 w-3", loading && "animate-spin")}
                strokeWidth={1.75}
                aria-hidden="true"
              />
              {t.common.refresh}
            </Button>
          </div>
        </div>

        {loading && logs.length === 0 ? (
          <div
            role="status"
            className="flex items-center justify-center gap-2.5 px-6 py-10 text-[13px] text-zinc-500 dark:text-zinc-400"
          >
            <Loader2
              className="h-4 w-4 animate-spin text-zinc-600 dark:text-zinc-300"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>{t.audit.loading}</span>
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
                {t.audit.loadErrorTitle}
              </p>
              <p className="max-w-md text-xs text-zinc-500 dark:text-zinc-400">
                {error}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void load()}
            >
              {t.common.tryAgain}
            </Button>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-1.5 px-6 py-10 text-center">
            <History
              className="h-5 w-5 text-zinc-400 dark:text-zinc-500"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <p className="text-[13px] font-medium text-zinc-900 dark:text-zinc-200">
              {t.audit.emptyTitle}
            </p>
            <p className="text-xs text-zinc-500">
              {filter === "ALL"
                ? t.audit.emptyAll
                : t.audit.emptyFiltered(activeFilterLabel)}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-zinc-200/80 dark:divide-white/[0.06]">
            {filteredLogs.map((entry) => {
              const isExpanded = expandedId === entry.id;
              return (
                <li
                  key={entry.id}
                  className="transition-colors hover:bg-zinc-50 dark:hover:bg-white/[0.02]"
                >
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() =>
                      setExpandedId((curr) => (curr === entry.id ? null : entry.id))
                    }
                    className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {isExpanded ? (
                        <ChevronDown
                          className="h-3.5 w-3.5 shrink-0 text-zinc-400 dark:text-zinc-500"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      ) : (
                        <ChevronRight
                          className="h-3.5 w-3.5 shrink-0 text-zinc-400 dark:text-zinc-500"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      )}
                      <Badge variant={ACTION_BADGE_VARIANT[entry.action]}>
                        {t.audit.actions[entry.action]}
                      </Badge>
                      <code className="rounded border border-zinc-200 bg-zinc-100/80 px-1.5 py-0.5 font-mono text-[11px] text-zinc-700 dark:border-white/[0.06] dark:bg-white/[0.03] dark:text-zinc-300">
                        {entry.table_name}
                      </code>
                      <span className="truncate font-mono text-[11px] text-zinc-500">
                        {entry.record_id.slice(0, 8)}
                      </span>
                    </div>

                    <span className="shrink-0 text-[11px] text-zinc-500 tabular-nums">
                      {formatTimestamp(entry.created_at)}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="grid gap-3 border-t border-zinc-200/80 bg-zinc-50/70 px-4 py-3 dark:border-white/[0.06] dark:bg-[#09090b]/60 sm:grid-cols-2">
                      <div>
                        <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                          {t.audit.before} (old_data)
                        </p>
                        <pre className="max-h-48 overflow-auto rounded-md border border-zinc-200 bg-white p-2.5 font-mono text-[11px] text-zinc-600 dark:border-white/[0.06] dark:bg-[#09090b] dark:text-zinc-400">
                          {entry.old_data
                            ? JSON.stringify(entry.old_data, null, 2)
                            : "null"}
                        </pre>
                      </div>
                      <div>
                        <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                          {t.audit.after} (new_data)
                        </p>
                        <pre className="max-h-48 overflow-auto rounded-md border border-zinc-200 bg-white p-2.5 font-mono text-[11px] text-zinc-800 dark:border-white/[0.06] dark:bg-[#09090b] dark:text-zinc-300">
                          {entry.new_data
                            ? JSON.stringify(entry.new_data, null, 2)
                            : "null"}
                        </pre>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
