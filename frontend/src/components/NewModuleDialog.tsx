import { type FormEvent, useEffect, useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import {
  createModuleSchema,
  FIELD_TYPES,
  parseOptionsInput,
  sanitizeIdentifier,
  type CreateModuleInput,
  type FieldType,
} from "@/schemas/record.schema";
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

interface DraftField {
  id: string;
  label: string;
  type: FieldType;
  required: boolean;
  optionsRaw: string;
}

interface NewModuleDialogProps {
  open: boolean;
  saving: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (input: CreateModuleInput) => Promise<void>;
}

function createEmptyField(id: string): DraftField {
  return {
    id,
    label: "",
    type: "text",
    required: false,
    optionsRaw: "",
  };
}

export function NewModuleDialog({
  open,
  saving,
  onOpenChange,
  onCreate,
}: NewModuleDialogProps) {
  const { t } = usePreferences();
  const [name, setName] = useState("");
  const [fields, setFields] = useState<DraftField[]>([
    createEmptyField("field-1"),
  ]);
  const [nextId, setNextId] = useState(2);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<number, string>>({});

  useEffect(() => {
    if (open) {
      setName("");
      setFields([createEmptyField("field-1")]);
      setNextId(2);
      setError(null);
      setFieldErrors({});
    }
  }, [open]);

  const slugPreview = sanitizeIdentifier(name);

  const addField = () => {
    setFields((prev) => [...prev, createEmptyField(`field-${nextId}`)]);
    setNextId((prev) => prev + 1);
  };

  const removeField = (id: string) => {
    setFields((prev) =>
      prev.length > 1 ? prev.filter((f) => f.id !== id) : prev
    );
    setFieldErrors({});
  };

  const updateField = (id: string, patch: Partial<DraftField>) => {
    setFields((prev) =>
      prev.map((field) => (field.id === id ? { ...field, ...patch } : field))
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setFieldErrors({});

    const candidate = {
      name: name.trim(),
      slug: sanitizeIdentifier(name),
      fields: fields.map((field) => {
        const key = sanitizeIdentifier(field.label);
        const options =
          field.type === "select" ? parseOptionsInput(field.optionsRaw) : undefined;
        return {
          key,
          label: field.label.trim(),
          type: field.type,
          required: field.required,
          ...(field.type === "select" ? { options } : {}),
        };
      }),
    };

    const parsed = createModuleSchema.safeParse(candidate);
    if (!parsed.success) {
      const nextFieldErrors: Record<number, string> = {};
      let firstGlobal: string | null = null;

      for (const issue of parsed.error.issues) {
        if (issue.path[0] === "fields" && typeof issue.path[1] === "number") {
          const index = issue.path[1];
          if (!nextFieldErrors[index]) {
            nextFieldErrors[index] = issue.message;
          }
        } else if (!firstGlobal) {
          firstGlobal = issue.message;
        }
      }

      setFieldErrors(nextFieldErrors);
      setError(firstGlobal ?? t.dialogs.reviewFieldsError);
      return;
    }

    try {
      await onCreate(parsed.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t.dialogs.createModuleError
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{t.dialogs.newModuleTitle}</DialogTitle>
          <DialogDescription>{t.dialogs.newModuleDescription}</DialogDescription>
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
            <Label htmlFor="new-module-name">
              {t.dialogs.moduleName}
              <span
                className="ml-1 text-red-500 dark:text-red-400"
                aria-hidden="true"
              >
                *
              </span>
            </Label>
            <Input
              id="new-module-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={t.dialogs.moduleNamePlaceholder}
              disabled={saving}
            />
            <p className="text-[11px] text-zinc-500">
              {t.dialogs.slugLabel}:{" "}
              <code className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[11px] text-zinc-700 dark:border-white/[0.06] dark:bg-white/[0.03] dark:text-zinc-300">
                {slugPreview || "—"}
              </code>
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <Label>{t.dialogs.fieldsLabel}</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 px-2.5 text-xs"
                onClick={addField}
                disabled={saving || fields.length >= 20}
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
                {t.dialogs.addField}
              </Button>
            </div>

            <div className="space-y-2.5">
              {fields.map((field, index) => {
                const keyPreview = sanitizeIdentifier(field.label);
                const rowError = fieldErrors[index];

                return (
                  <div
                    key={field.id}
                    className="space-y-2.5 rounded-lg border border-zinc-200 bg-zinc-50/60 p-3 dark:border-white/[0.08] dark:bg-white/[0.02]"
                  >
                    <div className="grid gap-2.5 sm:grid-cols-[1fr_144px_auto] sm:items-end">
                      <div className="space-y-1">
                        <Label
                          htmlFor={`${field.id}-label`}
                          className="text-[11px] text-zinc-500 dark:text-zinc-400"
                        >
                          {t.dialogs.fieldNumber(index + 1)}
                        </Label>
                        <Input
                          id={`${field.id}-label`}
                          value={field.label}
                          onChange={(event) =>
                            updateField(field.id, { label: event.target.value })
                          }
                          placeholder={t.dialogs.fieldLabelPlaceholder}
                          disabled={saving}
                        />
                      </div>

                      <div className="space-y-1">
                        <Label
                          htmlFor={`${field.id}-type`}
                          className="text-[11px] text-zinc-500 dark:text-zinc-400"
                        >
                          {t.dialogs.fieldType}
                        </Label>
                        <Select
                          value={field.type}
                          onValueChange={(value) =>
                            updateField(field.id, { type: value as FieldType })
                          }
                          disabled={saving}
                        >
                          <SelectTrigger id={`${field.id}-type`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {FIELD_TYPES.map((fieldType) => (
                              <SelectItem key={fieldType} value={fieldType}>
                                {t.common.fieldTypeLabels[fieldType]}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={saving || fields.length <= 1}
                        aria-label={t.dialogs.removeFieldAria(index + 1)}
                        className="h-9 w-9 text-zinc-400 hover:bg-red-50 hover:text-red-600 dark:text-zinc-500 dark:hover:bg-red-500/10 dark:hover:text-red-300"
                        onClick={() => removeField(field.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </div>

                    {field.type === "select" && (
                      <div className="space-y-1">
                        <Label
                          htmlFor={`${field.id}-options`}
                          className="text-[11px] text-zinc-500 dark:text-zinc-400"
                        >
                          {t.dialogs.optionsLabel}
                        </Label>
                        <Input
                          id={`${field.id}-options`}
                          value={field.optionsRaw}
                          onChange={(event) =>
                            updateField(field.id, {
                              optionsRaw: event.target.value,
                            })
                          }
                          placeholder={t.dialogs.optionsPlaceholder}
                          disabled={saving}
                        />
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
                        <input
                          type="checkbox"
                          checked={field.required}
                          onChange={(event) =>
                            updateField(field.id, {
                              required: event.target.checked,
                            })
                          }
                          disabled={saving}
                          className="h-3.5 w-3.5 rounded border-zinc-300 bg-white accent-zinc-900 dark:border-white/20 dark:bg-[#09090b] dark:accent-zinc-100"
                        />
                        {t.dialogs.requiredCheckbox}
                      </label>
                      <span className="text-[11px] text-zinc-500">
                        {t.dialogs.keyLabel}:{" "}
                        <code className="rounded bg-zinc-100 px-1 py-0.5 font-mono text-zinc-700 dark:bg-white/[0.04] dark:text-zinc-300">
                          {keyPreview || "—"}
                        </code>
                      </span>
                    </div>

                    {rowError && (
                      <p
                        role="alert"
                        className="text-[11px] font-medium text-red-600 dark:text-red-400"
                      >
                        {rowError}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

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
              {t.dialogs.createModuleSubmit}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
