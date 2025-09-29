# Site de Controle de Platinas e Conquistas

## Visão Geral

Este projeto visa a criação de um site web completo para o controle de platinas/troféus e conquistas de jogos, com foco em persistência de dados, integração com plataformas de jogos populares (Xbox, PSN, Steam/PC) e um Assistente Inteligente de Troféus. O objetivo é fornecer uma ferramenta robusta e amigável para jogadores acompanharem seu progresso e otimizarem suas estratégias de conquista.

## Requisitos Principais

### 1. Persistência de Dados

*   **Banco de Dados:** PostgreSQL (ou similar) para garantir a integridade e escalabilidade dos dados.
*   **Backups:** Agendamento de backups diários/semanais com rota de restauração.
*   **Import/Export:** Funcionalidade de importação e exportação de dados em formatos JSON e CSV.

### 2. Autenticação e Segurança

*   **Autenticação:** Registro e login de usuários via e-mail e senha (com hash bcrypt).
*   **Sessões:** Gerenciamento de sessões seguras (JWT ou cookies seguros).
*   **Recuperação de Senha:** Fluxo de recuperação de senha via e-mail.
*   **Segurança:** Proteção contra XSS, CSRF, SQLi, rate limiting em endpoints sensíveis.

### 3. Interfaces

*   **Frontend:** Aplicação web responsiva (mobile-first) em português (pt-BR).
*   **Acessibilidade:** Componentes acessíveis para garantir a usabilidade por todos os usuários.

### 4. Plataformas Suportadas

*   **Integração Automática:** Xbox, PSN (PS4/PS5), Steam/PC.
*   **Informacional:** Nintendo Switch (para registro manual).
*   **Conexão:** OAuth para plataformas que suportam; Gamertag/ID manual para outras.

### 5. Assistente Inteligente de Troféus

*   **Painel:** Exibição de troféus faltantes, sugestão de ordem/rotas de conquista.
*   **Mini-guides:** Geração de mini-guias passo a passo, dicas e estratégias (com IA).
*   **Gerenciamento:** Marcar troféus como "vou tentar agora", criar rotinas/checklists.
*   **Aprendizado:** Priorização de sugestões baseadas no histórico e preferências do usuário.

### 6. API REST

*   **Documentação:** API RESTful versionada (ex: `/api/v1`) e documentada.
*   **Endpoints:** Cobertura para autenticação, gerenciamento de jogos, troféus, integrações, import/export e assistente.

## Modelagem de Dados (Esquema Sugerido)

O banco de dados será modelado com as seguintes tabelas principais:

*   `usuarios`: Gerencia informações de usuários.
*   `plataformas`: Armazena as plataformas de jogos suportadas.
*   `jogos`: Detalhes dos jogos associados a cada usuário.
*   `trofeus`: Informações sobre os troféus/conquistas de cada jogo.
*   `integracoes`: Detalhes das contas de plataformas de jogos conectadas.
*   `import_logs`: Registro de operações de importação de dados.
*   `assistente_actions`: Ações e sugestões geradas pelo assistente.

Serão incluídos scripts de migração SQL para a criação e atualização do esquema do banco de dados.

## Arquitetura Técnica Sugerida

### Frontend

*   **Tecnologia:** React + TypeScript + Tailwind CSS (ou Next.js para SSR).
*   **Funcionalidades:** PWA para notificações e cache offline.

### Backend

*   **Tecnologia:** Node.js + TypeScript + Express ou NestJS.
*   **Autenticação:** JWT.
*   **ORM:** Prisma ou TypeORM.

### Banco de Dados

*   **Tecnologia:** PostgreSQL.

### Jobs/Sincronização

*   **Tecnologia:** Redis + BullMQ (para filas) ou cron jobs com worker.

### Armazenamento de Arquivos

*   **Tecnologia:** S3-compatible (DigitalOcean Spaces, AWS S3) para capas de jogos e backups.

### Deploy

*   **Orquestração:** Docker Compose / Kubernetes.
*   **Plataformas:** Vercel/Netlify para frontend; Railway/Render/DigitalOcean App para backend + DB, ou Docker + VPS.

## Fluxo de Integração com Plataformas

*   **Xbox:** Preferência por OAuth (Microsoft Identity); fallback para Gamertag e Xbox Web API/Graph. Sync incremental e tratamento de rate-limits.
*   **PSN:** API oficial (se disponível); fallback para scraping autorizado ou importação manual via token/export.
*   **Steam/PC:** Steam Web API (requer API key). Upload de JSON/CSV exportado de outras plataformas.
*   **Fallback:** Importação manual via JSON/CSV com instruções claras quando APIs não forem viáveis.

**Observação:** As permissões necessárias para cada integração serão explicitadas, e a autorização do usuário será solicitada no fluxo de consentimento. Falhas serão logadas e o status exibido ao usuário.

## Assistente Inteligente de Troféus (Detalhado)

*   **Funcionalidades:** Lista priorizada de troféus faltantes, mini-guides gerados por IA, sugestão de rotas otimizadas, status pessoal de troféus, checklists e lembretes.
*   **Implementação:** Microsserviço/rota no backend para cálculo de sugestões (cron job e on-demand). Integração opcional com modelo de linguagem via API externa para geração de textos (com limite e caching).

## UI/UX (Diretrizes)

