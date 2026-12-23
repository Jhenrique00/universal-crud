import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  ClipboardList,
  Database,
  History,
  LayoutDashboard,
  Lock,
  LogOut,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings,
  Sun,
  Trash2,
  Users,
  X,
} from "lucide-react";
import type { ModuleDefinition } from "@/schemas/record.schema";
import { usePreferences } from "@/contexts/PreferencesContext";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export type AppActiveView =
  | "dashboard"
  | "module"
  | "guide"
  | "audit"
  | "account"
  | "settings";

interface SidebarProps {
  modules: ModuleDefinition[];
  activeView: AppActiveView;
  activeModuleId: string | null;
  recordCounts: Record<string, number>;
  loading: boolean;
  collapsed: boolean;
  mobileOpen: boolean;
  username: string;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onSelectModule: (moduleId: string) => void;
  onSelectView: (view: Exclude<AppActiveView, "module">) => void;
  onOpenNewModule: () => void;
  onRequestDeleteModule: (module: ModuleDefinition) => void;
  onLogout: () => void;
}

const DYNAMIC_DOT_COLORS = [
  "bg-emerald-500 dark:bg-emerald-400/80",
  "bg-sky-500 dark:bg-sky-400/80",
  "bg-amber-500 dark:bg-amber-400/80",
  "bg-rose-500 dark:bg-rose-400/80",
  "bg-teal-500 dark:bg-teal-400/80",
] as const;

function getDotColor(slug: string): string {
  let hash = 0;
  for (let i = 0; i < slug.length; i += 1) {
    hash = (hash * 31 + slug.charCodeAt(i)) >>> 0;
  }
  return DYNAMIC_DOT_COLORS[hash % DYNAMIC_DOT_COLORS.length];
}

function CoreModuleIcon({
  slug,
  active,
}: {
  slug: string;
  active: boolean;
}) {
  const cls = cn(
    "h-4 w-4 shrink-0 transition-colors duration-200",
    active
      ? "text-zinc-900 dark:text-white"
      : "text-zinc-400 group-hover/item:text-zinc-700 dark:text-zinc-500 dark:group-hover/item:text-zinc-300"
  );
  if (slug === "clientes") {
    return <Users className={cls} strokeWidth={1.75} aria-hidden="true" />;
  }
  return (
    <ClipboardList className={cls} strokeWidth={1.75} aria-hidden="true" />
  );
}

const ACTIVE_ITEM_CLS =
  "border-zinc-200/90 bg-zinc-100 text-zinc-900 shadow-sm dark:border-white/[0.08] dark:bg-white/[0.08] dark:text-zinc-100";
const INACTIVE_ITEM_CLS =
  "border-transparent text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.03] dark:hover:text-zinc-200";
const ACTIVE_BAR_CLS =
  "animate-pill-enter absolute -left-[1px] top-1.5 bottom-1.5 w-[2px] rounded-full bg-zinc-900 dark:bg-zinc-100";

