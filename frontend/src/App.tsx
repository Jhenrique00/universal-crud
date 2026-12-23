import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Menu,
  Plus,
  X,
} from "lucide-react";
import {
  deriveSlotKey,
  type CreateModuleInput,
  type ModuleDefinition,
  type RecordData,
  type RecordItem,
} from "@/schemas/record.schema";
import {
  countActiveRecords,
  createModule,
  createRecord,
  deleteModule,
  deleteRecord,
  isSupabaseConfigured,
  listModules,
  listRecords,
  PAGE_SIZE,
  SlotConflictError,
  updateRecord,
} from "@/services/supabase";
import { usePreferences } from "@/contexts/PreferencesContext";
import { AccountView, type UserProfile } from "@/components/AccountView";
import { AuditView } from "@/components/AuditView";
import { DashboardView } from "@/components/DashboardView";
import { DataTable } from "@/components/DataTable";
import { DeleteDialog } from "@/components/DeleteDialog";
import { FormDialog } from "@/components/FormDialog";
import { GuideView } from "@/components/GuideView";
import { LoginScreen } from "@/components/LoginScreen";
import { NewModuleDialog } from "@/components/NewModuleDialog";
import {
  SettingsView,
  type WorkspaceSettings,
} from "@/components/SettingsView";
import { type AppActiveView, Sidebar } from "@/components/Sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface FeedbackBanner {
  type: "success" | "error";
  message: string;
}

const SESSION_KEY = "universal_crud_session";
const PROFILE_KEY = "universal_crud_profile";
const SETTINGS_KEY = "universal_crud_settings";

