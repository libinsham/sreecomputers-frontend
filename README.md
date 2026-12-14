# Sree Computers — Next.js Frontend

A separate Next.js App Router frontend for the existing Sree Computers Django REST API. This folder is frontend-only; it does not modify or replace the Django backend or its PostgreSQL database.

## Stack

- Next.js 16.4.5 (App Router)
- React 19.3.1
- TypeScript
- Tailwind CSS 4.3.5 (available for utility styling) plus shared application CSS
- lucide-react icons

Node.js 20.9 or newer is required by the current Next.js installation guide.

## 1. Place the folder

Extract this folder next to the existing `backend` and `mobile` folders:

```text
Sree_Computers_Full_Project/
├── backend/
├── frontend/       <-- this package
├── mobile/
├── docs/
└── scripts/
```

Do not put this Next.js project inside `backend/static/` and do not delete the existing HTML frontend until the new frontend has been verified.

## 2. Configure the API proxy

Copy the example environment file:

### Windows PowerShell

```powershell
Copy-Item .env.example .env.local
```

### macOS / Linux

```bash
cp .env.example .env.local
```

By default the browser calls the same-origin `/backend-api/` path. Next.js rewrites that path server-side to `http://127.0.0.1:8000/api/v1/`. This avoids opening Django CORS to the browser during local development.

If Django runs elsewhere, set `DJANGO_API_INTERNAL_URL` in `.env.local`, for example:

```env
NEXT_PUBLIC_API_BASE_URL=/backend-api
DJANGO_API_INTERNAL_URL=http://192.168.1.25:8000
```

Keep `NEXT_PUBLIC_API_BASE_URL` as `/backend-api` when using this proxy. Do not put secrets in any `NEXT_PUBLIC_` variable.

## 3. Install and run

Open a terminal in this `frontend` folder:

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

Start the Django API separately in another terminal (usually `http://127.0.0.1:8000`). The frontend will not load business data until the API is running, its migrations have been applied, and you sign in with a valid Django user.

## 4. Production checks

```bash
npm run typecheck
npm run lint
npm run build
npm run start
```

Set `DJANGO_API_INTERNAL_URL` to the private/internal address of the Django API at deployment. Use HTTPS for the public Next.js application and API.

## 5. Routes included

| Next.js route | Django API source |
|---|---|
| `/login` | `POST /auth/login/`, `GET /auth/me/` |
| `/dashboard` | `GET /dashboard/` |
| `/crm/leads` | `/crm/leads/` |
| `/crm/customers` | `/crm/customers/` |
| `/catalog/products` | `/catalog/products/` |
| `/inventory/stock` | `/inventory/stock/units/` |
| `/inventory/suppliers` | `/inventory/suppliers/` |
| `/inventory/purchase-orders` | `/inventory/purchase-orders/` |
| `/inventory/receipts` | `/inventory/receipts/` |
| `/sales/quotations` | `/sales/quotations/` |
| `/sales/orders` | `/sales/orders/` |
| `/finance/invoices` | `/sales/invoices/` |
| `/finance/payments` | `/sales/payments/` |
| `/finance/credit-notes` | `/sales/credit-notes/` |
| `/reports` | `/reports/` |
| `/reports/[slug]` | `/reports/{slug}/` and CSV `?export=csv` |
| `/settings` | `/company-settings/` |

All API paths are relative to `/api/v1/`.

## 6. Current frontend scope

Included now:

- Responsive light-theme application shell with navy sidebar and role-filtered navigation.
- Login against the existing JWT login endpoint.
- Access-token refresh and sign-out requests.
- Dashboard cards backed by `GET /dashboard/` (no invented demo metrics are shown when the API returns no data).
- API-backed list/search/refresh screens for leads, customers, products, stock units, suppliers, purchase orders, receipts, quotations, sales orders, invoices, payments and credit notes.
- Basic create dialogs for leads, customers, products, suppliers and payments.
- Report index driven by the role-filtered API response, date-filtered report viewer, CSV download and print layout.
- Company settings view/edit form; save button is only shown to the Super Admin role.
- API proxy rewrites, TypeScript configuration and lint/build scripts.

Still to implement or deepen after the first local run:

- Full multi-line quotation and sales-order builders and their status actions.
- Purchase-order builder, goods-receiving workflow with per-unit serial-number fields, and PO detail timeline.
- Invoice issuance flow from a confirmed order with exact available serial-unit selection.
- Invoice detail/payment allocation, cancellation and credit-note creation screens, plus inline PDF preview/download actions.
- Customer/lead duplicate warning dialog and lead conversion/follow-up UI.
- User administration screens, notification centre and richer dashboard charts.
- Production authentication hardening via a reviewed HttpOnly-cookie / server-side session approach.

The Django API remains the authority for validation, GST, stock, financial-year numbering and role permissions. UI navigation filtering is not a security boundary.

## 7. Authentication note

This starter stores JWT access and refresh tokens in `sessionStorage` for local development. This is intentionally called out as a development implementation, not the final production security design. Before production, implement a reviewed same-origin BFF or secure HttpOnly-cookie session, CSRF protections for state-changing requests, and deployment-specific security headers.

## 8. Troubleshooting

- **API connection error:** ensure Django is running at the `DJANGO_API_INTERNAL_URL` address and `/health/` responds.
- **401 after login:** check system time, JWT settings and the API login endpoint.
- **403 on a menu page:** the account's role is not allowed to access that API; the backend is enforcing the permission.
- **Empty list:** confirm the database has records and the relevant app migrations were applied.
- **Port 3000 is occupied:** run `npm run dev -- --port 3001` and open `http://localhost:3001`.

This frontend package is a development starting point. Run the typecheck, lint and production build locally and complete the remaining workflows above before treating it as a finished production UI.