*   **Dashboard:** Resumo geral (platinas, jogos, progresso), cards de "Ações sugeridas" do assistente.
*   **Lista de Jogos:** Busca, filtros, ordenação, barra de progresso, botão "Marcar platina".
*   **Página do Jogo:** Detalhes, lista de troféus com filtros, botões rápidos, seção "Assistente".
*   **Import/Export:** Interface drag-and-drop, preview antes da importação.
*   **Integrações:** Página de configurações com status de sync.
*   **Assistente:** Painel lateral ou modal com sugestões e checklists.

## Deploy & DevOps

*   **Docker:** Dockerfile para frontend e backend; `docker-compose.yml` com serviços (app, db, redis, worker).
*   **Variáveis de Ambiente:** Configuração de `DATABASE_URL`, `JWT_SECRET`, `BCRYPT_SALT_ROUNDS`, chaves OAuth, chaves S3, `STEAM_API_KEY`.
*   **Scripts:** `npm run migrate`, `npm run seed`, `npm run backup`, `npm run restore`.
*   **Documentação:** Configuração de serviços de terceiros (Microsoft OAuth, Steam API key, SMTP).

## Critérios de Aceite / QA

*   Persistência de dados após logout/login.
*   Sincronização correta de jogos e conquistas após integração.
*   Importação/exportação de dados sem perda.
*   Dashboard com informações precisas.
*   Assistente com sugestões relevantes e mini-guides.
*   Segurança básica (senhas hashed, endpoints protegidos, inputs validados).
*   Responsividade em mobile e desktop.

## Documentação a Ser Entregue

*   `README.md` com instruções de instalação, execução local (Docker) e deploy em cloud.
*   Documentação de Endpoints (ex: OpenAPI spec simples).
*   Migrations e seed data de exemplo.
*   GUI screenshots (wireframes) ou pequenas mockups.

## Extras Opcionais

*   Notificações push para novas conquistas.
*   Dark mode e temas.
*   Funcionalidades sociais (compartilhamento de platinas).
*   Ranking/leaderboard entre amigos (privado).

## Instruções de Deploy

Devido a limitações no ambiente de sandbox, não foi possível executar e testar o deploy completo via Docker aqui. No entanto, o projeto foi estruturado para ser facilmente implantado. Abaixo estão as instruções para deploy:

### 1. Configuração de Variáveis de Ambiente

Crie um arquivo `.env` na raiz do diretório `backend` com as seguintes variáveis:

```
DATABASE_URL="postgresql://user:password@db:5432/platinum_tracker_db"
JWT_SECRET=sua_chave_secreta_jwt_aqui
BCRYPT_SALT_ROUNDS=10
# Adicione aqui as chaves de API e segredos para integrações (Xbox, PSN, Steam) e S3
XBOX_CLIENT_ID=...
XBOX_CLIENT_SECRET=...
PSN_CLIENT_ID=...
PSN_CLIENT_SECRET=...
STEAM_API_KEY=...
S3_ACCESS_KEY_ID=...
S3_SECRET_ACCESS_KEY=...
S3_BUCKET_NAME=...
```

### 2. Execução Local com Docker Compose (Recomendado)

Para executar o projeto localmente usando Docker Compose, siga estes passos:

1.  Certifique-se de ter o Docker e o Docker Compose instalados em sua máquina.
2.  Navegue até o diretório raiz do projeto (`platinum_tracker`).
3.  Execute o comando para construir e iniciar os serviços:
    ```bash
    docker-compose up --build
    ```
4.  Após os serviços estarem em execução, você pode executar as migrações do Prisma e o seed de dados:
    ```bash
    docker-compose exec backend npx prisma migrate deploy
    docker-compose exec backend npm run seed
    ```
5.  O frontend estará acessível em `http://localhost:3000` e o backend em `http://localhost:3000` (ou a porta configurada no `docker-compose.yml`).

### 3. Deploy em Produção

Para deploy em produção, as seguintes abordagens são sugeridas:

*   **Frontend (React):** Pode ser implantado em serviços de hospedagem estática como [Vercel](https://vercel.com/) ou [Netlify](https://www.netlify.com/). Basta configurar o diretório de build (`build` após `npm run build`) e conectar seu repositório Git.
*   **Backend (Node.js) e Banco de Dados (PostgreSQL):** Pode ser implantado em plataformas como [Railway](https://railway.app/), [Render](https://render.com/) ou [DigitalOcean App Platform](https://www.digitalocean.com/products/app-platform/). Essas plataformas suportam a implantação de aplicações Node.js e bancos de dados PostgreSQL, além de integrações com Docker.
    *   Configure as variáveis de ambiente conforme o item 1.
    *   Conecte seu repositório Git e configure os comandos de build e start para o backend (`npm run build` e `npm run serve`).
    *   Configure o banco de dados PostgreSQL e conecte-o ao backend usando a `DATABASE_URL` apropriada.
    *   Execute as migrações do Prisma no ambiente de produção após o deploy.

### 4. Backups

Para backups do PostgreSQL, você pode usar ferramentas como `pg_dump` em um cron job ou serviços de backup oferecidos pela sua plataforma de hospedagem de banco de dados. Exemplo de comando `pg_dump`:

```bash
pg_dump -h <DB_HOST> -U <DB_USER> -d <DB_NAME> > backup_$(date +%Y%m%d%H%M%S).sql
```

Para restauração:

```bash
psql -h <DB_HOST> -U <DB_USER> -d <DB_NAME> < backup_file.sql
```

**Observação:** A implementação de backups agendados e rota de restauração deve ser configurada no ambiente de deploy escolhido, utilizando scripts ou funcionalidades da plataforma.
