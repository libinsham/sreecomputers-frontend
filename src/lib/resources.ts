export type ColumnDef = { key: string; label: string; kind?: "money" | "date" | "status" | "boolean" };
export type FieldDef = { name: string; label: string; type?: "text" | "email" | "number" | "date" | "textarea" | "select" | "checkbox"; required?: boolean; options?: { label: string; value: string }[]; placeholder?: string };
export type ResourceConfig = {
  title: string;
  description: string;
  endpoint: string;
  singular: string;
  columns: ColumnDef[];
  fields?: FieldDef[];
  createLabel?: string;
  readOnly?: boolean;
};

const choices = (items: string[]) => items.map((item) => ({ label: item.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase()), value: item }));

export const resources: Record<string, ResourceConfig> = {
  leads: {
    title: "Leads", singular: "lead", description: "Track enquiries, ownership and follow-up opportunities.", endpoint: "/crm/leads/?page_size=200",
    columns: [{ key: "name", label: "Lead" }, { key: "phone", label: "Phone" }, { key: "email", label: "Email" }, { key: "source_name", label: "Source" }, { key: "status", label: "Status", kind: "status" }, { key: "priority", label: "Priority", kind: "status" }, { key: "assigned_name", label: "Assigned to" }, { key: "created_at", label: "Created", kind: "date" }],
    fields: [
      { name: "name", label: "Full name", required: true }, { name: "phone", label: "Phone" }, { name: "email", label: "Email", type: "email" },
      { name: "company_name", label: "Company" }, { name: "status", label: "Status", type: "select", options: choices(["new", "contacted", "qualified", "proposal", "won", "lost"]) },
      { name: "priority", label: "Priority", type: "select", options: choices(["low", "normal", "high", "urgent"]) }, { name: "notes", label: "Notes", type: "textarea" },
    ],
  },
  customers: {
    title: "Customers", singular: "customer", description: "Maintain individual and business customer records.", endpoint: "/crm/customers/?page_size=200",
    columns: [{ key: "name", label: "Customer" }, { key: "kind", label: "Type", kind: "status" }, { key: "company_name", label: "Company" }, { key: "phone", label: "Phone" }, { key: "email", label: "Email" }, { key: "gstin", label: "GSTIN" }, { key: "state_code", label: "State" }, { key: "is_active", label: "Active", kind: "boolean" }],
    fields: [
      { name: "name", label: "Customer name", required: true }, { name: "kind", label: "Customer type", type: "select", options: choices(["individual", "business"]) },
      { name: "phone", label: "Phone" }, { name: "email", label: "Email", type: "email" }, { name: "gstin", label: "GSTIN" },
      { name: "state_code", label: "GST state code", placeholder: "e.g. 33 for Tamil Nadu" }, { name: "billing_address", label: "Billing address", type: "textarea" },
    ],
  },
  products: {
    title: "Products", singular: "product", description: "Manage product master, HSN/SAC, tax treatment and serialized inventory rules.", endpoint: "/catalog/products/?page_size=200",
    columns: [{ key: "sku", label: "SKU" }, { key: "name", label: "Product" }, { key: "category_name", label: "Category" }, { key: "brand_name", label: "Brand" }, { key: "hsn_sac", label: "HSN/SAC" }, { key: "tax_rate", label: "GST %" }, { key: "selling_price", label: "Selling price", kind: "money" }, { key: "serialized", label: "Serialized", kind: "boolean" }],
    fields: [
      { name: "sku", label: "SKU", required: true }, { name: "name", label: "Product name", required: true }, { name: "description", label: "Description", type: "textarea" },
      { name: "hsn_sac", label: "HSN/SAC" }, { name: "unit", label: "Unit", placeholder: "Nos" },
      { name: "tax_treatment", label: "Tax treatment", type: "select", options: choices(["taxable", "exempt", "nil", "non_gst"]) },
      { name: "tax_rate", label: "GST rate (%)", type: "number" }, { name: "selling_price", label: "Selling price (₹)", type: "number" },
      { name: "serialized", label: "Track each unit by serial number", type: "checkbox" }, { name: "reorder_level", label: "Reorder level", type: "number" },
    ],
  },
  suppliers: {
    title: "Suppliers", singular: "supplier", description: "Manage supplier contact and GST registration details.", endpoint: "/inventory/suppliers/?page_size=200",
    columns: [{ key: "name", label: "Supplier" }, { key: "contact_person", label: "Contact" }, { key: "phone", label: "Phone" }, { key: "email", label: "Email" }, { key: "gstin", label: "GSTIN" }, { key: "state_code", label: "State" }, { key: "is_active", label: "Active", kind: "boolean" }],
    fields: [
      { name: "name", label: "Supplier name", required: true }, { name: "contact_person", label: "Contact person" }, { name: "phone", label: "Phone" },
      { name: "email", label: "Email", type: "email" }, { name: "gstin", label: "GSTIN" }, { name: "state_code", label: "State code" }, { name: "address", label: "Address", type: "textarea" },
    ],
  },
  stock: {
    title: "Stock units", singular: "stock unit", description: "Review serialized stock units and their current availability.", endpoint: "/inventory/stock/units/?page_size=200", readOnly: true,
    columns: [{ key: "product_sku", label: "SKU" }, { key: "serial_number", label: "Serial number" }, { key: "status", label: "Status", kind: "status" }, { key: "purchase_cost", label: "Unit cost", kind: "money" }, { key: "warranty_start", label: "Warranty start", kind: "date" }, { key: "warranty_end", label: "Warranty end", kind: "date" }, { key: "received_at", label: "Received", kind: "date" }],
  },
  "purchase-orders": {
    title: "Purchase orders", singular: "purchase order", description: "Review supplier orders and goods-receiving progress.", endpoint: "/inventory/purchase-orders/?page_size=200", readOnly: true,
    columns: [{ key: "number", label: "PO number" }, { key: "supplier_name", label: "Supplier" }, { key: "order_date", label: "Order date", kind: "date" }, { key: "expected_date", label: "Expected", kind: "date" }, { key: "status", label: "Status", kind: "status" }, { key: "grand_total", label: "Total", kind: "money" }],
  },
  receipts: {
    title: "Goods receipts", singular: "receipt", description: "Review posted goods receipts and their purchase-order references.", endpoint: "/inventory/receipts/?page_size=200", readOnly: true,
    columns: [{ key: "number", label: "Receipt" }, { key: "purchase_order", label: "Purchase order" }, { key: "reference", label: "Reference" }, { key: "received_at", label: "Received at", kind: "date" }, { key: "received_by", label: "Received by" }],
  },
  quotations: {
    title: "Quotations", singular: "quotation", description: "Prepare and follow up customer quotations.", endpoint: "/sales/quotations/?page_size=200", readOnly: true,
    columns: [{ key: "number", label: "Quotation" }, { key: "customer", label: "Customer ID" }, { key: "issue_date", label: "Date", kind: "date" }, { key: "valid_until", label: "Valid until", kind: "date" }, { key: "status", label: "Status", kind: "status" }, { key: "total", label: "Total", kind: "money" }],
  },
  orders: {
    title: "Sales orders", singular: "sales order", description: "Track confirmed orders and invoicing progress.", endpoint: "/sales/orders/?page_size=200", readOnly: true,
    columns: [{ key: "number", label: "Order" }, { key: "customer_name", label: "Customer" }, { key: "order_date", label: "Order date", kind: "date" }, { key: "status", label: "Status", kind: "status" }, { key: "total", label: "Order total", kind: "money" }],
  },
  invoices: {
    title: "Invoices", singular: "invoice", description: "Review issued invoices, payment status and outstanding balances.", endpoint: "/sales/invoices/?page_size=200", readOnly: true,
    columns: [{ key: "number", label: "Invoice" }, { key: "customer_name", label: "Customer" }, { key: "issue_date", label: "Issue date", kind: "date" }, { key: "status", label: "Status", kind: "status" }, { key: "grand_total", label: "Invoice total", kind: "money" }, { key: "amount_paid", label: "Paid", kind: "money" }, { key: "balance_due", label: "Balance due", kind: "money" }],
  },
  payments: {
    title: "Payments", singular: "payment", description: "Record customer receipts and review payment references.", endpoint: "/sales/payments/?page_size=200",
    columns: [{ key: "number", label: "Receipt" }, { key: "customer", label: "Customer ID" }, { key: "payment_date", label: "Date", kind: "date" }, { key: "method", label: "Method", kind: "status" }, { key: "reference", label: "Reference" }, { key: "amount", label: "Amount", kind: "money" }],
    fields: [
      { name: "customer", label: "Customer ID", type: "number", required: true }, { name: "payment_date", label: "Payment date", type: "date", required: true },
      { name: "amount", label: "Amount (₹)", type: "number", required: true }, { name: "method", label: "Method", type: "select", options: choices(["cash", "upi", "bank", "card", "cheque"]) },
      { name: "reference", label: "Reference" }, { name: "notes", label: "Notes", type: "textarea" },
    ],
  },
  "credit-notes": {
    title: "Credit notes", singular: "credit note", description: "Review credit notes issued against customer invoices.", endpoint: "/sales/credit-notes/?page_size=200", readOnly: true,
    columns: [{ key: "number", label: "Credit note" }, { key: "invoice_number", label: "Invoice" }, { key: "customer_name", label: "Customer" }, { key: "issue_date", label: "Date", kind: "date" }, { key: "reason", label: "Reason" }, { key: "grand_total", label: "Credit total", kind: "money" }],
  },
};
