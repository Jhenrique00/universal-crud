import { Request, Router } from 'express';
import { z } from 'zod';
import { pool } from '../db/pool';
import { requireAuth } from '../middleware/auth';
import { buildRecordValidator, EntityField } from '../utils/dynamicSchema';
import { AppError } from '../utils/errors';

const router = Router({ mergeParams: true });

router.use(requireAuth);

function getSlugParam(req: Request): string {
  const params = req.params as Record<string, string | undefined>;
  const slug = params.slug;
  if (!slug) {
    throw new AppError('Slug da entidade não informado.', 400, 'MISSING_SLUG');
  }
  return slug;
}

async function getEntityBySlug(slug: string) {
  const result = await pool.query(
    'SELECT id, slug, name, fields FROM entities WHERE slug = $1',
    [slug],
  );
  if (!result.rows[0]) {
    throw new AppError('Entidade não encontrada.', 404, 'ENTITY_NOT_FOUND');
  }
  return result.rows[0] as {
    id: string;
    slug: string;
    name: string;
    fields: EntityField[];
  };
}

const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().optional(),
  filterField: z.string().regex(/^[a-z][a-z0-9_]*$/).optional(),
  filterValue: z.string().optional(),
});

router.get('/', async (req, res, next) => {
  try {
    const entity = await getEntityBySlug(getSlugParam(req));
    const query = listQuerySchema.parse(req.query);
    const offset = (query.page - 1) * query.limit;

    const conditions: string[] = ['entity_id = $1', 'deleted_at IS NULL'];
    const params: unknown[] = [entity.id];

    if (query.search) {
      params.push(`%${query.search}%`);
      conditions.push(`data::text ILIKE $${params.length}`);
    }

    if (query.filterField && query.filterValue !== undefined) {
      params.push(query.filterField, query.filterValue);
      conditions.push(`data ->> $${params.length - 1} = $${params.length}`);
    }

    const whereClause = conditions.join(' AND ');

    const [rowsResult, countResult] = await Promise.all([
      pool.query(
        `SELECT id, entity_id, data, slot_key, version, created_at, updated_at
         FROM records
         WHERE ${whereClause}
         ORDER BY created_at DESC
         LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        [...params, query.limit, offset],
      ),
      pool.query(
        `SELECT COUNT(*)::int AS total FROM records WHERE ${whereClause}`,
        params,
      ),
    ]);

    const total = countResult.rows[0].total as number;

    res.json({
      data: rowsResult.rows,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const entity = await getEntityBySlug(getSlugParam(req));
    const result = await pool.query(
      `SELECT id, entity_id, data, slot_key, version, created_at, updated_at
       FROM records
       WHERE id = $1 AND entity_id = $2 AND deleted_at IS NULL`,
      [req.params.id, entity.id],
    );
    if (!result.rows[0]) {
      throw new AppError('Registro não encontrado.', 404, 'RECORD_NOT_FOUND');
    }
    res.json({ data: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const entity = await getEntityBySlug(getSlugParam(req));
    const validator = buildRecordValidator(entity.fields, false);
    const validatedData = validator.parse(req.body?.data ?? req.body);
    const slotKey: string | null =
      typeof req.body?.slot_key === 'string' && req.body.slot_key.trim()
        ? req.body.slot_key.trim()
        : null;

    const result = await pool.query(
      `INSERT INTO records (entity_id, data, slot_key, created_by)
       VALUES ($1, $2::jsonb, $3, $4)
       RETURNING id, entity_id, data, slot_key, version, created_at, updated_at`,
      [entity.id, JSON.stringify(validatedData), slotKey, req.user?.sub ?? null],
    );

    await pool.query(
      `INSERT INTO audit_logs (action, target_type, target_id, actor_id, new_data)
       VALUES ('INSERT', 'record', $1, $2, $3::jsonb)`,
      [result.rows[0].id, req.user?.sub ?? null, JSON.stringify(result.rows[0])],
    );

    res.status(201).json({ data: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const entity = await getEntityBySlug(getSlugParam(req));
    const validator = buildRecordValidator(entity.fields, true);
    const validatedPatch = validator.parse(req.body?.data ?? req.body);
    const expectedVersion: number | undefined =
      typeof req.body?.version === 'number' ? req.body.version : undefined;

    const currentRes = await pool.query(
      `SELECT id, data, version
       FROM records
       WHERE id = $1 AND entity_id = $2 AND deleted_at IS NULL`,
      [req.params.id, entity.id],
    );
    const current = currentRes.rows[0];
    if (!current) {
      throw new AppError('Registro não encontrado.', 404, 'RECORD_NOT_FOUND');
    }
    if (expectedVersion !== undefined && current.version !== expectedVersion) {
      throw new AppError(
        'Conflito de edição: este registro foi alterado por outro usuário. Recarregue os dados.',
        409,
        'VERSION_CONFLICT',
      );
    }

    const merged = { ...current.data, ...validatedPatch };
    const updatedRes = await pool.query(
      `UPDATE records
       SET data = $1::jsonb, version = version + 1, updated_at = now()
       WHERE id = $2 AND entity_id = $3 AND deleted_at IS NULL
       RETURNING id, entity_id, data, slot_key, version, created_at, updated_at`,
      [JSON.stringify(merged), req.params.id, entity.id],
    );

    await pool.query(
      `INSERT INTO audit_logs (action, target_type, target_id, actor_id, old_data, new_data)
       VALUES ('UPDATE', 'record', $1, $2, $3::jsonb, $4::jsonb)`,
      [
        updatedRes.rows[0].id,
        req.user?.sub ?? null,
        JSON.stringify(current.data),
        JSON.stringify(updatedRes.rows[0].data),
      ],
    );

    res.json({ data: updatedRes.rows[0] });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const entity = await getEntityBySlug(getSlugParam(req));
    const result = await pool.query(
      `UPDATE records
       SET deleted_at = now(), updated_at = now()
       WHERE id = $1 AND entity_id = $2 AND deleted_at IS NULL
       RETURNING id`,
      [req.params.id, entity.id],
    );
    if (!result.rows[0]) {
      throw new AppError('Registro não encontrado.', 404, 'RECORD_NOT_FOUND');
    }

    await pool.query(
      `INSERT INTO audit_logs (action, target_type, target_id, actor_id)
       VALUES ('SOFT_DELETE', 'record', $1, $2)`,
      [result.rows[0].id, req.user?.sub ?? null],
    );

    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
