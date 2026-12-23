import { type FormEvent, useEffect, useMemo, useState } from "react";
import { AlertTriangle, Loader2, RefreshCw } from "lucide-react";
import {
  buildRecordSchema,
  type ModuleDefinition,
  type RecordData,
  type RecordItem,
} from "@/schemas/record.schema";
import {
  ConcurrencyConflictError,
  SlotConflictError,
} from "@/services/supabase";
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
import { Textarea } from "@/components/ui/textarea";

interface FormDialogProps {
  open: boolean;
  module: ModuleDefinition;
  record: RecordItem | null;
  saving: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: RecordData) => Promise<void>;
  onReloadAfterConflict?: () => void;
}

const EMPTY_SELECT_VALUE = "__empty__";

function buildInitialValues(
  module: ModuleDefinition,
  record: RecordItem | null
): Record<string, string> {
  const initial: Record<string, string> = {};
  for (const field of module.fields) {
    const raw = record?.data[field.key];
    initial[field.key] =
      raw === null || raw === undefined ? "" : String(raw);
  }
  return initial;
}

export function FormDialog({
  open,
  module,
  record,
  saving,
  onOpenChange,
  onSubmit,
  onReloadAfterConflict,
}: FormDialogProps) {
  const { t } = usePreferences();
  const [values, setValues] = useState<Record<string, string>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [hasConflict, setHasConflict] = useState(false);

  const schema = useMemo(
    () => buildRecordSchema(module.fields),
    [module.fields]
  );

  useEffect(() => {
    if (open) {
      setValues(buildInitialValues(module, record));
      setFieldErrors({});
      setFormError(null);
      setHasConflict(false);
    }
  }, [open, module, record]);

  const updateValue = (key: string, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    try {
      setHasConflict(false);
      await onSubmit(parsed.data as RecordData);
    } catch (err) {
      setHasConflict(
        err instanceof ConcurrencyConflictError ||
          err instanceof SlotConflictError
      );
      setFormError(
        err instanceof Error ? err.message : t.dialogs.saveRecordError
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {record
              ? t.dialogs.editRecordTitle(module.name)
              : t.dialogs.newRecordTitle(module.name)}
          </DialogTitle>
          <DialogDescription>{t.dialogs.requiredHint}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
          {formError && (
            <div
              role="alert"
              className={
                hasConflict
                  ? "space-y-2.5 rounded-md border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200"
                  : "rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-500/25 dark:bg-red-500/10 dark:text-red-300"
              }
            >
              <div className="flex items-start gap-2">
                {hasConflict && (
                  <AlertTriangle
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-300"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                )}
                <span>{formError}</span>
              </div>
              {hasConflict && onReloadAfterConflict && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 border-amber-300 bg-white px-2.5 text-xs text-amber-800 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200 dark:hover:bg-amber-500/20 dark:hover:text-amber-100"
                  onClick={onReloadAfterConflict}
                >
                  <RefreshCw className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                  {t.dialogs.reloadData}
                </Button>
              )}
            </div>
          )}

          {module.fields.map((field) => {
            const inputId = `field-${module.slug}-${field.key}`;
            const errorId = `${inputId}-error`;
            const errorMsg = fieldErrors[field.key];
            const currentValue = values[field.key] ?? "";

            return (
              <div key={field.key} className="space-y-1.5">
                <Label htmlFor={inputId}>
                  {field.label}
                  {field.required && (
                    <span
                      className="ml-1 text-red-500 dark:text-red-400"
                      aria-hidden="true"
                    >
                      *
                    </span>
                  )}
                </Label>

                {field.type === "textarea" ? (
                  <Textarea
                    id={inputId}
                    value={currentValue}
                    onChange={(event) =>
                      updateValue(field.key, event.target.value)
                    }
                    aria-invalid={Boolean(errorMsg)}
                    aria-describedby={errorMsg ? errorId : undefined}
                    disabled={saving}
                  />
                ) : field.type === "select" ? (
                  <Select
                    value={
                      currentValue === ""
                        ? field.required
                          ? undefined
                          : EMPTY_SELECT_VALUE
                        : currentValue
                    }
                    onValueChange={(selected) =>
                      updateValue(
                        field.key,
                        selected === EMPTY_SELECT_VALUE ? "" : selected
                      )
                    }
                    disabled={saving}
                  >
                    <SelectTrigger
                      id={inputId}
                      aria-invalid={Boolean(errorMsg)}
                      aria-describedby={errorMsg ? errorId : undefined}
                    >
                      <SelectValue placeholder={t.dialogs.selectPlaceholder} />
                    </SelectTrigger>
                    <SelectContent>
                      {!field.required && (
                        <SelectItem value={EMPTY_SELECT_VALUE}>
                          {t.common.none}
                        </SelectItem>
                      )}
                      {(field.options ?? []).map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    id={inputId}
                    type={
                      field.type === "number"
                        ? "number"
                        : field.type === "date"
                          ? "date"
                          : "text"
                    }
                    step={field.type === "number" ? "any" : undefined}
                    className={
                      field.type === "number" || field.type === "date"
                        ? "tabular-nums"
                        : undefined
                    }
                    value={currentValue}
                    onChange={(event) =>
                      updateValue(field.key, event.target.value)
                    }
                    aria-invalid={Boolean(errorMsg)}
                    aria-describedby={errorMsg ? errorId : undefined}
                    disabled={saving}
                  />
                )}

                {errorMsg && (
                  <p
                    id={errorId}
                    role="alert"
                    className="text-[11px] font-medium text-red-600 dark:text-red-400"
                  >
                    {errorMsg}
                  </p>
                )}
              </div>
            );
          })}

          <DialogFooter className="border-t border-zinc-200/80 pt-4 dark:border-white/[0.06]">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={saving}
              onClick={() => onOpenChange(false)}
            >
              {t.common.cancel}
            </Button>
            <Button type="submit" size="sm" disabled={saving}>
              {saving && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              )}
              {record ? t.common.saveChanges : t.dialogs.createRecord}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
