"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Plus, Search, RefreshCw, X, AlertCircle, CheckCircle2, LoaderCircle, ArrowUpRight, PackageOpen } from "lucide-react";
import { apiList, apiRequest, ApiError } from "@/lib/api";
import { dateLabel, displayValue, money, titleCase } from "@/lib/format";
import type { ColumnDef, FieldDef, ResourceConfig } from "@/lib/resources";

type Row = Record<string, unknown> & { id?: number | string };

function getValue(row: Row, key: string): unknown {
  return key.split(".").reduce<unknown>((value, part) => value && typeof value === "object" ? (value as Record<string, unknown>)[part] : undefined, row);
}

function cellValue(row: Row, column: ColumnDef) {
  const value = getValue(row, column.key);
  if (column.kind === "money") return money(value);
  if (column.kind === "date") return dateLabel(value);
  if (column.kind === "boolean") return value ? "Yes" : "No";
  return displayValue(value);
}

function StatusBadge({ value }: { value: unknown }) {
  const text = String(value ?? "unknown");
  const key = text.toLowerCase();
  let tone = "neutral";
  if (["paid", "issued", "received", "confirmed", "accepted", "won", "available", "active"].includes(key)) tone = "success";
  else if (["partially_paid", "partially_received", "partially_invoiced", "sent", "ordered", "qualified", "reserved"].includes(key)) tone = "warning";
  else if (["cancelled", "lost", "rejected", "damaged", "overdue"].includes(key)) tone = "danger";
  else if (["new", "draft", "contacted", "proposal"].includes(key)) tone = "info";
  return <span className={`status-badge ${tone}`}>{titleCase(text)}</span>;
}

function initialValue(field: FieldDef): string | boolean {
  if (field.type === "checkbox") return false;
  if (field.type === "date" && field.name.includes("date")) return new Date().toISOString().slice(0, 10);
  if (field.type === "select") return field.options?.[0]?.value || "";
  return "";
}

