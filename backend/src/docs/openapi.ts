export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'CRUD Universal API',
    version: '1.0.0',
    description:
      'API REST modular para criação e administração de entidades configuráveis com validação dinâmica, paginação, busca, filtros, autenticação JWT e controle de permissões.',
  },
  servers: [{ url: '/api', description: 'API v1' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    '/health': {
      get: {
        security: [],
        summary: 'Verifica saúde da API',
        responses: { '200': { description: 'OK' } },
      },
    },
    '/auth/register': {
      post: {
        security: [],
        summary: 'Cadastra novo usuário',
        responses: { '201': { description: 'Usuário criado' }, '409': { description: 'E-mail já cadastrado' } },
      },
    },
    '/auth/login': {
      post: {
        security: [],
        summary: 'Autentica usuário e retorna token JWT',
        responses: { '200': { description: 'Token gerado' }, '401': { description: 'Credenciais inválidas' } },
      },
    },
    '/entities': {
      get: { summary: 'Lista todas as entidades configuradas', responses: { '200': { description: 'Lista de entidades' } } },
      post: { summary: 'Cria uma nova entidade (somente admin)', responses: { '201': { description: 'Entidade criada' } } },
    },
    '/entities/{slug}/records': {
      get: {
        summary: 'Lista registros com paginação, busca e filtros',
        parameters: [
          { name: 'slug', in: 'path', required: true, schema: { type: 'string' } },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'filterField', in: 'query', schema: { type: 'string' } },
          { name: 'filterValue', in: 'query', schema: { type: 'string' } },
        ],
        responses: { '200': { description: 'Página de registros' } },
      },
      post: {
        summary: 'Cria novo registro validado pelo schema da entidade',
        parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '201': { description: 'Registro criado' } },
      },
    },
    '/entities/{slug}/records/{id}': {
      get: { summary: 'Busca registro por ID', responses: { '200': { description: 'Registro encontrado' } } },
      put: { summary: 'Atualiza registro (suporta optimistic locking via version)', responses: { '200': { description: 'Registro atualizado' } } },
      delete: { summary: 'Remove registro (soft delete)', responses: { '204': { description: 'Removido' } } },
    },
  },
};
