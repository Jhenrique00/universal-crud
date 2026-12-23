import {
  Keyboard,
  Layers,
  Lock,
  Plus,
  ShieldAlert,
  TableProperties,
} from "lucide-react";
import { usePreferences } from "@/contexts/PreferencesContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface GuideViewProps {
  onOpenNewModule: () => void;
}

const CARD_CLS =
  "rounded-xl border border-zinc-200 bg-white p-4 transition-colors duration-200 hover:border-zinc-300 dark:border-white/[0.08] dark:bg-[#111113] dark:hover:border-white/[0.14] sm:p-5";
const ICON_BOX_CLS =
  "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-zinc-200";
const CODE_CLS =
  "rounded bg-zinc-100 px-1 py-0.5 font-mono text-[11px] text-zinc-800 dark:bg-white/[0.04] dark:text-zinc-300";

export function GuideView({ onOpenNewModule }: GuideViewProps) {
  const { t } = usePreferences();

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <section className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-5 transition-colors duration-200 hover:border-zinc-300 dark:border-white/[0.08] dark:bg-[#111113] dark:hover:border-white/[0.14] sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="text-[15px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              {t.guide.title}
            </h2>
            <Badge variant="neutral">MVP</Badge>
          </div>
          <p className="text-[13px] text-zinc-500 dark:text-zinc-400">
            {t.guide.subtitle}
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          onClick={onOpenNewModule}
          className="shrink-0"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          {t.guide.cta}
        </Button>
      </section>

      <div className="grid gap-3">
        {/* 01 */}
        <section className={CARD_CLS}>
          <div className="flex items-start gap-3.5">
            <div className={ICON_BOX_CLS}>
              <Layers className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] tabular-nums text-zinc-400 dark:text-zinc-500">
                  01
                </span>
                <h3 className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                  {t.guide.step1Title}
                </h3>
              </div>
              <p className="text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                {t.guide.step1Prefix}
                <strong className="font-medium text-zinc-900 dark:text-zinc-200">
                  {t.guide.step1Action}
                </strong>
                {t.guide.step1Middle}
                <span className="text-zinc-800 dark:text-zinc-300">
                  {t.guide.step1Types}
                </span>
                {t.guide.step1Suffix}
              </p>
            </div>
          </div>
        </section>

        {/* 02 */}
        <section className={CARD_CLS}>
          <div className="flex items-start gap-3.5">
            <div className={ICON_BOX_CLS}>
              <TableProperties
                className="h-4 w-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </div>
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] tabular-nums text-zinc-400 dark:text-zinc-500">
                  02
                </span>
                <h3 className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                  {t.guide.step2Title}
                </h3>
              </div>
              <p className="text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                {t.guide.step2Prefix}
                <strong className="font-medium text-zinc-900 dark:text-zinc-200">
                  {t.guide.step2Action}
                </strong>
                {t.guide.step2Middle}
                <strong className="font-medium text-zinc-900 dark:text-zinc-200">
                  {t.guide.step2SoftDelete}
                </strong>{" "}
                (<code className={CODE_CLS}>deleted_at</code>)
                {t.guide.step2Suffix}
              </p>
            </div>
          </div>
        </section>

        {/* 03 */}
        <section className={CARD_CLS}>
          <div className="flex items-start gap-3.5">
            <div className={ICON_BOX_CLS}>
              <Lock className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] tabular-nums text-zinc-400 dark:text-zinc-500">
                  03
                </span>
                <h3 className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                  {t.guide.step3Title}
                </h3>
              </div>
              <p className="text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                {t.guide.step3Body}
              </p>
            </div>
          </div>
        </section>

        {/* 04 */}
        <section className={CARD_CLS}>
          <div className="flex items-start gap-3.5">
            <div className={ICON_BOX_CLS}>
              <ShieldAlert
                className="h-4 w-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </div>
            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] tabular-nums text-zinc-400 dark:text-zinc-500">
                  04
                </span>
                <h3 className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                  {t.guide.step4Title}
                </h3>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 p-3 dark:border-white/[0.06] dark:bg-white/[0.02]">
                  <div className="mb-1.5 flex items-center gap-1.5">
                    <Badge variant="warning">{t.guide.step4LockBadge}</Badge>
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {t.guide.step4LockBody}
                  </p>
                </div>

                <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 p-3 dark:border-white/[0.06] dark:bg-white/[0.02]">
                  <div className="mb-1.5 flex items-center gap-1.5">
                    <Badge variant="destructive">{t.guide.step4SlotBadge}</Badge>
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {t.guide.step4SlotBody}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 05 */}
        <section className={CARD_CLS}>
          <div className="flex items-start gap-3.5">
            <div className={ICON_BOX_CLS}>
              <Keyboard
                className="h-4 w-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] tabular-nums text-zinc-400 dark:text-zinc-500">
                  05
                </span>
                <h3 className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                  {t.guide.step5Title}
                </h3>
              </div>

              <div className="flex flex-col gap-2 text-xs text-zinc-600 dark:text-zinc-400 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5 sm:gap-y-2">
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[10px] text-zinc-700 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-zinc-300">
                    ⌘K
                  </kbd>
                  <span className="text-zinc-400 dark:text-zinc-600">/</span>
                  <kbd className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[10px] text-zinc-700 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-zinc-300">
                    Ctrl K
                  </kbd>
                  <span>{t.guide.step5Shortcut}</span>
                </span>
                <span>{t.guide.step5Collapse}</span>
                <span>{t.guide.step5Compact}</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
