import { createClient, type PostgrestError, type SupabaseClient } from "@supabase/supabase-js";
import {
  createModuleSchema,
  type AuditAction,
  type AuditLogItem,
  type CreateModuleInput,
  type ModuleDefinition,
  type ModuleField,
  type RecordData,
  type RecordItem,
} from "@/schemas/record.schema";

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? "").trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? "").trim();

export const PAGE_SIZE = 20;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export interface PaginatedRecordsResult {
  items: RecordItem[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export class ConcurrencyConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConcurrencyConflictError";
  }
}

export class SlotConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SlotConflictError";
  }
}

function requireClient(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      "Supabase não configurado. Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env."
    );
  }
  return supabase;
}

function mapDatabaseError(
  error: PostgrestError,
  fallback: string,
  context: "module" | "record" = "module"
): Error {
  if (error.code === "23505") {
    const details = `${error.message ?? ""} ${error.details ?? ""}`.toLowerCase();
    if (
      context === "record" ||
      details.includes("idx_records_unique_slot") ||
      details.includes("slot_key")
    ) {
      return new SlotConflictError(
        "Este horário/registro já foi reservado por outra pessoa."
      );
    }
    return new Error("Já existe um módulo cadastrado com esse identificador.");
  }
  if (error.code === "42501") {
    return new Error(
      error.message || "Ação bloqueada pelas regras de segurança do banco."
    );
  }
  if (error.code === "42P01" || error.code === "PGRST205") {
    return new Error(
      "Tabelas não encontradas no Supabase. Execute o script supabase/schema.sql no SQL Editor."
    );
  }
  return new Error(error.message || fallback);
}

