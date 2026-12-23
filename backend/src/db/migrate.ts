import fs from 'fs';
import path from 'path';
import { pool, closePool } from './pool';

export async function runMigrations(): Promise<string[]> {
  const migrationsDir = path.join(__dirname, 'migrations');
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id SERIAL PRIMARY KEY,
      filename TEXT UNIQUE NOT NULL,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);

  const applied: string[] = [];

  for (const file of files) {
    const { rowCount } = await pool.query(
      'SELECT 1 FROM schema_migrations WHERE filename = $1',
      [file],
    );
    if (rowCount && rowCount > 0) continue;

    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query(
        'INSERT INTO schema_migrations (filename) VALUES ($1)',
        [file],
      );
      await client.query('COMMIT');
      applied.push(file);
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  return applied;
}

if (require.main === module) {
  runMigrations()
    .then((applied) => {
      console.log(
        applied.length
          ? `Migrações aplicadas: ${applied.join(', ')}`
          : 'Nenhuma migração pendente.',
      );
    })
    .catch((err) => {
      console.error('Erro ao rodar migrações:', err);
      process.exitCode = 1;
    })
    .finally(() => closePool());
}
