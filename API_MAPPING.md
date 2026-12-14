# Frontend-to-Django API mapping

Base path: `/api/v1/` (proxied through Next.js `/backend-api/`).

| Feature | Method | API path |
|---|---|---|
| Login | POST | `/auth/login/` |
| Refresh | POST | `/auth/refresh/` |
| Logout | POST | `/auth/logout/` |
| Current user | GET | `/auth/me/` |
| Dashboard | GET | `/dashboard/` |
| Leads | GET/POST/PATCH | `/crm/leads/` |
| Lead duplicates | GET | `/crm/leads/duplicates/?phone=...&email=...` |
| Lead conversion | POST | `/crm/leads/{id}/convert/` |
| Customers | GET/POST/PATCH | `/crm/customers/` |
| Follow-ups | GET/POST | `/crm/follow-ups/` |
| Products | GET/POST/PATCH | `/catalog/products/` |
| Suppliers | GET/POST/PATCH | `/inventory/suppliers/` |
| Purchase orders | GET/POST/PATCH | `/inventory/purchase-orders/` |
| Mark PO ordered | POST | `/inventory/purchase-orders/{id}/mark-ordered/` |
| Goods receipts | GET/POST | `/inventory/receipts/` |
| Stock units | GET | `/inventory/stock/units/` |
| Stock movements | GET | `/inventory/stock/movements/` |
| Stock adjustments | POST | `/inventory/stock/adjustments/` |
| Quotations | GET/POST/PATCH | `/sales/quotations/` |
| Quotation actions | POST | `/sales/quotations/{id}/mark-sent/`, `/accept/`, `/reject/`, `/convert-to-order/` |
| Sales orders | GET/POST/PATCH | `/sales/orders/` |
| Confirm order | POST | `/sales/orders/{id}/confirm/` |
| Issue invoice | POST | `/sales/orders/{id}/issue-invoice/` |
| Invoices | GET | `/sales/invoices/` |
| Invoice PDF | GET | `/sales/invoices/{id}/pdf/` |
| Cancel invoice | POST | `/sales/invoices/{id}/cancel/` |
| Create credit note against invoice | POST | `/sales/invoices/{id}/credit-notes/` |
| Payments | GET/POST | `/sales/payments/` |
| Credit notes | GET | `/sales/credit-notes/` |
| Report index | GET | `/reports/` |
| Report data | GET | `/reports/{slug}/?from=YYYY-MM-DD&to=YYYY-MM-DD` |
| Report CSV | GET | `/reports/{slug}/?from=...&to=...&export=csv` |
| Company settings | GET/PATCH | `/company-settings/` |
| GST states | GET | `/gst/states/` |

Do not reproduce business rules in React. The Django services and permissions are authoritative.