const DEFAULT_SETTINGS: WorkspaceSettings = {
  compactTable: false,
  sidebarCollapsed: false,
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const { t } = usePreferences();

  const [sessionUser, setSessionUser] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(SESSION_KEY);
    } catch {
      return null;
    }
  });

  const [profile, setProfile] = useState<UserProfile>(() =>
    readStorage<UserProfile>(PROFILE_KEY, {
      username: "admin",
      displayName: "admin",
      email: "",
    })
  );

  const [settings, setSettings] = useState<WorkspaceSettings>(() =>
    readStorage<WorkspaceSettings>(SETTINGS_KEY, DEFAULT_SETTINGS)
  );

  const [activeView, setActiveView] = useState<AppActiveView>("dashboard");
  const [modules, setModules] = useState<ModuleDefinition[]>([]);
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null);
  const [recordCounts, setRecordCounts] = useState<Record<string, number>>({});
  const [modulesLoading, setModulesLoading] = useState(true);
  const [modulesError, setModulesError] = useState<string | null>(null);

  const [records, setRecords] = useState<RecordItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [recordsError, setRecordsError] = useState<string | null>(null);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackBanner | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<RecordItem | null>(null);
  const [savingRecord, setSavingRecord] = useState(false);

  const [newModuleOpen, setNewModuleOpen] = useState(false);
  const [savingModule, setSavingModule] = useState(false);

  const [recordToDelete, setRecordToDelete] = useState<RecordItem | null>(null);
  const [moduleToDelete, setModuleToDelete] =
    useState<ModuleDefinition | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const activeModule =
    modules.find((mod) => mod.id === activeModuleId) ?? null;

  const coreCount = useMemo(
    () => modules.filter((mod) => mod.is_core).length,
    [modules]
  );
  const dynamicCount = modules.length - coreCount;
  const totalRecordsCount = useMemo(
    () => Object.values(recordCounts).reduce((sum, n) => sum + n, 0),
    [recordCounts]
  );

  const showFeedback = useCallback(
    (type: FeedbackBanner["type"], message: string) => {
      setFeedback({ type, message });
    },
    []
  );

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 5000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const handleLogin = (username: string) => {
    setSessionUser(username);
    setProfile((prev) => {
      const next: UserProfile = {
        username,
        displayName:
          prev.username === username ? prev.displayName : username,
        email: prev.username === username ? prev.email : "",
      };
      try {
        window.localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
    try {
      window.localStorage.setItem(SESSION_KEY, username);
    } catch {
      // ignore storage errors
    }
    setActiveView("dashboard");
  };

  const handleLogout = () => {
    setSessionUser(null);
    setMobileMenuOpen(false);
    setFeedback(null);
    try {
      window.localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore storage errors
    }
  };

  const handleSaveProfile = (next: UserProfile) => {
    setProfile(next);
    try {
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    showFeedback("success", t.account.profileUpdatedToast);
  };

  const handleUpdateSettings = (patch: Partial<WorkspaceSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      try {
        window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handleResetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    try {
      window.localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify(DEFAULT_SETTINGS)
      );
    } catch {
      // ignore storage errors
    }
    showFeedback("success", t.settings.resetToast);
  };

  const refreshCounts = useCallback(async (list: ModuleDefinition[]) => {
    if (!isSupabaseConfigured || list.length === 0) return;
    const entries = await Promise.all(
      list.map(async (mod) => {
        try {
          const count = await countActiveRecords(mod.id);
          return [mod.id, count] as const;
        } catch {
          return null;
        }
      })
    );
    setRecordCounts((prev) => {
      const next = { ...prev };
      for (const entry of entries) {
        if (entry) {
          next[entry[0]] = entry[1];
        }
      }
      return next;
    });
  }, []);

  const loadModules = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    setModulesLoading(true);
    setModulesError(null);
    try {
      const fetched = await listModules();
      setModules(fetched);
      setActiveModuleId((current) => {
        if (current && fetched.some((mod) => mod.id === current)) {
          return current;
        }
        return fetched[0]?.id ?? null;
      });
      void refreshCounts(fetched);
    } catch (err) {
      setModulesError(
        err instanceof Error ? err.message : t.dialogs.modulesErrorTitle
      );
    } finally {
      setModulesLoading(false);
    }
  }, [refreshCounts, t.dialogs.modulesErrorTitle]);

  const loadRecords = useCallback(
    async (moduleId: string, targetPage: number) => {
      if (!isSupabaseConfigured) return;
      setRecordsLoading(true);
      setRecordsError(null);
      try {
        const result = await listRecords(moduleId, targetPage, PAGE_SIZE);
        setRecords(result.items);
        setTotalCount(result.totalCount);
        setRecordCounts((prev) => ({ ...prev, [moduleId]: result.totalCount }));
      } catch (err) {
        setRecords([]);
        setTotalCount(0);
        setRecordsError(
          err instanceof Error ? err.message : t.table.loadErrorTitle
        );
      } finally {
        setRecordsLoading(false);
      }
    },
    [t.table.loadErrorTitle]
  );

  useEffect(() => {
    if (!isSupabaseConfigured || !sessionUser) {
      setModulesLoading(false);
      return;
    }
    void loadModules();
  }, [loadModules, sessionUser]);

  useEffect(() => {
    if (!activeModuleId || !isSupabaseConfigured || !sessionUser) {
      setRecords([]);
      setTotalCount(0);
      return;
    }
    void loadRecords(activeModuleId, page);
  }, [activeModuleId, loadRecords, page, sessionUser]);

  if (!isSupabaseConfigured) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f9fb] p-6 dark:bg-[#09090b]">
        <section className="animate-view-enter w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 dark:border-white/[0.08] dark:bg-[#111113]">
          <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-100 text-zinc-800 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-zinc-200">
            <Database className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <h1 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            {t.dialogs.setupTitle}
          </h1>
          <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400">
            {t.dialogs.setupDescription1}{" "}
            <code className="rounded border border-zinc-200 bg-zinc-100 px-1 py-0.5 font-mono text-xs text-zinc-800 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-zinc-200">
              .env
            </code>{" "}
            {t.dialogs.setupDescription2}{" "}
            <code className="rounded border border-zinc-200 bg-zinc-100 px-1 py-0.5 font-mono text-xs text-zinc-800 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-zinc-200">
              universal-crud/
            </code>{" "}
            {t.dialogs.setupDescription3}{" "}
            <code className="rounded border border-zinc-200 bg-zinc-100 px-1 py-0.5 font-mono text-xs text-zinc-800 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-zinc-200">
              .env.example
            </code>
            :
          </p>
          <pre className="mt-4 overflow-x-auto rounded-lg border border-zinc-200 bg-zinc-50 p-3.5 font-mono text-xs text-zinc-700 dark:border-white/[0.08] dark:bg-[#09090b] dark:text-zinc-300">
{`VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anon`}
          </pre>
          <p className="mt-3.5 text-xs text-zinc-500">
            {t.dialogs.setupFooter1}{" "}
            <code className="rounded bg-zinc-100 px-1 py-0.5 font-mono text-zinc-800 dark:bg-white/[0.04] dark:text-zinc-300">
              supabase/schema.sql
            </code>{" "}
            {t.dialogs.setupFooter2}
          </p>
        </section>
      </main>
    );
  }

  if (!sessionUser) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  const handleSaveRecord = async (payload: RecordData) => {
    if (!activeModule) return;
    setSavingRecord(true);
    const slotKey = deriveSlotKey(activeModule.fields, payload);
    try {
      if (editingRecord) {
        const updated = await updateRecord(
          editingRecord.id,
          payload,
          editingRecord.version,
          slotKey
        );
        setRecords((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
        showFeedback("success", t.dialogs.recordUpdatedToast);
      } else {
        await createRecord(activeModule.id, payload, slotKey);
        if (page !== 1) {
          setPage(1);
        } else {
          await loadRecords(activeModule.id, 1);
        }
        showFeedback("success", t.dialogs.recordCreatedToast);
      }
      setFormOpen(false);
      setEditingRecord(null);
    } catch (err) {
      if (err instanceof SlotConflictError) {
        showFeedback("error", err.message);
      }
      throw err;
    } finally {
      setSavingRecord(false);
    }
  };

  const handleCreateModule = async (input: CreateModuleInput) => {
    setSavingModule(true);
    try {
      const created = await createModule(input);
      setModules((prev) => [...prev, created]);
      setRecordCounts((prev) => ({ ...prev, [created.id]: 0 }));
      setActiveModuleId(created.id);
      setPage(1);
      setActiveView("module");
      setNewModuleOpen(false);
      showFeedback("success", t.dialogs.moduleCreatedToast(created.name));
    } finally {
      setSavingModule(false);
    }
  };

  const handleConfirmDeleteRecord = async () => {
    if (!recordToDelete || !activeModuleId) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteRecord(recordToDelete.id, recordToDelete.version);
      const isLastOnPage = records.length === 1 && page > 1;
      setRecordToDelete(null);
      if (isLastOnPage) {
        setPage((prev) => Math.max(1, prev - 1));
      } else {
        await loadRecords(activeModuleId, page);
      }
      showFeedback("success", t.dialogs.recordDeletedToast);
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : t.dialogs.saveRecordError
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleConfirmDeleteModule = async () => {
    if (!moduleToDelete) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteModule(moduleToDelete);
      const removedId = moduleToDelete.id;
      const removedName = moduleToDelete.name;
      setModules((prev) => {
        const remaining = prev.filter((mod) => mod.id !== removedId);
        if (activeModuleId === removedId) {
          setActiveModuleId(remaining[0]?.id ?? null);
          setActiveView("module");
        }
        return remaining;
      });
      setRecordCounts((prev) => {
        const next = { ...prev };
        delete next[removedId];
        return next;
      });
      setModuleToDelete(null);
      showFeedback("success", t.dialogs.moduleDeletedToast(removedName));
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : t.dialogs.createModuleError
      );
    } finally {
      setDeleting(false);
    }
  };

  const headerTitle =
    activeView === "dashboard"
      ? t.header.dashboardTitle
      : activeView === "guide"
        ? t.header.guideTitle
        : activeView === "audit"
          ? t.header.auditTitle
          : activeView === "settings"
            ? t.header.settingsTitle
            : activeView === "account"
              ? t.header.accountTitle
              : activeModule
                ? activeModule.name
                : t.sidebar.brand;

  return (
    <div className="flex min-h-screen bg-[#f8f9fb] text-zinc-900 transition-colors duration-150 dark:bg-[#09090b] dark:text-zinc-100">
      <Sidebar
        modules={modules}
        activeView={activeView}
        activeModuleId={activeModuleId}
        recordCounts={recordCounts}
        loading={modulesLoading}
        collapsed={settings.sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        username={profile.username || sessionUser}
        onToggleCollapse={() =>
          handleUpdateSettings({
            sidebarCollapsed: !settings.sidebarCollapsed,
          })
        }
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSelectModule={(id) => {
          if (id !== activeModuleId) {
            setPage(1);
          }
          setActiveModuleId(id);
          setActiveView("module");
          setFeedback(null);
        }}
        onSelectView={(view) => {
          setActiveView(view);
          setFeedback(null);
        }}
        onOpenNewModule={() => setNewModuleOpen(true)}
        onRequestDeleteModule={(mod) => {
          setDeleteError(null);
          setModuleToDelete(mod);
        }}
        onLogout={handleLogout}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-zinc-200 bg-white/85 px-4 backdrop-blur-md transition-colors duration-150 dark:border-white/[0.08] dark:bg-[#09090b]/85 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 md:hidden"
              aria-label={t.header.openMenuAria}
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="h-4 w-4" strokeWidth={1.75} />
            </Button>

            <div className="flex min-w-0 items-center gap-2.5">
              <h1 className="truncate text-[15px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-base">
                {headerTitle}
              </h1>
              {activeView === "module" && activeModule && (
                <Badge
                  variant={activeModule.is_core ? "neutral" : "outline"}
                  className="hidden sm:inline-flex"
                >
                  {activeModule.is_core
                    ? t.header.coreBadge
                    : t.header.dynamicBadge}
                </Badge>
              )}
              {activeView === "module" &&
                activeModule &&
                !recordsLoading &&
                !recordsError && (
                  <span className="hidden text-xs text-zinc-500 tabular-nums md:inline">
                    {t.header.recordCount(totalCount)}
                  </span>
                )}
            </div>
          </div>

          {activeView === "module" && activeModule && (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setEditingRecord(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span className="hidden sm:inline">{t.header.newRecord}</span>
              <span className="sm:hidden">{t.header.newShort}</span>
            </Button>
          )}
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6">
          {feedback && (
            <div
              role={feedback.type === "error" ? "alert" : "status"}
              className={`animate-view-enter mb-4 flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-[13px] ${
                feedback.type === "error"
                  ? "border-red-200 bg-red-50 text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300"
              }`}
            >
              <div className="flex items-center gap-2">
                {feedback.type === "error" ? (
                  <AlertCircle
                    className="h-4 w-4 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                ) : (
                  <CheckCircle2
                    className="h-4 w-4 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                )}
                <span>{feedback.message}</span>
              </div>
              <button
                type="button"
                aria-label={t.common.close}
                onClick={() => setFeedback(null)}
                className="rounded p-0.5 opacity-70 transition-opacity hover:opacity-100"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>
          )}

          {activeView === "dashboard" ? (
            <div key="view-dashboard" className="animate-view-enter">
              <DashboardView
                modules={modules}
                recordCounts={recordCounts}
                loadingModules={modulesLoading}
              />
            </div>
          ) : activeView === "guide" ? (
            <div key="view-guide" className="animate-view-enter">
              <GuideView onOpenNewModule={() => setNewModuleOpen(true)} />
            </div>
          ) : activeView === "audit" ? (
            <div key="view-audit" className="animate-view-enter">
              <AuditView />
            </div>
          ) : activeView === "account" ? (
            <div key="view-account" className="animate-view-enter">
              <AccountView
                profile={profile}
                totalModules={modules.length}
                coreModules={coreCount}
                dynamicModules={dynamicCount}
                totalRecords={totalRecordsCount}
                onSaveProfile={handleSaveProfile}
                onLogout={handleLogout}
              />
            </div>
          ) : activeView === "settings" ? (
            <div key="view-settings" className="animate-view-enter">
              <SettingsView
                settings={settings}
                onUpdateSettings={handleUpdateSettings}
                onResetSettings={handleResetSettings}
              />
            </div>
          ) : modulesError ? (
            <div
              key="view-modules-error"
              role="alert"
              className="animate-view-enter flex flex-col items-center justify-center gap-2.5 rounded-xl border border-zinc-200 bg-white px-6 py-10 text-center dark:border-white/[0.08] dark:bg-[#111113]"
            >
              <AlertCircle
                className="h-5 w-5 text-red-500 dark:text-red-400"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <div className="space-y-0.5">
                <h2 className="text-[13px] font-medium text-zinc-900 dark:text-zinc-200">
                  {t.dialogs.modulesErrorTitle}
                </h2>
                <p className="max-w-md text-xs text-zinc-500 dark:text-zinc-400">
                  {modulesError}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void loadModules()}
              >
                {t.common.tryAgain}
              </Button>
            </div>
          ) : !activeModule && !modulesLoading ? (
            <div
              key="view-empty-modules"
              className="animate-view-enter flex flex-col items-center justify-center gap-2.5 rounded-xl border border-zinc-200 bg-white px-6 py-10 text-center dark:border-white/[0.08] dark:bg-[#111113]"
            >
              <Database
                className="h-5 w-5 text-zinc-400 dark:text-zinc-500"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <div className="space-y-0.5">
                <h2 className="text-[13px] font-medium text-zinc-900 dark:text-zinc-200">
                  {t.dialogs.noModulesTitle}
                </h2>
                <p className="max-w-md text-xs text-zinc-500">
                  {t.dialogs.noModulesDescription}
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                onClick={() => setNewModuleOpen(true)}
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                {t.sidebar.newModule}
              </Button>
            </div>
          ) : activeModule ? (
            <div key={`module-${activeModule.id}`} className="animate-view-enter">
              <DataTable
                module={activeModule}
                records={records}
                loading={recordsLoading}
                error={recordsError}
                compact={settings.compactTable}
                page={page}
                pageSize={PAGE_SIZE}
                totalCount={totalCount}
                onPageChange={(nextPage) => setPage(nextPage)}
                onRetry={() => void loadRecords(activeModule.id, page)}
                onEdit={(record) => {
                  setEditingRecord(record);
                  setFormOpen(true);
                }}
                onDelete={(record) => {
                  setDeleteError(null);
                  setRecordToDelete(record);
                }}
              />
            </div>
          ) : null}
        </main>
      </div>

      {activeModule && (
        <FormDialog
          open={formOpen}
          module={activeModule}
          record={editingRecord}
          saving={savingRecord}
          onOpenChange={(open) => {
            setFormOpen(open);
            if (!open) setEditingRecord(null);
          }}
          onSubmit={handleSaveRecord}
          onReloadAfterConflict={() => {
            setFormOpen(false);
            setEditingRecord(null);
            void loadRecords(activeModule.id, page);
          }}
        />
      )}

      <NewModuleDialog
        open={newModuleOpen}
        saving={savingModule}
        onOpenChange={setNewModuleOpen}
        onCreate={handleCreateModule}
      />

      <DeleteDialog
        open={Boolean(recordToDelete)}
        title={t.dialogs.deleteRecordTitle}
        description={t.dialogs.deleteRecordDescription}
        loading={deleting}
        error={deleteError}
        onOpenChange={(open) => {
          if (!open) {
            setRecordToDelete(null);
            setDeleteError(null);
          }
        }}
        onConfirm={handleConfirmDeleteRecord}
      />

      <DeleteDialog
        open={Boolean(moduleToDelete)}
        title={t.dialogs.deleteModuleTitle(moduleToDelete?.name ?? "")}
        description={t.dialogs.deleteModuleDescription}
        confirmLabel={t.dialogs.deleteModuleConfirm}
        loading={deleting}
        error={deleteError}
        onOpenChange={(open) => {
          if (!open) {
            setModuleToDelete(null);
            setDeleteError(null);
          }
        }}
        onConfirm={handleConfirmDeleteModule}
      />
    </div>
  );
}
