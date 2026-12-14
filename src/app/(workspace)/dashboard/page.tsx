"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Activity, ArrowUpRight, Boxes, FilePlus2, FileText, Users, Wallet, ReceiptText, RefreshCw, AlertCircle, LoaderCircle, PackagePlus, UserPlus, ChartNoAxesCombined, ShieldCheck } from "lucide-react";
import { apiRequest, ApiError } from "@/lib/api";
import { money, dateLabel, titleCase } from "@/lib/format";
import type { Role } from "@/lib/types";

type DashboardData = {
  date: string; role: Role; cards: Record<string, number | string>; recent_activity: { action: string; target_id: number; created_at: string }[];
};

const quickLinks = [
  { label: "Create a lead", href: "/crm/leads", icon: UserPlus, hint: "Add a new enquiry" },
  { label: "Add a product", href: "/catalog/products", icon: PackagePlus, hint: "Update the catalog" },
  { label: "View invoices", href: "/finance/invoices", icon: FileText, hint: "Review billing status" },
  { label: "Open reports", href: "/reports", icon: ChartNoAxesCombined, hint: "Analyze business activity" },
];

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { setData(await apiRequest<DashboardData>("/dashboard/")); }
    catch (err) { setError(err instanceof ApiError ? err.message : "Could not connect to the dashboard API."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const cards = data?.cards || {};
  const metrics = [
    { key: "leads", label: "Visible leads", icon: Users, value: cards.leads, tint: "blue", note: `${cards.leads_added_this_month ?? 0} added this month` },
    { key: "invoices_this_month", label: "Invoices this month", icon: ReceiptText, value: cards.invoices_this_month, tint: "green", note: "Current month" },
    { key: "invoice_value_this_month", label: "Invoice value", icon: Wallet, value: cards.invoice_value_this_month !== undefined ? money(cards.invoice_value_this_month) : undefined, tint: "amber", note: "Current month total" },
    { key: "customers", label: "Active customers", icon: Users, value: cards.customers, tint: "violet", note: "Active records" },
    { key: "serialized_units_available", label: "Serialized units", icon: Boxes, value: cards.serialized_units_available, tint: "cyan", note: "Available for sale" },
    { key: "stock_movements_recorded", label: "Stock movements", icon: Activity, value: cards.stock_movements_recorded, tint: "rose", note: "Recorded movements" },
  ].filter((metric) => metric.value !== undefined);

  return <div className="content-stack">
    <div className="page-heading-row dashboard-heading"><div><div className="eyebrow">OVERVIEW</div><h1>Good day, welcome back</h1><p>Here is the latest activity available to your account.</p></div><button className="button button-secondary" onClick={() => void load()} disabled={loading}><RefreshCw size={16} className={loading ? "spin" : ""}/> Refresh</button></div>
    {error && <div className="inline-alert error"><AlertCircle size={17}/><span>{error}</span><button className="text-button" onClick={() => void load()}>Retry</button></div>}
    <div className="metrics-grid">
      {loading ? Array.from({ length: 4 }).map((_, index) => <div className="metric-card skeleton-card" key={index}><span className="skeleton skeleton-line"/><span className="skeleton skeleton-number"/><span className="skeleton skeleton-line short"/></div>) : metrics.map((metric) => {
        const Icon = metric.icon;
        return <article className="metric-card" key={metric.key}><div className={`metric-icon ${metric.tint}`}><Icon size={20}/></div><div className="metric-content"><span className="metric-label">{metric.label}</span><strong>{metric.value}</strong><small>{metric.note}</small></div></article>;
      })}
      {!loading && metrics.length === 0 && !error && <div className="panel dashboard-empty"><Activity size={22}/><strong>Dashboard data is not available for this role yet.</strong><span>Open an authorized module from the navigation.</span></div>}
    </div>

    <div className="dashboard-grid">
      <section className="panel panel-large">
        <div className="panel-heading"><div><h2>Workspace shortcuts</h2><p>Jump to a common task.</p></div><span className="subtle-pill">Quick actions</span></div>
        <div className="quick-action-grid">{quickLinks.map((item) => { const Icon = item.icon; return <Link className="quick-action" href={item.href} key={item.href}><span className="quick-icon"><Icon size={19}/></span><span><strong>{item.label}</strong><small>{item.hint}</small></span><ArrowUpRight size={16} className="quick-arrow"/></Link>; })}</div>
        <div className="api-note"><span className="online-dot"/><span>Live information is requested from your Django REST API. No sample totals are substituted when an endpoint is unavailable.</span></div>
      </section>
      <section className="panel activity-panel">
        <div className="panel-heading"><div><h2>Recent activity</h2><p>Latest visible audit activity.</p></div><Activity size={18} className="muted-icon"/></div>
        {loading ? <div className="loading-row"><LoaderCircle className="spin" size={18}/> Loading activity…</div> : data?.recent_activity?.length ? <div className="activity-list">{data.recent_activity.map((item, index) => <div className="activity-item" key={`${item.action}-${item.target_id}-${index}`}><span className="activity-marker"><Activity size={14}/></span><div><strong>{titleCase(item.action)}</strong><small>Record #{item.target_id}</small><time>{dateLabel(item.created_at)}</time></div></div>)}</div> : <div className="empty-state compact"><Activity size={23}/><strong>No recent activity returned</strong><p>New actions will appear here when visible in the audit feed.</p></div>}
      </section>
    </div>

    <div className="bottom-info-grid">
      <div className="info-banner"><div className="info-banner-icon"><ShieldCheck size={19}/></div><div><strong>Role-aware workspace</strong><span>Your menu is filtered by role. The Django API still enforces every permission server-side.</span></div></div>
      <div className="info-banner"><div className="info-banner-icon"><FilePlus2 size={19}/></div><div><strong>Need a report?</strong><span>Open Reports to view the summaries available to your account.</span></div><Link href="/reports" className="text-link">View reports <ArrowUpRight size={14}/></Link></div>
    </div>
  </div>;
}

