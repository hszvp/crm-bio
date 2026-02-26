# Bio Link SaaS API V1 (Next.js + Prisma + Stripe)

Projeto completo para um SaaS tipo Linktree com autenticação, planos e feature gating no servidor.

## 1) Pré-requisitos (Windows)
- Node.js LTS (18+)
- PostgreSQL (local) **ou** Docker
- Conta Stripe
- (Opcional) Stripe CLI

## 2) Rodar local (copiar e colar)
```bash
copy .env.example .env
npm install
npx prisma migrate dev
npx prisma db seed
npm run dev
```
Abra: `http://localhost:3000`

## 3) Stripe (criar preços)
1. No Stripe Dashboard, crie um produto **Basic** e um **Pro**.
2. Em cada produto, adicione preço mensal em BRL:
   - Basic: `R$ 2,99`
   - Pro: `R$ 9,99`
3. Copie os `price_id` para:
   - `STRIPE_PRICE_BASIC`
   - `STRIPE_PRICE_PRO`
4. Copie a secret key para `STRIPE_SECRET_KEY`.

## 4) Webhook local com Stripe CLI
```bash
stripe login
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```
Copie o `whsec_...` para `STRIPE_WEBHOOK_SECRET`.

## 5) Deploy (Vercel)
1. Suba este repositório no GitHub.
2. Importe no Vercel.
3. Configure todas variáveis do `.env.example`.
4. Configure banco Postgres de produção.
5. Rode migration em produção:
```bash
npx prisma migrate deploy
```
6. No Stripe, configure webhook de produção para:
`https://SEU-DOMINIO/api/webhooks/stripe`

## Endpoints principais
- `GET /api/me`
- `GET/PUT /api/profile`
- `POST /api/links`
- `PUT/DELETE /api/links/:id`
- `POST /api/links/reorder`
- `GET /api/themes`
- `POST /api/billing/checkout`
- `GET /api/billing/portal`
- `POST /api/webhooks/stripe`
- `POST /api/track/view`
- `POST /api/track/click`
- `GET /api/analytics?range=7|30|90`

Contrato OpenAPI: `openapi.yaml`
