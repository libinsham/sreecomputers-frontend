export type Role = "super_admin" | "manager" | "sales_1" | "sales_2" | "accounts_stock";

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  role: Role;
  role_display?: string;
  is_active: boolean;
}

export interface ApiList<T> {
  count?: number;
  next?: string | null;
  previous?: string | null;
  results: T[];
}

export interface ReportSummary {
  [key: string]: string | number | boolean | null;
}