export function Sidebar({
  modules,
  activeView,
  activeModuleId,
  recordCounts,
  loading,
  collapsed,
  mobileOpen,
  username,
  onToggleCollapse,
  onCloseMobile,
  onSelectModule,
  onSelectView,
  onOpenNewModule,
  onRequestDeleteModule,
  onLogout,
}: SidebarProps) {
  const { language, toggleLanguage, theme, toggleTheme, t } = usePreferences();
  const [query, setQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const pendingFocusRef = useRef(false);

  const isMac = useMemo(
    () =>
      typeof navigator !== "undefined" &&
      /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent),
    []
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (collapsed) {
          pendingFocusRef.current = true;
          onToggleCollapse();
        } else {
          searchInputRef.current?.focus();
          searchInputRef.current?.select();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [collapsed, onToggleCollapse]);

  useEffect(() => {
    if (!collapsed && pendingFocusRef.current) {
      pendingFocusRef.current = false;
      window.setTimeout(() => {
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }, 60);
    }
  }, [collapsed]);

  const normalizedQuery = query.trim().toLowerCase();

  const coreModules = useMemo(
    () =>
      modules.filter(
        (mod) =>
          mod.is_core &&
          (!normalizedQuery ||
            mod.name.toLowerCase().includes(normalizedQuery) ||
            mod.slug.toLowerCase().includes(normalizedQuery))
      ),
    [modules, normalizedQuery]
  );

  const dynamicModules = useMemo(
    () =>
      modules.filter(
        (mod) =>
          !mod.is_core &&
          (!normalizedQuery ||
            mod.name.toLowerCase().includes(normalizedQuery) ||
            mod.slug.toLowerCase().includes(normalizedQuery))
      ),
    [modules, normalizedQuery]
  );

  const handleSelectModule = (moduleId: string) => {
    onSelectModule(moduleId);
    onCloseMobile();
  };

  const handleSelectSystemView = (view: Exclude<AppActiveView, "module">) => {
    onSelectView(view);
    onCloseMobile();
  };

  const initials = (username || "A").slice(0, 2).toUpperCase();

  return (
    <>
      {mobileOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-30 bg-black/30 backdrop-blur-[2px] dark:bg-black/60 md:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        aria-label={t.sidebar.navLabel}
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex flex-col border-r border-zinc-200 bg-white transition-all duration-200 ease-out dark:border-white/[0.08] dark:bg-[#111113] md:static md:translate-x-0",
          collapsed ? "md:w-[68px]" : "md:w-64",
          "w-64",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Header */}
        <div
          className={cn(
            "flex h-14 items-center border-b border-zinc-200 px-3 dark:border-white/[0.08]",
            collapsed ? "md:justify-center md:px-2" : "justify-between"
          )}
        >
          <div
            className={cn(
              "flex min-w-0 items-center gap-2.5",
              collapsed && "md:hidden"
            )}
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-zinc-100 text-zinc-900 shadow-sm dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-white">
              <Database
                className="h-3.5 w-3.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </div>
            <p className="truncate text-[13px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              {t.sidebar.brand}
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? t.sidebar.expand : t.sidebar.collapse}
            title={collapsed ? t.sidebar.expand : t.sidebar.collapse}
            className="hidden h-7 w-7 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400 dark:text-zinc-500 dark:hover:bg-white/[0.06] dark:hover:text-zinc-200 md:inline-flex"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <PanelLeftClose className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7 md:hidden"
            aria-label={t.sidebar.closeMenu}
            onClick={onCloseMobile}
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </Button>
        </div>

        {/* Quick Search */}
        <div className={cn("px-2.5 pt-3", collapsed && "md:px-2")}>
          {collapsed ? (
            <button
              type="button"
              onClick={() => {
                pendingFocusRef.current = true;
                onToggleCollapse();
              }}
              aria-label={t.sidebar.searchAria}
              title={t.sidebar.searchAria}
              className="hidden h-8 w-full items-center justify-center rounded-md border border-zinc-200 bg-zinc-50 text-zinc-500 transition-colors hover:border-zinc-300 hover:text-zinc-800 dark:border-white/[0.08] dark:bg-[#09090b] dark:text-zinc-400 dark:hover:border-white/[0.14] dark:hover:text-zinc-200 md:flex"
            >
              <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          ) : null}

          <div
            className={cn(
              "relative flex items-center",
              collapsed && "md:hidden"
            )}
          >
            <Search
              className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t.sidebar.searchPlaceholder}
              aria-label={t.sidebar.searchAria}
              className="h-8 w-full rounded-md border border-zinc-200 bg-zinc-50 pl-8 pr-12 text-xs text-zinc-900 placeholder:text-zinc-400 transition-colors hover:border-zinc-300 focus:border-zinc-400 focus:bg-white focus:outline-none dark:border-white/[0.08] dark:bg-[#09090b] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:hover:border-white/[0.14] dark:focus:border-white/[0.2]"
            />
            {query ? (
              <button
                type="button"
                aria-label={t.sidebar.clearSearchAria}
                onClick={() => setQuery("")}
                className="absolute right-2 rounded p-0.5 text-zinc-400 hover:text-zinc-800 dark:text-zinc-500 dark:hover:text-zinc-200"
              >
                <X className="h-3 w-3" strokeWidth={1.75} />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-1.5 rounded border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[10px] leading-none text-zinc-500 dark:border-white/[0.08] dark:bg-white/[0.04]">
                {isMac ? "⌘K" : "Ctrl K"}
              </kbd>
            )}
          </div>
        </div>

        {/* Navigation Groups */}
        <div className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4">
          <div className="-mb-1">
            <button
              type="button"
              onClick={() => handleSelectSystemView("dashboard")}
              aria-current={activeView === "dashboard" ? "page" : undefined}
              title={collapsed ? t.sidebar.dashboard : undefined}
              className={cn(
                "group/sys relative flex h-8 w-full items-center gap-2.5 rounded-md border px-2.5 text-left text-[13px] font-medium transition-all duration-200 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400/70",
                collapsed && "md:justify-center md:px-0",
                activeView === "dashboard" ? ACTIVE_ITEM_CLS : INACTIVE_ITEM_CLS
              )}
            >
              {activeView === "dashboard" && (
                <span aria-hidden="true" className={ACTIVE_BAR_CLS} />
              )}
              <LayoutDashboard
                className={cn(
                  "h-4 w-4 shrink-0 transition-colors",
                  activeView === "dashboard"
                    ? "text-zinc-900 dark:text-white"
                    : "text-zinc-400 group-hover/sys:text-zinc-700 dark:text-zinc-500 dark:group-hover/sys:text-zinc-300"
                )}
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className={cn("truncate", collapsed && "md:hidden")}>
                {t.sidebar.dashboard}
              </span>
            </button>
          </div>

          <section aria-labelledby="sidebar-core-heading">
            <h2
              id="sidebar-core-heading"
              className={cn(
                "mb-1.5 px-2.5 text-[10px] font-medium uppercase tracking-widest text-zinc-400 dark:text-zinc-500",
                collapsed && "md:sr-only"
              )}
            >
              {t.sidebar.coreHeading}
            </h2>
            {loading && coreModules.length === 0 ? (
              <p
                className={cn(
                  "px-2.5 py-1 text-xs text-zinc-500",
                  collapsed && "md:hidden"
                )}
              >
                {t.common.loading}
              </p>
            ) : coreModules.length === 0 ? (
              <p
                className={cn(
                  "px-2.5 py-1 text-xs text-zinc-500",
                  collapsed && "md:hidden"
                )}
              >
                {normalizedQuery ? t.sidebar.noResults : t.sidebar.coreEmpty}
              </p>
            ) : (
              <ul className="space-y-0.5">
                {coreModules.map((mod) => {
                  const isActive =
                    activeView === "module" && mod.id === activeModuleId;
                  const count = recordCounts[mod.id];
                  return (
                    <li key={mod.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectModule(mod.id)}
                        aria-current={isActive ? "page" : undefined}
                        title={collapsed ? mod.name : undefined}
                        className={cn(
                          "group/item relative flex h-8 w-full items-center rounded-md border text-left text-[13px] font-medium transition-all duration-200 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400/70",
                          collapsed
                            ? "md:justify-center md:px-0 px-2.5 justify-between"
                            : "justify-between px-2.5",
                          isActive ? ACTIVE_ITEM_CLS : INACTIVE_ITEM_CLS
                        )}
                      >
                        {isActive && (
                          <span aria-hidden="true" className={ACTIVE_BAR_CLS} />
                        )}
                        <span className="flex min-w-0 items-center gap-2.5">
                          <CoreModuleIcon slug={mod.slug} active={isActive} />
                          <span
                            className={cn("truncate", collapsed && "md:hidden")}
                          >
                            {mod.name}
                          </span>
                        </span>
                        <span
                          className={cn(
                            "flex shrink-0 items-center gap-1.5",
                            collapsed && "md:hidden"
                          )}
                        >
                          <Lock
                            className="h-3 w-3 text-zinc-400 opacity-0 transition-opacity duration-150 group-hover/item:opacity-100 dark:text-zinc-600"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          {typeof count === "number" && (
                            <span
                              className={cn(
                                "text-[11px] tabular-nums",
                                isActive
                                  ? "text-zinc-600 dark:text-zinc-300"
                                  : "text-zinc-400 dark:text-zinc-500"
                              )}
                            >
                              {count}
                            </span>
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section aria-labelledby="sidebar-dynamic-heading">
            <div
              className={cn(
                "mb-1.5 flex items-center px-2.5",
                collapsed && "md:justify-center md:px-0"
              )}
            >
              <h2
                id="sidebar-dynamic-heading"
                className={cn(
                  "text-[10px] font-medium uppercase tracking-widest text-zinc-400 dark:text-zinc-500",
                  collapsed && "md:sr-only"
                )}
              >
                {t.sidebar.dynamicHeading}
              </h2>
            </div>

            {dynamicModules.length === 0 ? (
              <p
                className={cn(
                  "px-2.5 py-1 text-xs leading-relaxed text-zinc-500",
                  collapsed && "md:hidden"
                )}
              >
                {normalizedQuery
                  ? t.sidebar.dynamicNoResults
                  : t.sidebar.dynamicEmpty}
              </p>
            ) : (
              <ul className="space-y-0.5">
                {dynamicModules.map((mod) => {
                  const isActive =
                    activeView === "module" && mod.id === activeModuleId;
                  const count = recordCounts[mod.id];
                  const dotColor = getDotColor(mod.slug);
                  return (
                    <li
                      key={mod.id}
                      className="group/dyn relative flex items-center"
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectModule(mod.id)}
                        aria-current={isActive ? "page" : undefined}
                        title={collapsed ? mod.name : undefined}
                        className={cn(
                          "relative flex h-8 w-full items-center rounded-md border text-left text-[13px] font-medium transition-all duration-200 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400/70",
                          collapsed
                            ? "md:justify-center md:px-0 justify-between px-2.5"
                            : "justify-between pl-2.5 pr-2",
                          isActive ? ACTIVE_ITEM_CLS : INACTIVE_ITEM_CLS
                        )}
                      >
                        {isActive && (
                          <span aria-hidden="true" className={ACTIVE_BAR_CLS} />
                        )}
                        <span className="flex min-w-0 items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className={cn(
                              "h-1.5 w-1.5 shrink-0 rounded-full transition-transform duration-200",
                              dotColor,
                              isActive && "scale-125"
                            )}
                          />
                          <span
                            className={cn("truncate", collapsed && "md:hidden")}
                          >
                            {mod.name}
                          </span>
                        </span>
                        <span
                          className={cn(
                            "flex shrink-0 items-center gap-1 transition-opacity duration-150 group-hover/dyn:pr-6",
                            collapsed && "md:hidden"
                          )}
                        >
                          {typeof count === "number" && (
                            <span
                              className={cn(
                                "text-[11px] tabular-nums",
                                isActive
                                  ? "text-zinc-600 dark:text-zinc-300"
                                  : "text-zinc-400 dark:text-zinc-500"
                              )}
                            >
                              {count}
                            </span>
                          )}
                        </span>
                      </button>

                      <button
                        type="button"
                        aria-label={t.sidebar.deleteModuleAria(mod.name)}
                        title={t.sidebar.deleteModuleAria(mod.name)}
                        onClick={() => onRequestDeleteModule(mod)}
                        className={cn(
                          "absolute right-1 inline-flex h-6 w-6 items-center justify-center rounded text-zinc-400 opacity-0 transition-all duration-150 hover:bg-red-50 hover:text-red-600 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-red-400/60 group-hover/dyn:opacity-100 dark:text-zinc-500 dark:hover:bg-red-500/15 dark:hover:text-red-300",
                          collapsed && "md:hidden"
                        )}
                      >
                        <Trash2
                          className="h-3.5 w-3.5"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                onOpenNewModule();
              }}
              aria-label={t.sidebar.newModule}
              title={collapsed ? t.sidebar.newModule : undefined}
              className={cn(
                "mt-2 flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-zinc-300 text-xs font-medium text-zinc-500 transition-all duration-200 hover:border-zinc-400 hover:bg-zinc-50 hover:text-zinc-900 active:scale-[0.98] dark:border-white/[0.1] dark:text-zinc-400 dark:hover:border-white/[0.2] dark:hover:bg-white/[0.03] dark:hover:text-zinc-200",
                collapsed && "md:px-0"
              )}
            >
              <Plus className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span className={cn("truncate", collapsed && "md:hidden")}>
                {t.sidebar.newModule}
              </span>
            </button>
          </section>
        </div>

        {/* Footer System Section */}
        <div className="border-t border-zinc-200 px-2.5 py-3 dark:border-white/[0.08]">
          <div
            className={cn(
              "mb-1.5 flex items-center justify-between px-2.5",
              collapsed && "md:flex-col md:gap-1 md:px-0"
            )}
          >
            <h2
              className={cn(
                "text-[10px] font-medium uppercase tracking-widest text-zinc-400 dark:text-zinc-500",
                collapsed && "md:sr-only"
              )}
            >
              {t.sidebar.systemHeading}
            </h2>

            <div
              className={cn(
                "flex items-center gap-1",
                collapsed && "md:flex-col"
              )}
            >
              <button
                type="button"
                onClick={toggleLanguage}
                aria-label={t.sidebar.switchLanguageAria}
                title={language === "pt-BR" ? "Switch to English" : "Mudar para Português"}
                className="inline-flex h-5 items-center justify-center rounded border border-zinc-200 bg-zinc-50 px-1.5 font-mono text-[10px] font-medium text-zinc-600 transition-colors hover:border-zinc-300 hover:text-zinc-900 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-zinc-400 dark:hover:border-white/[0.16] dark:hover:text-zinc-100"
              >
                {language === "pt-BR" ? "PT" : "EN"}
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  theme === "dark"
                    ? t.sidebar.switchToLight
                    : t.sidebar.switchToDark
                }
                title={
                  theme === "dark"
                    ? t.sidebar.switchToLight
                    : t.sidebar.switchToDark
                }
                className="inline-flex h-5 w-5 items-center justify-center rounded border border-zinc-200 bg-zinc-50 text-zinc-600 transition-colors hover:border-zinc-300 hover:text-zinc-900 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-zinc-400 dark:hover:border-white/[0.16] dark:hover:text-zinc-100"
              >
                {theme === "dark" ? (
                  <Sun className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <Moon className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <ul className="space-y-0.5">
            <li>
              <button
                type="button"
                onClick={() => handleSelectSystemView("guide")}
                aria-current={activeView === "guide" ? "page" : undefined}
                title={collapsed ? t.sidebar.guide : undefined}
                className={cn(
                  "group/sys relative flex h-8 w-full items-center gap-2.5 rounded-md border px-2.5 text-left text-[13px] font-medium transition-all duration-200 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400/70",
                  collapsed && "md:justify-center md:px-0",
                  activeView === "guide" ? ACTIVE_ITEM_CLS : INACTIVE_ITEM_CLS
                )}
              >
                {activeView === "guide" && (
                  <span aria-hidden="true" className={ACTIVE_BAR_CLS} />
                )}
                <BookOpen
                  className={cn(
                    "h-4 w-4 shrink-0 transition-colors",
                    activeView === "guide"
                      ? "text-zinc-900 dark:text-white"
                      : "text-zinc-400 group-hover/sys:text-zinc-700 dark:text-zinc-500 dark:group-hover/sys:text-zinc-300"
                  )}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className={cn("truncate", collapsed && "md:hidden")}>
                  {t.sidebar.guide}
                </span>
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={() => handleSelectSystemView("audit")}
                aria-current={activeView === "audit" ? "page" : undefined}
                title={collapsed ? t.sidebar.audit : undefined}
                className={cn(
                  "group/sys relative flex h-8 w-full items-center gap-2.5 rounded-md border px-2.5 text-left text-[13px] font-medium transition-all duration-200 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400/70",
                  collapsed && "md:justify-center md:px-0",
                  activeView === "audit" ? ACTIVE_ITEM_CLS : INACTIVE_ITEM_CLS
                )}
              >
                {activeView === "audit" && (
                  <span aria-hidden="true" className={ACTIVE_BAR_CLS} />
                )}
                <History
                  className={cn(
                    "h-4 w-4 shrink-0 transition-colors",
                    activeView === "audit"
                      ? "text-zinc-900 dark:text-white"
                      : "text-zinc-400 group-hover/sys:text-zinc-700 dark:text-zinc-500 dark:group-hover/sys:text-zinc-300"
                  )}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className={cn("truncate", collapsed && "md:hidden")}>
                  {t.sidebar.audit}
                </span>
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={() => handleSelectSystemView("settings")}
                aria-current={activeView === "settings" ? "page" : undefined}
                title={collapsed ? t.sidebar.settings : undefined}
                className={cn(
                  "group/sys relative flex h-8 w-full items-center gap-2.5 rounded-md border px-2.5 text-left text-[13px] font-medium transition-all duration-200 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400/70",
                  collapsed && "md:justify-center md:px-0",
                  activeView === "settings" ? ACTIVE_ITEM_CLS : INACTIVE_ITEM_CLS
                )}
              >
                {activeView === "settings" && (
                  <span aria-hidden="true" className={ACTIVE_BAR_CLS} />
                )}
                <Settings
                  className={cn(
                    "h-4 w-4 shrink-0 transition-colors",
                    activeView === "settings"
                      ? "text-zinc-900 dark:text-white"
                      : "text-zinc-400 group-hover/sys:text-zinc-700 dark:text-zinc-500 dark:group-hover/sys:text-zinc-300"
                  )}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className={cn("truncate", collapsed && "md:hidden")}>
                  {t.sidebar.settings}
                </span>
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={() => handleSelectSystemView("account")}
                aria-current={activeView === "account" ? "page" : undefined}
                title={collapsed ? `${t.sidebar.account} (${username})` : undefined}
                className={cn(
                  "group/sys relative flex h-8 w-full items-center gap-2.5 rounded-md border px-2.5 text-left text-[13px] font-medium transition-all duration-200 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400/70",
                  collapsed && "md:justify-center md:px-0",
                  activeView === "account" ? ACTIVE_ITEM_CLS : INACTIVE_ITEM_CLS
                )}
              >
                {activeView === "account" && (
                  <span aria-hidden="true" className={ACTIVE_BAR_CLS} />
                )}
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[9px] font-semibold tracking-wider transition-colors",
                    activeView === "account"
                      ? "border-zinc-300 bg-white text-zinc-900 dark:border-white/[0.2] dark:bg-white/[0.12] dark:text-white"
                      : "border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-white/[0.1] dark:bg-white/[0.05] dark:text-zinc-300"
                  )}
                >
                  {initials}
                </span>
                <span
                  className={cn(
                    "flex min-w-0 flex-1 items-center justify-between gap-2",
                    collapsed && "md:hidden"
                  )}
                >
                  <span className="truncate">{t.sidebar.account}</span>
                  <span className="truncate text-[11px] font-normal text-zinc-400 dark:text-zinc-500">
                    {username}
                  </span>
                </span>
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={onLogout}
                title={collapsed ? t.sidebar.logout : undefined}
                className={cn(
                  "flex h-8 w-full items-center gap-2.5 rounded-md border border-transparent px-2.5 text-left text-[13px] font-medium text-zinc-600 transition-all duration-200 ease-out hover:bg-red-50 hover:text-red-600 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-red-400/60 dark:text-zinc-400 dark:hover:bg-red-500/[0.08] dark:hover:text-red-300",
                  collapsed && "md:justify-center md:px-0"
                )}
              >
                <LogOut
                  className="h-4 w-4 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className={cn("truncate", collapsed && "md:hidden")}>
                  {t.sidebar.logout}
                </span>
              </button>
            </li>
          </ul>
        </div>
      </aside>
    </>
  );
}
