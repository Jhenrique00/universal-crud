import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from './app';

describe('API integration checks', () => {
  const app = createApp();

  it('GET /api/health retorna status ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', service: 'universal-crud-api' });
  });

  it('GET /api/entities sem token retorna 401 padronizado', async () => {
    const res = await request(app).get('/api/entities');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('rota inexistente retorna 404 padronizado', async () => {
    const res = await request(app).get('/api/nao-existe');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
