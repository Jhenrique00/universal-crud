import { z } from "zod";

export const FIELD_TYPES = [
  "text",
  "number",
  "date",
  "select",
  "textarea",
] as const;

export type FieldType = (typeof FIELD_TYPES)[number];

export interface ModuleField {
  key: string;
  label: string;
  type: FieldType;
  required: boolean;
  options?: string[];
}

export interface ModuleDefinition {
  id: string;
  name: string;
  slug: string;
  is_core: boolean;
  fields: ModuleField[];
  created_at: string;
  updated_at: string;
}

export type RecordValue = string | number | null;
export type RecordData = Record<string, RecordValue>;

export interface RecordItem {
  id: string;
  module_id: string;
  data: RecordData;
  version: number;
  slot_key: string | null;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export type AuditAction = "INSERT" | "UPDATE" | "DELETE" | "SOFT_DELETE";

export interface AuditLogItem {
  id: string;
  table_name: "modules" | "records";
  record_id: string;
  action: AuditAction;
  old_data: Record<string, unknown> | null;
  new_data: Record<string, unknown> | null;
  created_at: string;
}

export const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  text: "Texto",
  number: "Número",
  date: "Data",
  select: "Seleção",
  textarea: "Texto longo",
};

/**
 * Converte um rótulo livre em identificador seguro contendo apenas
 * letras minúsculas (a-z), números (0-9) e sublinhado (_).
 */
export function sanitizeIdentifier(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .replace(/_+/g, "_");
}

/**
 * Converte string de opções separadas por vírgula em lista limpa e sem duplicatas.
 */
export function parseOptionsInput(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const part of raw.split(",")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const normalized = trimmed.toLowerCase();
    if (seen.has(normalized)) continue;
    seen.add(normalized);
    result.push(trimmed);
  }

  return result;
}

const safeIdentifierSchema = z
  .string()
  .min(1, "Identificador obrigatório.")
  .max(64, "Identificador muito longo (máximo 64 caracteres).")
  .regex(/^[a-z0-9_]+$/, "Use apenas letras minúsculas, números e _.");

export const fieldDefinitionSchema = z
  .object({
    key: safeIdentifierSchema,
    label: z
      .string()
      .trim()
      .min(1, "Informe o nome do campo.")
      .max(60, "Nome do campo muito longo (máximo 60 caracteres)."),
    type: z.enum(FIELD_TYPES, {
      errorMap: () => ({ message: "Tipo de campo inválido." }),
    }),
    required: z.boolean(),
    options: z.array(z.string().trim().min(1)).optional(),
  })
  .superRefine((field, ctx) => {
    if (field.type === "select") {
      if (!field.options || field.options.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["options"],
          message: "Informe ao menos uma opção separada por vírgula.",
        });
      }
    }
  });

export const createModuleSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "O nome do módulo deve ter pelo menos 2 caracteres.")
      .max(60, "O nome do módulo deve ter no máximo 60 caracteres."),
    slug: safeIdentifierSchema,
    fields: z
      .array(fieldDefinitionSchema)
      .min(1, "Adicione pelo menos um campo ao módulo.")
      .max(20, "Limite de 20 campos por módulo no MVP."),
  })
  .superRefine((mod, ctx) => {
    const usedKeys = new Set<string>();
    mod.fields.forEach((field, index) => {
      if (usedKeys.has(field.key)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["fields", index, "key"],
          message: `O identificador "${field.key}" está duplicado.`,
        });
      }
      usedKeys.add(field.key);
    });
  });

export type CreateModuleInput = z.infer<typeof createModuleSchema>;

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [yearStr, monthStr, dayStr] = value.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/**
 * Monta dinamicamente um schema Zod para validar os valores de um registro
 * com base na lista de campos do módulo ativo.
 */
export function buildRecordSchema(fields: ModuleField[]) {
  const shape: Record<string, z.ZodTypeAny> = {};

  for (const field of fields) {
    switch (field.type) {
      case "text":
      case "textarea": {
        const base = z.string().trim();
        shape[field.key] = field.required
          ? base.min(1, `${field.label} é obrigatório.`)
          : base.transform((val) => (val === "" ? null : val));
        break;
      }

      case "number": {
        shape[field.key] = z
          .union([z.string(), z.number(), z.null(), z.undefined()])
          .transform((val, ctx): number | null => {
            if (val === null || val === undefined || String(val).trim() === "") {
              if (field.required) {
                ctx.addIssue({
                  code: z.ZodIssueCode.custom,
                  message: `${field.label} é obrigatório.`,
                });
                return z.NEVER;
              }
              return null;
            }
            const normalized =
              typeof val === "number"
                ? val
                : Number(String(val).trim().replace(",", "."));
            if (!Number.isFinite(normalized)) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: `Informe um número válido em ${field.label}.`,
              });
              return z.NEVER;
            }
            return normalized;
          });
        break;
      }

      case "date": {
        shape[field.key] = z
          .string()
          .trim()
          .transform((val, ctx): string | null => {
            if (val === "") {
              if (field.required) {
                ctx.addIssue({
                  code: z.ZodIssueCode.custom,
                  message: `${field.label} é obrigatório.`,
                });
                return z.NEVER;
              }
              return null;
            }
            if (!isValidIsoDate(val)) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: `Data inválida em ${field.label}.`,
              });
              return z.NEVER;
            }
            return val;
          });
        break;
      }

      case "select": {
        const allowed = field.options ?? [];
        shape[field.key] = z
          .string()
          .trim()
          .transform((val, ctx): string | null => {
            if (val === "") {
              if (field.required) {
                ctx.addIssue({
                  code: z.ZodIssueCode.custom,
                  message: `Selecione uma opção em ${field.label}.`,
                });
                return z.NEVER;
              }
              return null;
            }
            if (allowed.length > 0 && !allowed.includes(val)) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: `Opção inválida em ${field.label}.`,
              });
              return z.NEVER;
            }
            return val;
          });
        break;
      }
    }
  }

  return z.object(shape);
}

const TIME_OR_SLOT_KEY_RE = /(hora|horario|slot|turno|faixa|periodo)/i;
const RESOURCE_KEY_RE = /(profissional|recurso|sala|medico|mesa|unidade)/i;

/**
 * Deriva uma chave única de agendamento/slot a partir dos campos do registro.
 * Retorna null para módulos que não possuem campos de horário/reserva (ex.: Clientes, Pedidos).
 */
export function deriveSlotKey(
  fields: ModuleField[],
  data: RecordData
): string | null {
  const dateField = fields.find((f) => f.type === "date");
  const slotField = fields.find((f) => TIME_OR_SLOT_KEY_RE.test(f.key));
  const resourceField = fields.find((f) => RESOURCE_KEY_RE.test(f.key));

  const normalize = (value: RecordValue | undefined): string => {
    if (value === null || value === undefined) return "";
    return String(value).trim().toLowerCase().replace(/\s+/g, " ");
  };

  const dateVal = dateField ? normalize(data[dateField.key]) : "";
  const slotVal = slotField ? normalize(data[slotField.key]) : "";
  const resourceVal = resourceField ? normalize(data[resourceField.key]) : "";

  if (dateVal && slotVal) {
    return resourceVal
      ? `${dateVal}::${slotVal}::${resourceVal}`
      : `${dateVal}::${slotVal}`;
  }

  if (slotField && /(horario|slot)/i.test(slotField.key) && slotVal) {
    return resourceVal ? `${slotVal}::${resourceVal}` : slotVal;
  }

  return null;
}
