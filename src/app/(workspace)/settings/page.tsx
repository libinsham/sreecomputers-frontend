"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, LoaderCircle, Save, Settings2, ShieldCheck } from "lucide-react";
import { apiRequest, ApiError } from "@/lib/api";
import { useAuth } from "@/components/auth-provider";

type CompanySettings = {
  legal_name: string; trade_name: string; gst_registered: boolean; gstin: string; state_code: string; state_name: string;
  address: string; phone: string; email: string; payment_terms_days: number; invoice_terms: string; bank_details: string; is_ready_for_billing: boolean;
};
const blank: CompanySettings = { legal_name: "", trade_name: "", gst_registered: true, gstin: "", state_code: "", state_name: "", address: "", phone: "", email: "", payment_terms_days: 0, invoice_terms: "", bank_details: "", is_ready_for_billing: false };

export default function SettingsPage() {
  const { user } = useAuth();
  const [settings, setSettings] = useState<CompanySettings>(blank);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const canEdit = user?.role === "super_admin";

  useEffect(() => {
    apiRequest<CompanySettings>("/company-settings/").then(setSettings).catch((err) => setError(err instanceof ApiError ? err.message : "Could not load company settings.")).finally(() => setLoading(false));
  }, []);

  function update<K extends keyof CompanySettings>(key: K, value: CompanySettings[K]) { setSettings((current) => ({ ...current, [key]: value })); }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!canEdit) return;
    setSaving(true); setError(""); setSuccess("");
    const payload = { legal_name: settings.legal_name, trade_name: settings.trade_name, gst_registered: settings.gst_registered, gstin: settings.gstin, state_code: settings.state_code, address: settings.address, phone: settings.phone, email: settings.email, payment_terms_days: Number(settings.payment_terms_days), invoice_terms: settings.invoice_terms, bank_details: settings.bank_details };
    try { const saved = await apiRequest<CompanySettings>("/company-settings/", { method: "PATCH", body: JSON.stringify(payload) }); setSettings(saved); setSuccess("Company settings saved successfully."); }
    catch (err) { setError(err instanceof ApiError ? err.message : "Could not save company settings."); }
    finally { setSaving(false); }
  }

  if (loading) return <div className="panel loading-row"><LoaderCircle className="spin" size={19}/> Loading business settings…</div>;
  return <div className="content-stack">
    <div className="page-heading-row"><div><div className="eyebrow">ADMINISTRATION</div><h1>Business settings</h1><p>Company details used for billing and official documents.</p></div><span className={`status-badge ${settings.is_ready_for_billing ? "success" : "warning"}`}>{settings.is_ready_for_billing ? "Ready for billing" : "Billing setup incomplete"}</span></div>
    {error && <div className="inline-alert error"><AlertCircle size={17}/>{error}</div>}{success && <div className="inline-alert success"><CheckCircle2 size={17}/>{success}</div>}
    <form onSubmit={save} className="settings-layout">
      <section className="panel settings-main"><div className="panel-heading"><div><h2><Settings2 size={18}/> Company information</h2><p>Legal identity and contact details.</p></div></div>
        <div className="form-grid">
          <label className="form-field"><span>Legal name *</span><input required disabled={!canEdit} value={settings.legal_name} onChange={(e) => update("legal_name", e.target.value)}/></label>
          <label className="form-field"><span>Trade name</span><input disabled={!canEdit} value={settings.trade_name} onChange={(e) => update("trade_name", e.target.value)}/></label>
          <label className="form-field"><span>Business email</span><input type="email" disabled={!canEdit} value={settings.email} onChange={(e) => update("email", e.target.value)}/></label>
          <label className="form-field"><span>Phone</span><input disabled={!canEdit} value={settings.phone} onChange={(e) => update("phone", e.target.value)}/></label>
          <label className="form-field field-full"><span>Registered address</span><textarea rows={3} disabled={!canEdit} value={settings.address} onChange={(e) => update("address", e.target.value)}/></label>
          <label className="form-field"><span>Payment terms (days)</span><input type="number" min="0" disabled={!canEdit} value={settings.payment_terms_days} onChange={(e) => update("payment_terms_days", Number(e.target.value))}/></label>
        </div>
        <div className="settings-divider"/><div className="panel-heading"><div><h2><ShieldCheck size={18}/> GST registration</h2><p>Tax identity and place of business.</p></div></div>
        <label className="toggle-row"><span><strong>GST registered</strong><small>Enable GST for applicable sales invoices.</small></span><input type="checkbox" disabled={!canEdit} checked={settings.gst_registered} onChange={(e) => update("gst_registered", e.target.checked)}/></label>
        <div className="form-grid"><label className="form-field"><span>GSTIN</span><input disabled={!canEdit || !settings.gst_registered} maxLength={15} value={settings.gstin} onChange={(e) => update("gstin", e.target.value.toUpperCase())}/></label><label className="form-field"><span>State code</span><input disabled={!canEdit} maxLength={2} value={settings.state_code} onChange={(e) => update("state_code", e.target.value)}/></label></div>
        <div className="settings-divider"/><div className="panel-heading"><div><h2>Invoice footer details</h2><p>Terms and payment details shown on generated documents.</p></div></div>
        <div className="form-grid"><label className="form-field"><span>Bank details</span><textarea rows={3} disabled={!canEdit} value={settings.bank_details} onChange={(e) => update("bank_details", e.target.value)}/></label><label className="form-field"><span>Invoice terms</span><textarea rows={3} disabled={!canEdit} value={settings.invoice_terms} onChange={(e) => update("invoice_terms", e.target.value)}/></label></div>
        <div className="settings-save-row">{canEdit ? <button className="button button-primary" type="submit" disabled={saving}>{saving ? <LoaderCircle size={16} className="spin"/> : <Save size={16}/>} Save settings</button> : <span className="muted-note">Only a Super Admin can change company settings. Your role has read-only access.</span>}</div>
      </section>
      <aside className="panel settings-help"><h3>Billing readiness</h3><div className={`readiness-indicator ${settings.is_ready_for_billing ? "ready" : "not-ready"}`}><span/>{settings.is_ready_for_billing ? "Ready" : "Needs configuration"}</div><p>Invoices require a legal name and registered state. If GST is enabled, a valid GSTIN must also be configured.</p><div className="settings-help-note">The backend validates GSTIN and state consistency. Tax calculations and invoice numbering remain server-controlled.</div></aside>
    </form>
  </div>;
}
