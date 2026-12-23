import { describe, it, expect } from 'vitest';
import { buildRecordValidator, EntityField } from './dynamicSchema';

describe('buildRecordValidator (unit)', () => {
  const fields: EntityField[] = [
    { key: 'nome', label: 'Nome', type: 'text', required: true },
    { key: 'email', label: 'E-mail', type: 'email', required: true },
    { key: 'idade', label: 'Idade', type: 'number', required: false },
    { key: 'status', label: 'Status', type: 'select', options: ['ativo', 'inativo'], required: true },
  ];

  it('valida dados corretos', () => {
    const schema = buildRecordValidator(fields);
    const parsed = schema.parse({
      nome: 'Ana Souza (Fictício)',
      email: 'ana@exemplo.invalid',
      idade: 30,
      status: 'ativo',
    });
    expect(parsed.nome).toBe('Ana Souza (Fictício)');
  });

  it('rejeita e-mail inválido e campos extras', () => {
    const schema = buildRecordValidator(fields);
    const res = schema.safeParse({
      nome: 'Ana',
      email: 'nao-e-email',
      status: 'ativo',
      extra: 'nao-permitido',
    });
    expect(res.success).toBe(false);
  });

  it('permite atualização parcial quando partial=true', () => {
    const schema = buildRecordValidator(fields, true);
    const parsed = schema.parse({ status: 'inativo' });
    expect(parsed).toEqual({ status: 'inativo' });
  });
});
