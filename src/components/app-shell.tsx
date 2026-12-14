"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard, Users, UserRound, Package, Boxes, Truck, ClipboardList,
  FileText, ShoppingCart, ReceiptText, Wallet, FileSpreadsheet, ChartNoAxesCombined,
  Settings, LogOut, Search, Bell, Menu, X, ChevronDown, Building2, ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { AuthGate } from "@/components/auth-provider";
import type { Role } from "@/lib/types";

const crmRoles: Role[] = ["super_admin", "manager", "sales_1", "sales_2"];
const financeRoles: Role[] = ["super_admin", "manager", "accounts_stock"];
const inventoryRoles: Role[] = ["super_admin", "manager", "accounts_stock"];
const salesRoles: Role[] = ["super_admin", "manager", "sales_1", "sales_2"];

const groups = [
  { label: "OVERVIEW", items: [{ label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: ["super_admin", "manager", "sales_1", "sales_2", "accounts_stock"] as Role[] }] },
  { label: "CUSTOMER MANAGEMENT", items: [
    { label: "Leads", href: "/crm/leads", icon: Users, roles: crmRoles },
    { label: "Customers", href: "/crm/customers", icon: UserRound, roles: crmRoles },
  ] },
  { label: "PRODUCTS & INVENTORY", items: [
    { label: "Products", href: "/catalog/products", icon: Package, roles: ["super_admin", "manager", "sales_1", "sales_2", "accounts_stock"] as Role[] },
    { label: "Stock", href: "/inventory/stock", icon: Boxes, roles: inventoryRoles },
    { label: "Suppliers", href: "/inventory/suppliers", icon: Truck, roles: inventoryRoles },
    { label: "Purchase orders", href: "/inventory/purchase-orders", icon: ClipboardList, roles: inventoryRoles },
    { label: "Goods receipts", href: "/inventory/receipts", icon: ReceiptText, roles: inventoryRoles },
  ] },
  { label: "SALES & FINANCE", items: [
    { label: "Quotations", href: "/sales/quotations", icon: FileText, roles: salesRoles },
    { label: "Sales orders", href: "/sales/orders", icon: ShoppingCart, roles: ["super_admin", "manager", "sales_1", "sales_2", "accounts_stock"] as Role[] },
    { label: "Invoices", href: "/finance/invoices", icon: ReceiptText, roles: financeRoles },
    { label: "Payments", href: "/finance/payments", icon: Wallet, roles: financeRoles },
    { label: "Credit notes", href: "/finance/credit-notes", icon: FileSpreadsheet, roles: financeRoles },
  ] },
  { label: "INSIGHTS & ADMIN", items: [
    { label: "Reports", href: "/reports", icon: ChartNoAxesCombined, roles: ["super_admin", "manager", "sales_1", "sales_2", "accounts_stock"] as Role[] },
    { label: "Business settings", href: "/settings", icon: Settings, roles: financeRoles },
  ] },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [search, setSearch] = useState("");

  const visibleGroups = groups.map((group) => ({
    ...group,
    items: group.items.filter((item) => user && item.roles.includes(user.role)),
  })).filter((group) => group.items.length);

  const activeLabel = visibleGroups.flatMap((group) => group.items).find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))?.label || "Workspace";
  const fullName = user ? [user.first_name, user.last_name].filter(Boolean).join(" ") || user.username : "User";

  async function handleLogout() {
    await logout();
    router.replace("/login");
  }

  return (
    <AuthGate>
      <div className="app-frame">
        {open && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setOpen(false)} />}
        <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
          <div className="brand-lockup">
            <div className="brand-mark">SC</div>
            <div><strong>SREE COMPUTERS</strong><span>Management System</span></div>
            <button className="icon-button sidebar-close" onClick={() => setOpen(false)} aria-label="Close sidebar"><X size={18}/></button>
          </div>
          <div className="workspace-pill"><Building2 size={15}/><span>Primary workspace</span><span className="online-dot"/></div>
          <nav className="side-nav" aria-label="Main navigation">
            {visibleGroups.map((group) => (
              <div className="nav-group" key={group.label}>
                <div className="nav-heading">{group.label}</div>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className={`nav-link ${active ? "active" : ""}`}><Icon size={17}/><span>{item.label}</span></Link>;
                })}
              </div>
            ))}
          </nav>
          <div className="sidebar-bottom">
            <div className="security-note"><ShieldCheck size={16}/><span>Access is protected by your assigned role.</span></div>
            <button className="nav-link logout-link" onClick={handleLogout}><LogOut size={17}/><span>Sign out</span></button>
            <div className="sidebar-version">Sree Computers · Web workspace</div>
          </div>
        </aside>

        <div className="main-column">
          <header className="topbar">
            <button className="icon-button mobile-menu" onClick={() => setOpen(true)} aria-label="Open navigation"><Menu size={20}/></button>
            <div className="top-search"><Search size={17}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search pages, customers, products…" aria-label="Search"/><kbd>⌘ K</kbd></div>
            <div className="topbar-actions">
              <button className="icon-button notification-button" aria-label="Notifications"><Bell size={18}/><span className="notification-dot"/></button>
              <div className="profile-wrap">
                <button className="profile-button" onClick={() => setProfileOpen(!profileOpen)} aria-expanded={profileOpen}>
                  <span className="avatar">{fullName.slice(0, 1).toUpperCase()}</span>
                  <span className="profile-copy"><strong>{fullName}</strong><small>{user?.role_display || user?.role}</small></span>
                  <ChevronDown size={15}/>
                </button>
                {profileOpen && <div className="profile-menu"><div className="profile-menu-name">{user?.email || user?.username}</div><Link href="/settings" onClick={() => setProfileOpen(false)}>Business settings</Link><button onClick={handleLogout}>Sign out</button></div>}
              </div>
            </div>
          </header>
          <main className="page-area">
            <div className="breadcrumb"><span>Workspace</span><span className="crumb-sep">/</span><strong>{activeLabel}</strong></div>
            {children}
          </main>
          <footer className="app-footer"><span>© {new Date().getFullYear()} Sree Computers</span><span>Business management workspace</span></footer>
        </div>
      </div>
    </AuthGate>
  );
}
