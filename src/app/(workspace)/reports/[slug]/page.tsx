"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { ArrowLeft, Download, Printer, RefreshCw, AlertCircle, LoaderCircle, FileBarChart } from "lucide-react";
import Link from "next/link";
import { apiRequest, downloadApiFile, ApiError, toQuery } from "@/lib/api";
import { dateLabel, displayValue, money, titleCase } from "@/lib/format";

type ReportData = Record<string, unknown> & { slug: string; title: string; from: string; to: string; summary?: Record<string, unknown> };
type DataRow = Record<string, unknown>;

function prettyMetric(key: string, value: unknown) {
  const moneyKeys = /value|tax|total|balance|amount|outstanding|overdue|not_yet_due|taxable|cgst|sgst|igst|round_off/i;
  const percentKeys = /rate|percentage/i;
  if (moneyKeys.test(key) && value !== null && value !== undefined && value !== "") return money(value);
  if (percentKeys.test(key) && value !== null && value !== undefined) return `${value}%`;
  return typeof value === "string" && (value.includes("_") || key === "status") ? titleCase(value) : displayValue(value);
}

function chooseRows(data: ReportData): { title: string; rows: DataRow[] } {
  const preferred = ["invoices", "products", "by_hsn", "by_rate", "buckets", "outstanding", "rows", "by_employee", "by_source", "by_customer", "by_product", "by_month", "movements"];
  for (const key of preferred) if (Array.isArray(data[key]) && (data[key] as unknown[]).length) return { title: titleCase(key), rows: data[key] as DataRow[] };
  return { title: "Report details", rows: [] };
}

export default function ReportViewerPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const today = new Date();
  const [from, setFrom] = useState(new Date(today.getFullYear(), today.getMonth(), 1).toISOString().slice(0, 10));
  const [to, setTo] = useState(today.toISOString().slice(0, 10));
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);

  const load = useCallback(async () => {
    if (!slug) return;
    setLoading(true); setError("");
    try { setData(await apiRequest<ReportData>(`/reports/${encodeURIComponent(slug)}/${toQuery({ from, to })}`)); }
    catch (err) { setError(err instanceof ApiError ? err.message : "Unable to load report data."); setData(null); }
    finally { setLoading(false); }
  }, [slug, from, to]);

  useEffect(() => { void load(); }, [load]);
  const table = useMemo(() => data ? chooseRows(data) : { title: "Report details", rows: [] }, [data]);
  const summaryEntries = Object.entries(data?.summary || {});
  const tableColumns = table.rows.length ? Object.keys(table.rows[0]).filter((key) => typeof table.rows[0][key] !== "object") : [];

  async function exportCsv() {
    setExporting(true); setError("");
    try { await downloadApiFile(`/reports/${encodeURIComponent(slug)}/${toQuery({ from, to, export: "csv" })}`, `${slug}-${from}-${to}.csv`); }
    catch (err) { setError(err instanceof ApiError ? err.message : "CSV export failed."); }
    finally { setExporting(false); }
  }

  return <div className="content-stack">
    <div className="page-heading-row"><div><Link href="/reports" className="back-link"><ArrowLeft size={15}/> All reports</Link><div className="eyebrow">REPORT VIEWER</div><h1>{data?.title || titleCase(slug)}</h1><p>Review the summary and detailed breakdown for the selected period.</p></div><div className="heading-actions"><button className="button button-secondary" onClick={() => window.print()}><Printer size={16}/> Print</button><button className="button button-primary" onClick={() => void exportCsv()} disabled={exporting || loading}>{exporting ? <LoaderCircle size={16} className="spin"/> : <Download size={16}/>} Export CSV</button></div></div>
    <section className="panel report-filter-panel"><div className="filter-title"><FileBarChart size={17}/><strong>Report period</strong></div><label className="form-field"><span>From date</span><input type="date" value={from} max={to} onChange={(event) => setFrom(event.target.value)}/></label><label className="form-field"><span>To date</span><input type="date" value={to} min={from} onChange={(event) => setTo(event.target.value)}/></label><button className="button button-secondary" onClick={() => void load()} disabled={loading}><RefreshCw size={16} className={loading ? "spin" : ""}/> Apply</button></section>
    {error && <div className="inline-alert error"><AlertCircle size={17}/>{error}<button className="text-button" onClick={() => void load()}>Retry</button></div>}
    {loading && <div className="panel loading-row"><LoaderCircle size={19} className="spin"/> Loading report…</div>}
    {!loading && data && <>
      <div className="report-period-note">Period: {dateLabel(data.from)} – {dateLabel(data.to)}</div>
      {summaryEntries.length > 0 && <div className="metrics-grid report-metrics">{summaryEntries.map(([key, value]) => <article className="metric-card report-metric" key={key}><span className="metric-label">{titleCase(key)}</span><strong>{prettyMetric(key, value)}</strong></article>)}</div>}
      <section className="panel table-panel"><div className="panel-heading table-panel-heading"><div><h2>{table.title}</h2><p>{table.rows.length} rows returned for this report.</p></div></div>
        {table.rows.length === 0 ? <div className="empty-state"><FileBarChart size={26}/><strong>No detail rows for this period</strong><p>Try another date range or check the source records.</p></div> : <div className="table-scroll"><table className="data-table"><thead><tr>{tableColumns.map((key) => <th key={key}>{titleCase(key)}</th>)}</tr></thead><tbody>{table.rows.map((row, index) => <tr key={String(row.id ?? row.number ?? row.sku ?? index)}>{tableColumns.map((key) => <td key={key}>{key.includes("date") ? dateLabel(row[key]) : /value|tax|total|amount|balance|outstanding|taxable|cgst|sgst|igst/i.test(key) ? money(row[key]) : displayValue(row[key])}</td>)}</tr>)}</tbody></table></div>}
      </section>
      {typeof data.note === "string" && <div className="inline-alert warning">{data.note}</div>}
    </>}
    <div className="print-only print-footer">Sree Computers · Generated from the authorized report API</div>
  </div>;
}
