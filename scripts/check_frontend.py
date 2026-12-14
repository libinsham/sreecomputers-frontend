from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]
ROUTES = [
    "(auth)/login/page.tsx",
    "(workspace)/dashboard/page.tsx",
    "(workspace)/crm/leads/page.tsx",
    "(workspace)/crm/customers/page.tsx",
    "(workspace)/catalog/products/page.tsx",
    "(workspace)/inventory/stock/page.tsx",
    "(workspace)/inventory/suppliers/page.tsx",
    "(workspace)/inventory/purchase-orders/page.tsx",
    "(workspace)/inventory/receipts/page.tsx",
    "(workspace)/sales/quotations/page.tsx",
    "(workspace)/sales/orders/page.tsx",
    "(workspace)/finance/invoices/page.tsx",
    "(workspace)/finance/payments/page.tsx",
    "(workspace)/finance/credit-notes/page.tsx",
    "(workspace)/reports/page.tsx",
    "(workspace)/reports/[slug]/page.tsx",
    "(workspace)/settings/page.tsx",
]

missing = [route for route in ROUTES if not (ROOT / "src/app" / route).is_file()]
if missing:
    raise SystemExit("Missing route files:\n" + "\n".join(missing))

package = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
for dependency in ("next", "react", "react-dom", "lucide-react"):
    if dependency not in package["dependencies"]:
        raise SystemExit(f"Missing runtime dependency: {dependency}")

required = ["src/lib/api.ts", "src/components/app-shell.tsx", "src/components/resource-page.tsx", "src/app/globals.css", ".env.example", "API_MAPPING.md"]
missing_required = [item for item in required if not (ROOT / item).is_file()]
if missing_required:
    raise SystemExit("Missing required files:\n" + "\n".join(missing_required))

print(f"Frontend structure check passed: {len(ROUTES)} routes and {len(required)} core files present.")
print("This check validates package structure only; install dependencies and run typecheck/build locally.")