function normalizeModuleRow(row: {
  id: string;
  name: string;
  slug: string;
  is_core: boolean;
  fields: unknown;
  created_at: string;
  updated_at: string;
}): ModuleDefinition {
  const fields: ModuleField[] = Array.isArray(row.fields)
    ? (row.fields as ModuleField[])
    : [];
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    is_core: Boolean(row.is_core),
    fields,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function normalizeRecordRow(row: {
  id: string;
  module_id: string;
  data: unknown;
  version: number;
  slot_key: string | null;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}): RecordItem {
  return {
    id: row.id,
    module_id: row.module_id,
    data:
      row.data && typeof row.data === "object" && !Array.isArray(row.data)
        ? (row.data as RecordData)
        : {},
    version: typeof row.version === "number" ? row.version : 1,
    slot_key: row.slot_key ?? null,
    deleted_at: row.deleted_at ?? null,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

const RECORD_COLUMNS =
  "id, module_id, data, version, slot_key, deleted_at, created_at, updated_at";

export async function listModules(): Promise<ModuleDefinition[]> {
  const client = requireClient();
  const { data, error } = await client
    .from("modules")
    .select("id, name, slug, is_core, fields, created_at, updated_at")
    .order("is_core", { ascending: false })
    .order("created_at", { ascending: true });

  if (error) {
    throw mapDatabaseError(error, "Erro ao carregar os módulos.");
  }

  return (data ?? []).map(normalizeModuleRow);
}

export async function createModule(
  input: CreateModuleInput
): Promise<ModuleDefinition> {
  const parsed = createModuleSchema.parse(input);
  const client = requireClient();

  const { data, error } = await client
    .from("modules")
    .insert({
      name: parsed.name,
      slug: parsed.slug,
      is_core: false,
      fields: parsed.fields,
    })
    .select("id, name, slug, is_core, fields, created_at, updated_at")
    .single();

  if (error) {
    throw mapDatabaseError(error, "Erro ao criar o módulo.");
  }

  return normalizeModuleRow(data);
}

export async function deleteModule(module: ModuleDefinition): Promise<void> {
  if (module.is_core) {
    throw new Error(
      `O módulo "${module.name}" faz parte do núcleo fixo e não pode ser excluído.`
    );
  }

  const client = requireClient();
  const { data, error } = await client
    .from("modules")
    .delete()
    .eq("id", module.id)
    .eq("is_core", false)
    .select("id");

  if (error) {
    throw mapDatabaseError(error, "Erro ao excluir o módulo.");
  }

  if (!data || data.length === 0) {
    throw new Error(
      "O módulo não pôde ser excluído (ele pode ser do núcleo fixo ou já ter sido removido)."
    );
  }
}

export async function countActiveRecords(moduleId: string): Promise<number> {
  const client = requireClient();
  const { count, error } = await client
    .from("records")
    .select("id", { count: "exact", head: true })
    .eq("module_id", moduleId)
    .is("deleted_at", null);

  if (error) {
    throw mapDatabaseError(error, "Erro ao contar registros ativos.");
  }

  return count ?? 0;
}

export async function listRecords(
  moduleId: string,
  page = 1,
  pageSize = PAGE_SIZE
): Promise<PaginatedRecordsResult> {
  const client = requireClient();
  const safePage = Math.max(1, Math.floor(page));
  const safeSize = Math.max(1, Math.floor(pageSize));
  const from = (safePage - 1) * safeSize;
  const to = from + safeSize - 1;

  const { data, count, error } = await client
    .from("records")
    .select(RECORD_COLUMNS, { count: "exact" })
    .eq("module_id", moduleId)
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) {
    throw mapDatabaseError(error, "Erro ao carregar os registros.");
  }

  return {
    items: (data ?? []).map(normalizeRecordRow),
    totalCount: count ?? 0,
    page: safePage,
    pageSize: safeSize,
  };
}

export async function createRecord(
  moduleId: string,
  payload: RecordData,
  slotKey: string | null = null
): Promise<RecordItem> {
  const client = requireClient();
  const { data, error } = await client
    .from("records")
    .insert({ module_id: moduleId, data: payload, slot_key: slotKey })
    .select(RECORD_COLUMNS)
    .single();

  if (error) {
    throw mapDatabaseError(error, "Erro ao salvar o registro.", "record");
  }

  return normalizeRecordRow(data);
}

export async function updateRecord(
  recordId: string,
  payload: RecordData,
  currentVersion: number,
  slotKey: string | null = null
): Promise<RecordItem> {
  const client = requireClient();
  const { data, error } = await client
    .from("records")
    .update({ data: payload, slot_key: slotKey })
    .eq("id", recordId)
    .eq("version", currentVersion)
    .is("deleted_at", null)
    .select(RECORD_COLUMNS)
    .maybeSingle();

  if (error) {
    throw mapDatabaseError(error, "Erro ao atualizar o registro.", "record");
  }

  if (!data) {
    throw new ConcurrencyConflictError(
      "Este registro foi alterado ou removido em outra sessão. Recarregue os dados antes de salvar novamente."
    );
  }

  return normalizeRecordRow(data);
}

export async function deleteRecord(
  recordId: string,
  currentVersion?: number
): Promise<void> {
  const client = requireClient();
  let query = client
    .from("records")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", recordId)
    .is("deleted_at", null);

  if (typeof currentVersion === "number") {
    query = query.eq("version", currentVersion);
  }

  const { data, error } = await query.select("id");

  if (error) {
    throw mapDatabaseError(error, "Erro ao excluir o registro.");
  }

  if (!data || data.length === 0) {
    throw new ConcurrencyConflictError(
      "Não foi possível excluir: o registro já foi removido ou alterado em outra sessão. Recarregue os dados."
    );
  }
}

export async function listAuditLogs(limit = 50): Promise<AuditLogItem[]> {
  const client = requireClient();
  const { data, error } = await client
    .from("audit_logs")
    .select("id, table_name, record_id, action, old_data, new_data, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw mapDatabaseError(error, "Erro ao carregar os logs de auditoria.");
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    table_name: row.table_name as "modules" | "records",
    record_id: row.record_id,
    action: row.action as AuditAction,
    old_data:
      row.old_data && typeof row.old_data === "object"
        ? (row.old_data as Record<string, unknown>)
        : null,
    new_data:
      row.new_data && typeof row.new_data === "object"
        ? (row.new_data as Record<string, unknown>)
        : null,
    created_at: row.created_at,
  }));
}
