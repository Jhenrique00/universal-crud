import {
  Database,
  Globe,
  Keyboard,
  Lock,
  Moon,
  RotateCcw,
  Sun,
} from "lucide-react";
import { usePreferences } from "@/contexts/PreferencesContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface WorkspaceSettings {
  compactTable: boolean;
  sidebarCollapsed: boolean;
}

interface SettingsViewProps {
  settings: WorkspaceSettings;
  onUpdateSettings: (patch: Partial<WorkspaceSettings>) => void;
  onResetSettings: () => void;
}

interface ToggleRowProps {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

function ToggleRow({ id, label, description, checked, onChange }: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <label
          htmlFor={id}
          className="block cursor-pointer text-[13px] font-medium text-zinc-800 dark:text-zinc-200"
        >
          {label}
        </label>
        <p className="mt-0.5 text-xs text-zinc-500">{description}</p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400/70 focus-visible:ring-offset-1 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#111113]",
          checked
            ? "border-zinc-900 bg-zinc-900 dark:border-white/[0.2] dark:bg-zinc-100"
            : "border-zinc-300 bg-zinc-200 dark:border-white/[0.1] dark:bg-zinc-800/80"
        )}
      >
        <span
          className={cn(
            "pointer-events-none block h-3.5 w-3.5 rounded-full transition-transform duration-200 ease-out",
            checked
              ? "translate-x-[18px] bg-white dark:bg-[#09090b]"
              : "translate-x-[2px] bg-white shadow-sm dark:bg-zinc-400 dark:shadow-none"
          )}
        />
      </button>
    </div>
  );
}

