"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, FileBarChart, LoaderCircle, AlertCircle, RefreshCw } from "lucide-react";
import { apiRequest, ApiError } from "@/lib/api";

type ReportLink = { slug: string; title: string; url: string };
const descriptions: Record<string, string> = {
  sales: "Issued invoices, taxable sales and customer/product breakdowns.",
  gst: "GST tax treatment, rate-wise totals and HSN/SAC summaries.",
  receivables: "Outstanding invoice balances and ageing buckets.",
  stock: "Current inventory quantities, valuation and stock movements.",
  purchases: "Purchase orders, received quantities and outstanding purchase lines.",
  "lead-conversion": "Lead outcomes, source performance and conversion rates.",
  "employee-performance": "Sales team activity, quotations, orders and attributable sales.",
};

export default function ReportsPage() {
  const [reports, setReports] = useState<ReportLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  async function load() {
    setLoading(true); setError("");
    try { setReports(await apiRequest<ReportLink[]>("/reports/")); }
    catch (err) { setError(err instanceof ApiError ? err.message : "Could not load report permissions."); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);
  return <div className="content-stack">
    <div className="page-heading-row"><div><div className="eyebrow">BUSINESS INTELLIGENCE</div><h1>Reports</h1><p>Choose a report available to your account.</p></div><button className="button button-secondary" onClick={() => void load()} disabled={loading}><RefreshCw size={16} className={loading ? "spin" : ""}/> Refresh</button></div>
    {error && <div className="inline-alert error"><AlertCircle size={17}/>{error}</div>}
    {loading ? <div className="panel loading-row"><LoaderCircle size={19} className="spin"/> Loading available reports…</div> : reports.length === 0 ? <div className="panel empty-state"><FileBarChart size={28}/><strong>No reports are available</strong><p>The Django API returns only reports permitted for your role.</p></div> : <div className="report-card-grid">{reports.map((report) => <Link href={`/reports/${report.slug}`} className="report-card panel" key={report.slug}><div className="report-card-icon"><FileBarChart size={21}/></div><div className="report-card-copy"><h2>{report.title}</h2><p>{descriptions[report.slug] || "Open this report with date filters and export options."}</p></div><ArrowUpRight size={18} className="report-arrow"/></Link>)}</div>}
    <div className="api-note"><span className="online-dot"/><span>Report visibility is returned by the Django API. Direct report requests and exports are also permission-checked server-side.</span></div>
  </div>;
}
