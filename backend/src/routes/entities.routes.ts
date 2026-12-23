import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db/pool';
import { requireAuth, requireRole } from '../middleware/auth';
import { entityFieldSchema } from '../utils/dynamicSchema';
import { AppError } from '../utils/errors';

const router = Router();

const createEntitySchema = z.object({
  slug: z
    .string()
    .min(2)
    .max(50)
    .regex(/^[a-z][a-z0-9_-]*$/, 'Slug deve usar letras minúsculas, números, _ ou -'),
  name: z.string().min(2).max(80),
  description: z.string().max(300).optional(),
  fields: z.array(entityFieldSchema).min(1),
});

router.use(requireAuth);

router.get('/', async (_req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, slug, name, description, is_core, fields, created_at, updated_at
       FROM entities
       ORDER BY is_core DESC, created_at ASC`,
    );
    res.json({ data: result.rows });
  } catch (err) {
    next(err);
  }
});

router.get('/:slug', async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, slug, name, description, is_core, fields, created_at, updated_at
       FROM entities
       WHERE slug = $1`,
      [req.params.slug],
    );
    if (!result.rows[0]) {
      throw new AppError('Entidade não encontrada.', 404, 'ENTITY_NOT_FOUND');
    }
    res.json({ data: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

router.post('/', requireRole('admin'), async (req, res, next) => {
  try {
    const body = createEntitySchema.parse(req.body);
    const result = await pool.query(
      `INSERT INTO entities (slug, name, description, is_core, fields, created_by)
       VALUES ($1, $2, $3, false, $4::jsonb, $5)
       RETURNING id, slug, name, description, is_core, fields, created_at, updated_at`,
      [
        body.slug,
        body.name,
        body.description ?? null,
        JSON.stringify(body.fields),
        req.user?.sub ?? null,
      ],
    );

    await pool.query(
      `INSERT INTO audit_logs (action, target_type, target_id, actor_id, new_data)
       VALUES ('INSERT', 'entity', $1, $2, $3::jsonb)`,
      [result.rows[0].id, req.user?.sub ?? null, JSON.stringify(result.rows[0])],
    );

    res.status(201).json({ data: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

router.delete('/:slug', requireRole('admin'), async (req, res, next) => {
  try {
    const existing = await pool.query(
      'SELECT id, is_core FROM entities WHERE slug = $1',
      [req.params.slug],
    );
    if (!existing.rows[0]) {
      throw new AppError('Entidade não encontrada.', 404, 'ENTITY_NOT_FOUND');
    }
    if (existing.rows[0].is_core) {
      throw new AppError(
        'Entidades do núcleo protegido não podem ser excluídas.',
        403,
        'CORE_ENTITY_PROTECTED',
      );
    }
    await pool.query('DELETE FROM entities WHERE id = $1', [existing.rows[0].id]);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