export function SettingsView({
  settings,
  onUpdateSettings,
  onResetSettings,
}: SettingsViewProps) {
  const { language, setLanguage, theme, setTheme, t } = usePreferences();

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Appearance & Language */}
      <section className="rounded-xl border border-zinc-200 bg-white p-5 transition-colors duration-200 hover:border-zinc-300 dark:border-white/[0.08] dark:bg-[#111113] dark:hover:border-white/[0.14]">
        <div className="mb-4">
          <h2 className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            {t.settings.appearanceTitle}
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            {t.settings.appearanceSubtitle}
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-[13px] font-medium text-zinc-800 dark:text-zinc-200">
              {t.settings.themeLabel}
            </span>
            <div className="inline-flex rounded-lg border border-zinc-200 bg-zinc-100/80 p-0.5 dark:border-white/[0.08] dark:bg-[#09090b]">
              <button
                type="button"
                aria-pressed={theme === "dark"}
                onClick={() => setTheme("dark")}
                className={cn(
                  "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-all duration-150",
                  theme === "dark"
                    ? "bg-white text-zinc-900 shadow-sm dark:bg-white/[0.1] dark:text-zinc-100"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                )}
              >
                <Moon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                {t.settings.darkMode}
              </button>
              <button
                type="button"
                aria-pressed={theme === "light"}
                onClick={() => setTheme("light")}
                className={cn(
                  "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-all duration-150",
                  theme === "light"
                    ? "bg-white text-zinc-900 shadow-sm dark:bg-white/[0.1] dark:text-zinc-100"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                )}
              >
                <Sun className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                {t.settings.lightMode}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t border-zinc-200/80 pt-4 dark:border-white/[0.06] sm:flex-row sm:items-center sm:justify-between">
            <span className="inline-flex items-center gap-2 text-[13px] font-medium text-zinc-800 dark:text-zinc-200">
              <Globe
                className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              {t.settings.languageLabel}
            </span>
            <div className="inline-flex rounded-lg border border-zinc-200 bg-zinc-100/80 p-0.5 dark:border-white/[0.08] dark:bg-[#09090b]">
              <button
                type="button"
                aria-pressed={language === "pt-BR"}
                onClick={() => setLanguage("pt-BR")}
                className={cn(
                  "inline-flex h-7 items-center rounded-md px-2.5 text-xs font-medium transition-all duration-150",
                  language === "pt-BR"
                    ? "bg-white text-zinc-900 shadow-sm dark:bg-white/[0.1] dark:text-zinc-100"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                )}
              >
                {t.settings.languagePt}
              </button>
              <button
                type="button"
                aria-pressed={language === "en"}
                onClick={() => setLanguage("en")}
                className={cn(
                  "inline-flex h-7 items-center rounded-md px-2.5 text-xs font-medium transition-all duration-150",
                  language === "en"
                    ? "bg-white text-zinc-900 shadow-sm dark:bg-white/[0.1] dark:text-zinc-100"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                )}
              >
                {t.settings.languageEn}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Interface */}
      <section className="rounded-xl border border-zinc-200 bg-white p-5 transition-colors duration-200 hover:border-zinc-300 dark:border-white/[0.08] dark:bg-[#111113] dark:hover:border-white/[0.14]">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              {t.settings.interfaceTitle}
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              {t.settings.interfaceSubtitle}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onResetSettings}
            className="h-7 px-2 text-xs text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <RotateCcw className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
            {t.settings.reset}
          </Button>
        </div>

        <div className="divide-y divide-zinc-200/80 dark:divide-white/[0.06]">
          <ToggleRow
            id="setting-compact-table"
            label={t.settings.compactLabel}
            description={t.settings.compactDescription}
            checked={settings.compactTable}
            onChange={(value) => onUpdateSettings({ compactTable: value })}
          />
          <ToggleRow
            id="setting-sidebar-collapsed"
            label={t.settings.collapseLabel}
            description={t.settings.collapseDescription}
            checked={settings.sidebarCollapsed}
            onChange={(value) => onUpdateSettings({ sidebarCollapsed: value })}
          />
        </div>
      </section>

      {/* Shortcuts */}
      <section className="rounded-xl border border-zinc-200 bg-white p-5 transition-colors duration-200 hover:border-zinc-300 dark:border-white/[0.08] dark:bg-[#111113] dark:hover:border-white/[0.14]">
        <div className="mb-3 flex items-center gap-2">
          <Keyboard
            className="h-4 w-4 text-zinc-400"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <h3 className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            {t.settings.shortcutsTitle}
          </h3>
        </div>
        <div className="flex items-center justify-between py-1.5 text-[13px]">
          <span className="text-zinc-600 dark:text-zinc-400">
            {t.settings.shortcutSearch}
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[11px] text-zinc-700 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-zinc-300">
              ⌘K
            </kbd>
            <span className="text-[11px] text-zinc-400 dark:text-zinc-600">
              {t.common.or}
            </span>
            <kbd className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[11px] text-zinc-700 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-zinc-300">
              Ctrl K
            </kbd>
          </span>
        </div>
      </section>

      {/* Environment */}
      <section className="rounded-xl border border-zinc-200 bg-white p-5 transition-colors duration-200 hover:border-zinc-300 dark:border-white/[0.08] dark:bg-[#111113] dark:hover:border-white/[0.14]">
        <div className="mb-3">
          <h3 className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            {t.settings.environmentTitle}
          </h3>
          <p className="mt-0.5 text-xs text-zinc-500">
            {t.settings.environmentSubtitle}
          </p>
        </div>

        <div className="divide-y divide-zinc-200/80 text-[13px] dark:divide-white/[0.06]">
          <div className="flex items-center justify-between py-2.5">
            <span className="inline-flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
              <Database
                className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              {t.settings.databaseLabel}
            </span>
            <Badge variant="success">{t.settings.databaseConnected}</Badge>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <span className="text-zinc-600 dark:text-zinc-400">
              {t.settings.fixedSchemaLabel}
            </span>
            <code className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[11px] text-zinc-700 dark:border-white/[0.06] dark:bg-white/[0.03] dark:text-zinc-300">
              modules · records · audit_logs
            </code>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <span className="text-zinc-600 dark:text-zinc-400">
              {t.settings.integrityLabel}
            </span>
            <span className="text-xs text-zinc-700 dark:text-zinc-300">
              Soft Delete · Optimistic Locking · UNIQUE slot_key
            </span>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <span className="inline-flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
              <Lock
                className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              {t.settings.coreLockLabel}
            </span>
            <Badge variant="neutral">{t.settings.coreLockBadge}</Badge>
          </div>
        </div>
      </section>
    </div>
  );
}