export function ResourcePage({ config }: { config: ResourceConfig }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [formValues, setFormValues] = useState<Record<string, string | boolean>>({});

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const result = await apiList<Row>(config.endpoint);
      setRows(result.items);
      setCount(result.count);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to load this page. Check the Django API connection.");
    } finally { setLoading(false); }
  }, [config.endpoint]);

  useEffect(() => { void load(); }, [load]);

  const filteredRows = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return rows;
    return rows.filter((row) => config.columns.some((column) => String(getValue(row, column.key) ?? "").toLowerCase().includes(normalized)));
  }, [rows, query, config.columns]);

  function openCreate() {
    const initial: Record<string, string | boolean> = {};
    (config.fields || []).forEach((field) => { initial[field.name] = initialValue(field); });
    setFormValues(initial); setFormError(""); setModalOpen(true);
  }

  async function submitCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true); setFormError("");
    const payload: Record<string, unknown> = {};
    (config.fields || []).forEach((field) => {
      const value = formValues[field.name];
      if (field.type === "checkbox") payload[field.name] = Boolean(value);
      else if (value === "" || value === undefined) return;
      else if (field.type === "number") payload[field.name] = Number(value);
      else payload[field.name] = value;
    });
    try {
      await apiRequest(config.endpoint.split("?")[0], { method: "POST", body: JSON.stringify(payload) });
      setModalOpen(false); setNotice(`${config.singular} created successfully.`);
      await load();
      window.setTimeout(() => setNotice(""), 4000);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not save this record.");
    } finally { setSaving(false); }
  }

  return (
    <div className="content-stack">
      <div className="page-heading-row">
        <div><div className="eyebrow">BUSINESS MANAGEMENT</div><h1>{config.title}</h1><p>{config.description}</p></div>
        {config.fields && !config.readOnly && <button className="button button-primary" onClick={openCreate}><Plus size={17}/> New {config.singular}</button>}
      </div>

      {notice && <div className="inline-alert success"><CheckCircle2 size={17}/>{notice}</div>}
      <section className="panel table-panel">
        <div className="table-toolbar">
          <div className="search-field"><Search size={16}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${config.title.toLowerCase()}…`} aria-label={`Search ${config.title}`}/></div>
          <div className="toolbar-meta"><span>{filteredRows.length} shown · {count} total</span><button className="button button-secondary button-small" onClick={() => void load()} disabled={loading}><RefreshCw size={15} className={loading ? "spin" : ""}/> Refresh</button></div>
        </div>
        {error && <div className="empty-state error-state"><AlertCircle size={22}/><strong>Could not load {config.title.toLowerCase()}</strong><p>{error}</p><button className="button button-secondary" onClick={() => void load()}>Try again</button></div>}
        {!error && loading && <div className="loading-row"><LoaderCircle className="spin" size={21}/> Loading {config.title.toLowerCase()}…</div>}
        {!error && !loading && filteredRows.length === 0 && <div className="empty-state"><PackageOpen size={27}/><strong>{query ? "No matching records" : `No ${config.title.toLowerCase()} yet`}</strong><p>{query ? "Try another search term." : "Records created in the connected Django system will appear here."}</p></div>}
        {!error && !loading && filteredRows.length > 0 && (
          <div className="table-scroll"><table className="data-table"><thead><tr>{config.columns.map((column) => <th key={column.key}>{column.label}</th>)}<th className="actions-col">Record</th></tr></thead><tbody>
            {filteredRows.map((row, index) => <tr key={String(row.id ?? index)}>{config.columns.map((column) => <td key={column.key}>{column.kind === "status" ? <StatusBadge value={getValue(row, column.key)}/> : <span className={column.kind === "money" ? "money-cell" : ""}>{cellValue(row, column)}</span>}</td>)}<td><button className="table-action" title="View record" onClick={() => setNotice(`Record ${String(row.id ?? "")} selected. Detailed workflows can be opened from the relevant module.`)}><ArrowUpRight size={16}/></button></td></tr>)}
          </tbody></table></div>
        )}
        <div className="table-footer"><span>Showing {filteredRows.length} of the records returned by the API.</span><span>Role access is enforced by Django.</span></div>
      </section>

      {modalOpen && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setModalOpen(false); }}>
        <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="create-title">
          <div className="modal-heading"><div><div className="eyebrow">NEW RECORD</div><h2 id="create-title">Create {config.singular}</h2></div><button className="icon-button" onClick={() => setModalOpen(false)} aria-label="Close"><X size={19}/></button></div>
          <form onSubmit={submitCreate} className="form-stack">
            <div className="form-grid">{config.fields?.map((field) => <label className={`form-field ${field.type === "textarea" ? "field-full" : ""}`} key={field.name}>
              <span>{field.label}{field.required && <b className="required-mark"> *</b>}</span>
              {field.type === "textarea" ? <textarea required={field.required} value={String(formValues[field.name] ?? "")} onChange={(event) => setFormValues((prev) => ({ ...prev, [field.name]: event.target.value }))} rows={3} placeholder={field.placeholder}/> : field.type === "select" ? <select value={String(formValues[field.name] ?? "")} onChange={(event) => setFormValues((prev) => ({ ...prev, [field.name]: event.target.value }))}>{field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select> : field.type === "checkbox" ? <span className="checkbox-line"><input type="checkbox" checked={Boolean(formValues[field.name])} onChange={(event) => setFormValues((prev) => ({ ...prev, [field.name]: event.target.checked }))}/>{field.placeholder || "Enabled"}</span> : <input required={field.required} type={field.type || "text"} min={field.type === "number" ? 0 : undefined} step={field.type === "number" ? "0.01" : undefined} value={String(formValues[field.name] ?? "")} onChange={(event) => setFormValues((prev) => ({ ...prev, [field.name]: event.target.value }))} placeholder={field.placeholder}/>} 
            </label>)}</div>
            {formError && <div className="inline-alert error"><AlertCircle size={17}/>{formError}</div>}
            <div className="modal-actions"><button type="button" className="button button-secondary" onClick={() => setModalOpen(false)}>Cancel</button><button type="submit" className="button button-primary" disabled={saving}>{saving ? <LoaderCircle size={16} className="spin"/> : <Plus size={16}/>} Save {config.singular}</button></div>
          </form>
          <p className="form-footnote">The Django API validates the submitted fields and enforces role permissions.</p>
        </section>
      </div>}
    </div>
  );
}
