# Universal CRUD (MVP)

Aplicação modular em **React + Vite + TypeScript + Tailwind CSS + shadcn/ui + Zod + Supabase** com núcleo fixo protegido (`Clientes` e `Pedidos`), criação dinâmica de módulos pela interface, paginação, auditoria e proteção contra concorrência real no PostgreSQL.

## 1. Como rodar localmente

1. **Configurar o Supabase:**
   - Abra o painel do seu projeto no Supabase e acesse **SQL Editor**.
   - Execute todo o conteúdo de `supabase/schema.sql` (script idempotente).
   - O script cria `modules`, `records` e `audit_logs`, índices (incluindo índice parcial de registros ativos e índice `UNIQUE` parcial para `slot_key`), triggers, seed inicial (`Clientes` e `Pedidos`), RLS e `GRANT`s do MVP.
2. **Variáveis de ambiente:**
   - Copie `.env.example` para `.env` e preencha:
     ```env
     VITE_SUPABASE_URL=https://seu-projeto.supabase.co
     VITE_SUPABASE_ANON_KEY=sua-chave-anon
     ```
   - Sem `.env` configurado, o app exibe um aviso amigável em vez de tela branca. Nunca envie o `.env` para o Git.
3. **Instalar e executar:**
   ```bash
   npm install
   npm run dev
   ```
4. **Validação e build:**
   ```bash
   npx tsc --noEmit
   npm run build
   ```

> **Sobre o login:** a tela inicial (`admin` + qualquer senha com 4+ caracteres) é uma **autenticação local de demonstração** salva em `localStorage`. Este MVP **não** utiliza Supabase Auth.

## 2. Decisões de Engenharia & Concorrência

- **Proteção do núcleo fixo (`is_core = true`):** travada em 3 camadas — UI (sem botão de excluir), serviço (`supabase.ts` recusa excluir `is_core`) e banco (triggers `BEFORE DELETE` e `BEFORE UPDATE` lançam erro `42501` + política RLS `USING (is_core = false)`).
- **Edição simultânea (`version` / Optimistic Locking):** cada registro possui `version` incrementado automaticamente por trigger `BEFORE UPDATE`. O cliente envia `.eq('version', currentVersion)`; se outro usuário já tiver salvo antes (`0` linhas atualizadas), exibe aviso claro e botão **Recarregar dados**.
- **Reserva simultânea (`slot_key` + `UNIQUE` parcial):** `public.records` possui índice único parcial em `(module_id, slot_key) WHERE deleted_at IS NULL AND slot_key IS NOT NULL`. Dois `INSERT`/`UPDATE` simultâneos para o mesmo horário/slot retornam erro `23505` do Postgres e exibem: *"Este horário/registro já foi reservado por outra pessoa."*
- **Soft Delete (`deleted_at`):** excluir um registro apenas preenche `deleted_at = now()`; listagens filtram `.is('deleted_at', null)` com índice parcial e paginação via `.range(from, to)` + `{ count: 'exact' }` (`20` itens por página).
- **Auditoria (`public.audit_logs`):** triggers `SECURITY DEFINER` em `modules` e `records` gravam `INSERT`, `UPDATE`, `SOFT_DELETE` e `DELETE` com `old_data` e `new_data`. A API possui apenas `GRANT SELECT` (somente leitura na aba **Auditoria**).

## 3. Próximos passos para produção

- Substituir o login local por **Supabase Auth** (ou provedor OIDC/SSO).
- Implementar **RBAC/ABAC no backend** e trocar as políticas RLS abertas (`mvp_*`) por regras restritas por `auth.uid()` / organização.
- Adequação **LGPD**: política de retenção, anonimização e expurgo seguro de registros com `deleted_at` e logs em `audit_logs`.

## 4. Deploy na Vercel ou Netlify

- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Variáveis de ambiente:** `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
