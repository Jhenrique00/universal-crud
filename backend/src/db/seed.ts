import bcrypt from 'bcryptjs';
import { pool, closePool } from './pool';

/**
 * Dados de demonstração CLARAMENTE FICTÍCIOS.
 * Não use estas credenciais em produção.
 */
async function seed() {
  const adminHash = await bcrypt.hash('demo-admin-1234', 10);
  const userHash = await bcrypt.hash('demo-user-1234', 10);

  const adminRes = await pool.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, 'admin')
     ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
     RETURNING id`,
    ['Admin Demo (Fictício)', 'admin@demo.example.com', adminHash],
  );

  await pool.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, 'user')
     ON CONFLICT (email) DO NOTHING`,
    ['Usuário Demo (Fictício)', 'user@demo.example.com', userHash],
  );

  const adminId: string = adminRes.rows[0].id;

  const clientesRes = await pool.query(
    `INSERT INTO entities (slug, name, description, is_core, fields, created_by)
     VALUES ($1, $2, $3, true, $4::jsonb, $5)
     ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
     RETURNING id`,
    [
      'clientes',
      'Clientes',
      'Entidade núcleo fictícia de demonstração para cadastro de clientes.',
      JSON.stringify([
        { key: 'nome', label: 'Nome', type: 'text', required: true },
        { key: 'email', label: 'E-mail', type: 'email', required: true },
        { key: 'status', label: 'Status', type: 'select', options: ['ativo', 'inativo'], required: true },
      ]),
      adminId,
    ],
  );

  const clientesId: string = clientesRes.rows[0].id;

  const existing = await pool.query(
    'SELECT COUNT(*)::int AS total FROM records WHERE entity_id = $1',
    [clientesId],
  );

  if (existing.rows[0].total === 0) {
    const demoClientes = [
      { nome: 'Ana Souza (Fictício)', email: 'ana@exemplo.invalid', status: 'ativo' },
      { nome: 'Bruno Lima (Fictício)', email: 'bruno@exemplo.invalid', status: 'ativo' },
      { nome: 'Carla Mendes (Fictício)', email: 'carla@exemplo.invalid', status: 'inativo' },
    ];

    for (const c of demoClientes) {
      await pool.query(
        'INSERT INTO records (entity_id, data, created_by) VALUES ($1, $2::jsonb, $3)',
        [clientesId, JSON.stringify(c), adminId],
      );
    }
  }

  console.log('Seed de demonstração (dados fictícios) concluído com sucesso.');
}

if (require.main === module) {
  seed()
    .catch((err) => {
      console.error('Erro ao executar seed:', err);
      process.exitCode = 1;
    })
    .finally(() => closePool());
}
