import { type FormEvent, useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Hash,
  Inbox,
  Loader2,
  Pencil,
  PieChart,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import type {
  ModuleDefinition,
  ModuleField,
  RecordItem,
} from "@/schemas/record.schema";
import { listRecords } from "@/services/supabase";
import { usePreferences } from "@/contexts/PreferencesContext";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

type WidgetType = "number" | "bar" | "donut";

interface DashboardWidget {
  id: string;
  title: string;
  moduleSlug: string;
  type: WidgetType;
  groupBy?: string;
}

interface ChartDatum {
  label: string;
  value: number;
  color: string;
}

interface DashboardViewProps {
  modules: ModuleDefinition[];
  recordCounts: Record<string, number>;
  loadingModules: boolean;
}

const WIDGETS_STORAGE_KEY = "ucrud_dashboard_widgets";

const CHART_PALETTE = [
  "#10b981", // emerald-500
  "#0ea5e9", // sky-500
  "#f59e0b", // amber-500
  "#71717a", // zinc-500
  "#f43f5e", // rose-500
  "#14b8a6", // teal-500
] as const;

function getGroupableFields(module: ModuleDefinition | undefined): ModuleField[] {
  if (!module) return [];
  return module.fields.filter(
    (f) => f.type === "select" || f.type === "text" || f.type === "textarea"
  );
}

function getDefaultGroupField(module: ModuleDefinition | undefined): string {
  if (!module) return "status";
  const statusField = module.fields.find((f) => f.key === "status");
  if (statusField) return statusField.key;
  const firstSelect = module.fields.find((f) => f.type === "select");
  if (firstSelect) return firstSelect.key;
  const firstText = module.fields.find((f) => f.type === "text");
  return firstText?.key ?? module.fields[0]?.key ?? "";
}

function buildDefaultWidgets(
  modules: ModuleDefinition[],
  titles: {
    totalClientes: string;
    totalPedidos: string;
    resumoClientes: string;
    resumoPedidos: string;
  }
): DashboardWidget[] {
  const clientes = modules.find((m) => m.slug === "clientes");
  const pedidos = modules.find((m) => m.slug === "pedidos");
  return [
    {
      id: "default-total-clientes",
      title: titles.totalClientes,
      moduleSlug: "clientes",
      type: "number",
    },
    {
      id: "default-total-pedidos",
      title: titles.totalPedidos,
      moduleSlug: "pedidos",
      type: "number",
    },
    {
      id: "default-resumo-clientes",
      title: titles.resumoClientes,
      moduleSlug: "clientes",
      type: "bar",
      groupBy: getDefaultGroupField(clientes),
    },
    {
      id: "default-resumo-pedidos",
      title: titles.resumoPedidos,
      moduleSlug: "pedidos",
      type: "donut",
      groupBy: getDefaultGroupField(pedidos),
    },
  ];
}

function readStoredWidgets(): DashboardWidget[] | null {
  try {
    const raw = window.localStorage.getItem(WIDGETS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed.filter(
      (item): item is DashboardWidget =>
        item &&
        typeof item === "object" &&
        typeof item.id === "string" &&
        typeof item.title === "string" &&
        typeof item.moduleSlug === "string" &&
        (item.type === "number" || item.type === "bar" || item.type === "donut")
    );
  } catch {
    return null;
  }
}

function saveStoredWidgets(widgets: DashboardWidget[]) {
  try {
    window.localStorage.setItem(WIDGETS_STORAGE_KEY, JSON.stringify(widgets));
  } catch {
    // ignore storage errors
  }
}

function aggregateByField(
  records: RecordItem[],
  fieldKey: string,
  uncategorizedLabel: string,
  othersLabel: string
): ChartDatum[] {
  const counts = new Map<string, number>();

  for (const record of records) {
    const raw = record.data[fieldKey];
    const label =
      raw === null || raw === undefined || String(raw).trim() === ""
        ? uncategorizedLabel
        : String(raw).trim();
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }

  const sorted = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  const MAX_SLICES = 5;

  let entries: Array<[string, number]>;
  if (sorted.length > MAX_SLICES + 1) {
    const top = sorted.slice(0, MAX_SLICES);
    const restSum = sorted
      .slice(MAX_SLICES)
      .reduce((acc, [, count]) => acc + count, 0);
    entries = [...top, [othersLabel, restSum]];
  } else {
    entries = sorted;
  }

  return entries.map(([label, value], index) => ({
    label,
    value,
    color: CHART_PALETTE[index % CHART_PALETTE.length],
  }));
}

function NativeBarChart({ data, total }: { data: ChartDatum[]; total: number }) {
  const maxVal = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="space-y-3 pt-1">
      {data.map((item) => {
        const widthPct = Math.max((item.value / maxVal) * 100, 3);
        const sharePct = total > 0 ? Math.round((item.value / total) * 100) : 0;
        return (
          <div key={item.label} className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="flex min-w-0 items-center gap-2 text-zinc-700 dark:text-zinc-300">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="truncate">{item.label}</span>
              </span>
              <span className="shrink-0 tabular-nums text-zinc-500 dark:text-zinc-400">
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  {item.value}
                </span>{" "}
                <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
                  ({sharePct}%)
                </span>
              </span>
            </div>
            <svg
              viewBox="0 0 100 6"
              preserveAspectRatio="none"
              className="h-1.5 w-full overflow-hidden rounded-full"
              role="img"
              aria-label={`${item.label}: ${item.value} (${sharePct}%)`}
            >
              <rect
                x="0"
                y="0"
                width="100"
                height="6"
                rx="3"
                className="fill-zinc-200/80 dark:fill-white/[0.06]"
              />
              <rect
                x="0"
                y="0"
                width={widthPct}
                height="6"
                rx="3"
                fill={item.color}
                className="transition-all duration-300 ease-out"
              />
            </svg>
          </div>
        );
      })}
    </div>
  );
}

function NativeDonutChart({
  data,
  total,
  totalLabel,
}: {
  data: ChartDatum[];
  total: number;
  totalLabel: string;
}) {
  const size = 148;
  const strokeWidth = 18;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulative = 0;

  return (
    <div className="flex flex-col items-center gap-5 pt-1 sm:flex-row sm:items-center">
      <div className="relative h-[148px] w-[148px] shrink-0">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="h-full w-full -rotate-90"
          role="img"
          aria-label={`${totalLabel}: ${total}`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            className="stroke-zinc-200/80 dark:stroke-white/[0.06]"
          />
          {total > 0 &&
            data.map((slice) => {
              const fraction = slice.value / total;
              const dashLength = Math.max(fraction * circumference, 1.5);
              const dashOffset = -cumulative * circumference;
              cumulative += fraction;
              return (
                <circle
                  key={slice.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={slice.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${dashLength} ${circumference}`}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="butt"
                  className="transition-all duration-300 ease-out"
                />
              );
            })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-semibold tracking-tight tabular-nums text-zinc-900 dark:text-zinc-100">
            {total}
          </span>
          <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            {totalLabel}
          </span>
        </div>
      </div>

      <ul className="w-full min-w-0 flex-1 space-y-2">
        {data.map((slice) => {
          const sharePct =
            total > 0 ? Math.round((slice.value / total) * 100) : 0;
          return (
            <li
              key={slice.label}
              className="flex items-center justify-between gap-2 text-xs"
            >
              <span className="flex min-w-0 items-center gap-2 text-zinc-700 dark:text-zinc-300">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-sm"
                  style={{ backgroundColor: slice.color }}
                />
                <span className="truncate">{slice.label}</span>
              </span>
              <span className="shrink-0 tabular-nums text-zinc-500 dark:text-zinc-400">
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  {slice.value}
                </span>{" "}
                <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
                  {sharePct}%
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

interface WidgetModalProps {
  open: boolean;
  modules: ModuleDefinition[];
  editingWidget: DashboardWidget | null;
  onOpenChange: (open: boolean) => void;
  onSave: (widget: DashboardWidget) => void;
}

function WidgetFormDialog({
  open,
  modules,
  editingWidget,
  onOpenChange,
  onSave,
}: WidgetModalProps) {
  const { t } = usePreferences();
  const [title, setTitle] = useState("");
  const [moduleSlug, setModuleSlug] = useState("");
  const [type, setType] = useState<WidgetType>("number");
  const [groupBy, setGroupBy] = useState("");
  const [error, setError] = useState<string | null>(null);

  const selectedModule = useMemo(
    () => modules.find((m) => m.slug === moduleSlug),
    [modules, moduleSlug]
  );

  const groupableFields = useMemo(
    () => getGroupableFields(selectedModule),
    [selectedModule]
  );

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editingWidget) {
      setTitle(editingWidget.title);
      setModuleSlug(editingWidget.moduleSlug);
      setType(editingWidget.type);
      setGroupBy(editingWidget.groupBy ?? "");
    } else {
      const firstMod = modules[0];
      setTitle("");
      setModuleSlug(firstMod?.slug ?? "");
      setType("number");
      setGroupBy(getDefaultGroupField(firstMod));
    }
  }, [open, editingWidget, modules]);

  useEffect(() => {
    if (!open || type === "number") return;
    if (!groupableFields.some((f) => f.key === groupBy)) {
      setGroupBy(getDefaultGroupField(selectedModule));
    }
  }, [open, type, groupableFields, groupBy, selectedModule]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError(t.dashboard.validationTitleRequired);
      return;
    }
    if (!moduleSlug) {
      setError(t.dashboard.validationModuleRequired);
      return;
    }
    if (type !== "number" && !groupBy) {
      setError(t.dashboard.validationGroupRequired);
      return;
    }

    onSave({
      id: editingWidget?.id ?? `widget-${Date.now()}`,
      title: cleanTitle,
      moduleSlug,
      type,
      ...(type !== "number" ? { groupBy } : {}),
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {editingWidget
              ? t.dashboard.editWidgetTitle
              : t.dashboard.addWidgetTitle}
          </DialogTitle>
          <DialogDescription>{t.dashboard.modalDescription}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-500/25 dark:bg-red-500/10 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="widget-title">{t.dashboard.fieldTitle}</Label>
            <Input
              id="widget-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={t.dashboard.fieldTitlePlaceholder}
            />
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="widget-module">{t.dashboard.fieldModule}</Label>
              <Select value={moduleSlug} onValueChange={setModuleSlug}>
                <SelectTrigger id="widget-module">
                  <SelectValue placeholder={t.dashboard.fieldModule} />
                </SelectTrigger>
                <SelectContent>
                  {modules.map((mod) => (
                    <SelectItem key={mod.id} value={mod.slug}>
                      {mod.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="widget-type">{t.dashboard.fieldType}</Label>
              <Select
                value={type}
                onValueChange={(value) => setType(value as WidgetType)}
              >
                <SelectTrigger id="widget-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="number">
                    {t.dashboard.types.number}
                  </SelectItem>
                  <SelectItem value="bar">{t.dashboard.types.bar}</SelectItem>
                  <SelectItem value="donut">
                    {t.dashboard.types.donut}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {type !== "number" && (
            <div className="space-y-1.5">
              <Label htmlFor="widget-group">{t.dashboard.fieldGroupBy}</Label>
              {groupableFields.length === 0 ? (
                <p className="rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-500 dark:border-white/[0.08] dark:bg-white/[0.02]">
                  {t.dashboard.noGroupFields}
                </p>
              ) : (
                <Select value={groupBy} onValueChange={setGroupBy}>
                  <SelectTrigger id="widget-group">
                    <SelectValue placeholder={t.dashboard.fieldGroupBy} />
                  </SelectTrigger>
                  <SelectContent>
                    {groupableFields.map((field) => (
                      <SelectItem key={field.key} value={field.key}>
                        {field.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          )}

          <DialogFooter className="border-t border-zinc-200/80 pt-4 dark:border-white/[0.06]">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              {t.common.cancel}
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={
                modules.length === 0 ||
                (type !== "number" && groupableFields.length === 0)
              }
            >
              {editingWidget
                ? t.dashboard.saveWidget
                : t.dashboard.createWidget}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function DashboardView({
  modules,
  recordCounts,
  loadingModules,
}: DashboardViewProps) {
  const { t } = usePreferences();

  const [widgets, setWidgets] = useState<DashboardWidget[]>(() => {
    const stored = readStoredWidgets();
    if (stored) return stored;
    const defaults = buildDefaultWidgets([], t.dashboard.defaultTitles);
    saveStoredWidgets(defaults);
    return defaults;
  });

  const [recordsByModuleId, setRecordsByModuleId] = useState<
    Record<string, RecordItem[]>
  >({});
  const [loadingCharts, setLoadingCharts] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingWidget, setEditingWidget] = useState<DashboardWidget | null>(
    null
  );

  const modulesBySlug = useMemo(() => {
    const map = new Map<string, ModuleDefinition>();
    for (const mod of modules) {
      map.set(mod.slug, mod);
    }
    return map;
  }, [modules]);

  const chartModuleIdsKey = useMemo(() => {
    const ids = new Set<string>();
    for (const widget of widgets) {
      if (widget.type === "number") continue;
      const mod = modulesBySlug.get(widget.moduleSlug);
      if (mod) ids.add(mod.id);
    }
    return Array.from(ids).sort().join(",");
  }, [widgets, modulesBySlug]);

  useEffect(() => {
    if (!chartModuleIdsKey) return;
    let cancelled = false;
    const moduleIds = chartModuleIdsKey.split(",");

    const fetchCharts = async () => {
      setLoadingCharts(true);
      const entries = await Promise.all(
        moduleIds.map(async (moduleId) => {
          try {
            const result = await listRecords(moduleId, 1, 200);
            return [moduleId, result.items] as const;
          } catch {
            return null;
          }
        })
      );
      if (cancelled) return;
      setRecordsByModuleId((prev) => {
        const next = { ...prev };
        for (const entry of entries) {
          if (entry) {
            next[entry[0]] = entry[1];
          }
        }
        return next;
      });
      setLoadingCharts(false);
    };

    void fetchCharts();
    return () => {
      cancelled = true;
    };
  }, [chartModuleIdsKey, recordCounts]);

  const persistWidgets = (next: DashboardWidget[]) => {
    setWidgets(next);
    saveStoredWidgets(next);
  };

  const handleSaveWidget = (widget: DashboardWidget) => {
    if (editingWidget) {
      persistWidgets(widgets.map((w) => (w.id === widget.id ? widget : w)));
    } else {
      persistWidgets([...widgets, widget]);
    }
    setEditingWidget(null);
  };

  const handleDeleteWidget = (id: string) => {
    persistWidgets(widgets.filter((w) => w.id !== id));
  };

  const handleRestoreDefaults = () => {
    const defaults = buildDefaultWidgets(modules, t.dashboard.defaultTitles);
    persistWidgets(defaults);
  };

  const numericCount = widgets.filter((w) => w.type === "number").length;

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13px] text-zinc-500 dark:text-zinc-400">
          {t.dashboard.subtitle}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRestoreDefaults}
          >
            <RotateCcw
              className="h-3.5 w-3.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            {t.dashboard.restoreDefault}
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={modules.length === 0}
            onClick={() => {
              setEditingWidget(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            {t.dashboard.addWidget}
          </Button>
        </div>
      </div>

      {widgets.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2.5 rounded-xl border border-zinc-200 bg-white px-6 py-12 text-center dark:border-white/[0.08] dark:bg-[#111113]">
          <BarChart3
            className="h-5 w-5 text-zinc-400 dark:text-zinc-500"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <div className="space-y-0.5">
            <p className="text-[13px] font-medium text-zinc-900 dark:text-zinc-200">
              {t.dashboard.emptyWidgetsTitle}
            </p>
            <p className="text-xs text-zinc-500">
              {t.dashboard.emptyWidgetsDescription}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRestoreDefaults}
          >
            <RotateCcw
              className="h-3.5 w-3.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            {t.dashboard.restoreDefault}
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {widgets.map((widget) => {
            const mod = modulesBySlug.get(widget.moduleSlug);
            const count = mod ? (recordCounts[mod.id] ?? 0) : 0;
            const modRecords = mod ? (recordsByModuleId[mod.id] ?? []) : [];
            const effectiveGroupField =
              widget.groupBy || getDefaultGroupField(mod);
            const fieldMeta = mod?.fields.find(
              (f) => f.key === effectiveGroupField
            );
            const chartData =
              mod && widget.type !== "number"
                ? aggregateByField(
                    modRecords,
                    effectiveGroupField,
                    t.dashboard.uncategorized,
                    t.dashboard.others
                  )
                : [];

            const spanClass =
              widget.type === "number"
                ? numericCount <= 2
                  ? "sm:col-span-1 xl:col-span-2"
                  : "sm:col-span-1 xl:col-span-1"
                : "sm:col-span-2 xl:col-span-2";

            const WidgetIcon =
              widget.type === "number"
                ? Hash
                : widget.type === "bar"
                  ? BarChart3
                  : PieChart;

            return (
              <article
                key={widget.id}
                className={cn(
                  "group/widget flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-5 transition-colors duration-200 hover:border-zinc-300 dark:border-white/[0.08] dark:bg-[#111113] dark:hover:border-white/[0.14]",
                  spanClass
                )}
              >
                <div className="mb-3 flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-zinc-50 text-zinc-500 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-zinc-400">
                      <WidgetIcon
                        className="h-3.5 w-3.5"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate text-[13px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                        {widget.title}
                      </h2>
                      <p className="truncate text-[11px] text-zinc-500">
                        {mod
                          ? widget.type !== "number" && fieldMeta
                            ? `${mod.name} · ${t.dashboard.groupedBy(fieldMeta.label)}`
                            : mod.name
                          : widget.moduleSlug}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-0.5 opacity-60 transition-opacity duration-150 focus-within:opacity-100 sm:opacity-0 sm:group-hover/widget:opacity-100">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
                      aria-label={t.dashboard.editWidgetAria(widget.title)}
                      title={t.common.edit}
                      onClick={() => {
                        setEditingWidget(widget);
                        setModalOpen(true);
                      }}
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
                      className="h-7 w-7 text-zinc-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/15 dark:hover:text-red-300"
                      aria-label={t.dashboard.deleteWidgetAria(widget.title)}
                      title={t.common.delete}
                      onClick={() => handleDeleteWidget(widget.id)}
                    >
                      <Trash2
                        className="h-3.5 w-3.5"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </Button>
                  </div>
                </div>

                {loadingModules && !mod ? (
                  <div className="flex items-center gap-2 py-4 text-xs text-zinc-500">
                    <Loader2
                      className="h-3.5 w-3.5 animate-spin"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>{t.common.loading}</span>
                  </div>
                ) : !mod ? (
                  <div className="flex items-center gap-2 rounded-lg border border-dashed border-zinc-200 bg-zinc-50/70 px-3 py-4 text-xs text-zinc-500 dark:border-white/[0.08] dark:bg-white/[0.02]">
                    <Inbox
                      className="h-4 w-4 shrink-0 text-zinc-400 dark:text-zinc-500"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>{t.dashboard.moduleMissing}</span>
                  </div>
                ) : widget.type === "number" ? (
                  <div className="pt-1">
                    <p className="text-3xl font-semibold tracking-tight tabular-nums text-zinc-900 dark:text-zinc-100">
                      {count}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      {t.dashboard.activeRecords}
                    </p>
                  </div>
                ) : loadingCharts && modRecords.length === 0 ? (
                  <div className="flex items-center gap-2 py-8 text-xs text-zinc-500">
                    <Loader2
                      className="h-3.5 w-3.5 animate-spin"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>{t.common.loading}</span>
                  </div>
                ) : modRecords.length === 0 ? (
                  <div className="flex items-center gap-2 rounded-lg border border-dashed border-zinc-200 bg-zinc-50/70 px-3 py-6 text-xs text-zinc-500 dark:border-white/[0.08] dark:bg-white/[0.02]">
                    <Inbox
                      className="h-4 w-4 shrink-0 text-zinc-400 dark:text-zinc-500"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>{t.dashboard.emptyRecords}</span>
                  </div>
                ) : widget.type === "bar" ? (
                  <NativeBarChart data={chartData} total={modRecords.length} />
                ) : (
                  <NativeDonutChart
                    data={chartData}
                    total={modRecords.length}
                    totalLabel={t.dashboard.total}
                  />
                )}
              </article>
            );
          })}
        </div>
      )}

      <WidgetFormDialog
        open={modalOpen}
        modules={modules}
        editingWidget={editingWidget}
        onOpenChange={(open) => {
          setModalOpen(open);
          if (!open) setEditingWidget(null);
        }}
        onSave={handleSaveWidget}
      />
    </div>
  );
}
