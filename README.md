# FSY Planner 2027

Aplicação web para planejamento de atividades do evento **FSY 2027** (05/Fev – 10/Fev/2027).
Construída conforme o PRD "FSY Planner 2027: Master Prompt e Especificação Técnica (V3)".

## Stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS** + **shadcn/ui** (Radix Primitives) + **Lucide Icons**
- **Supabase** (PostgreSQL, Auth, Row Level Security)
- **Server Actions** + **Zod** (mutações validadas)
- **jose** (sessão JWT de companhia) · **bcryptjs** (hash de senha de companhia)
- Hospedagem: **Vercel** (front) + **Supabase** (plano gratuito)

## Estrutura

```
app/
  login/            Tela de login (Companhia + Liderança)
  dashboard/        Dashboard (Casal Diretor / Coord. / Coord. Assist. / Companhia)
  agenda/           Agenda e cards de atividades
  admin/            Painel do Casal Diretor (CRUD)
  actions/          Server Actions (auth, plans, companies, events, scripture)
components/
  ui/               Componentes shadcn
  agenda/ dashboard/ admin/  Telas
lib/
  supabase/         Clientes (browser, server, admin/service-role)
  auth.ts session.ts  Sessão (JWT companhia + Supabase Auth)
  validations.ts    Schemas Zod
supabase/
  schema.sql        Schema completo + RLS + RPC (UPSERT)
  seed.sql          Dados de exemplo
.github/workflows/backup.yml  Backup diário (cron 03:00)
```

## Passos que exigem ação manual (não automatizáveis aqui)

### 1. Criar o projeto no Supabase
1. Crie uma conta/org em <https://supabase.com> e um **novo projeto**.
2. Abra **SQL Editor** e rode o conteúdo de `supabase/schema.sql`.
3. (Opcional) Rode `supabase/seed.sql` para dados de exemplo.
4. Em **Project Settings > API**, copie:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (⚠️ nunca exponha no navegador)
5. Gere um segredo de sessão: `openssl rand -base64 32` → `SESSION_SECRET`.

> **Já tinha aplicado o schema antigo?** Rode `supabase/migrations/0002_roles_and_activity_type.sql`
> no SQL Editor para migrar os papéis (STAFF → Casal Diretor) e os `target_roles`.

### 2. Configurar variáveis de ambiente
Crie `.env.local` (já existe um de exemplo em `.env.example`):

```env
NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
SESSION_SECRET=...
```

### 3. Criar as contas de Liderança (Casal Diretor, Coordenadores e Coord. Assistentes)
- Em **Authentication > Users > Add user**, crie os usuários com e-mail e senha.
- O trigger `handle_new_user` cria automaticamente o perfil com role `ASSISTANT_COORDINATOR`.
- Para mudar o papel de alguém, rode no SQL Editor:
  ```sql
  update public.profiles set role = 'DIRECTOR' where id = 'UUID-DO-USUARIO';
  -- ou 'COORDINATOR' (Coordenador) / 'ASSISTANT_COORDINATOR' (Coord. Assistente)
  ```
  (o UUID está em Authentication > Users).

### 4. Cadastrar companhias e senhas
- Faça login como **Casal Diretor** e use **/admin → Companhias**.
- A senha da companhia é gravada como hash bcrypt (gerado pela Server Action).
- No mesmo formulário você cadastra os **nomes dos consultores** e atribui os
  **Coordenadores Assistentes** (masculino/feminino).

### 5. Rodar localmente

```bash
npm install
npm run dev        # http://localhost:3000
```

### 6. Deploy (Vercel)
1. Suba o repositório para o GitHub.
2. Importe no Vercel e adicione as mesmas variáveis de ambiente (abaixo).
3. O Vercel detecta Next.js automaticamente.

### 7. Backup automático (gratuito)
O workflow `.github/workflows/backup.yml` roda `pg_dump` diariamente às **03:00** e
envia o `.sql.gz` para o **Cloudflare R2** (10 GB grátis) + artifact do GitHub.

Configure estes **GitHub Actions secrets** no repositório:

| Secret | Valor |
|---|---|
| `SUPABASE_DB_HOST` | `db.SEU-PROJETO.supabase.co` |
| `SUPABASE_DB_PASSWORD` | Senha do banco (Project Settings > Database) |
| `R2_ENDPOINT_URL` | `https://<account_id>.r2.cloudflarestorage.com` |
| `R2_ACCESS_KEY_ID` | Access Key do R2 |
| `R2_SECRET_ACCESS_KEY` | Secret Key do R2 |
| `R2_BUCKET` | Nome do bucket |

Para restaurar: baixe o `.sql.gz`, descompacte e execute no **SQL Editor** do Supabase.

---

## Decisões técnicas / extensões documentadas

1. **`activity_plans.profile_id` (extensão ao PRD)** — o schema original só
   permitia planejamento por companhia (`company_id`). Foi adicionada a coluna
   anulável `profile_id` para que a **liderança** (Casal Diretor, Coordenadores
   e Coord. Assistentes) também salve planejamentos individuais (com `CHECK` garantindo que cada
   linha é *ou* de companhia *ou* de perfil).
2. **UPSERT** — implementado via função RPC `save_activity_plan` com
   `ON CONFLICT ... DO UPDATE SET planning_text = EXCLUDED.planning_text,
   updated_at = now()`, exatamente como exigido no PRD (seção 8.2).
3. **RLS** — todo acesso a dados passa por **Server Actions** usando a
   `service_role` (que ignora RLS), com autorização (RBAC) aplicada no código.
   As chaves `anon`/`authenticated` expostas ao navegador não têm acesso direto
   às tabelas.
4. **Fuso horário** — os horários dos eventos são interpretados em
   `America/Sao_Paulo` (UTC-3, sem horário de verão).
5. **Salvamento explícito** — botão "Salvar Planejamento" com estados
   (desabilitado / "Alterações não salvas" / "Salvando..." / Toast verde).
   Toasts no topo da tela; botões de ação mobile ≥ 44px.

## RBAC (resumo)

| Funcionalidade | Casal Diretor | Coordenador | Coord. Assistentes | Companhias (Consultores) |
|---|---|---|---|---|
| Cadastrar companhias/senhas | ✅ | ✅ | — | — |
| Gestão de eventos (CRUD) | ✅ | ✅ | — | — |
| Dashboard | Visão global | Visão global | Suas companhias (somente leitura) | Própria companhia |
| Preencher/salvar planejamento | Eventos "Casal Diretor" | Eventos "Coordenadores" | — (somente visualização) | Eventos "Consultores" |

> **Casal Diretor** e **Coordenadores** são **admins** (poder total). **Coord. Assistentes**
> têm acesso **somente de visualização**. **Consultores** preenchem o planejamento da sua companhia.
