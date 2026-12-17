
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  LockKeyhole,
  UserRound,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { ApiError } from "@/lib/api";

export default function LoginPage() {
  const { login, user, loading } = useAuth();
  const router = useRouter();


  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace("/dashboard");
  }, [loading, user, router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
            await login(username.trim(), password);

      const next = new URLSearchParams(
        window.location.search
      ).get("next");
      router.replace(
        next && next.startsWith("/") && !next.startsWith("//")
          ? next
          : "/dashboard"
      );
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Unable to sign in. Check the Django API connection."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login-page">
      {/* Company Branding */}
      <div className="login-brand">
        <div className="login-brand-logo">
          <Image
            src="/images/logo.png"
            alt="Sree Computers Logo"
            width={100}
            height={70}
            priority
            className="login-logo-image"
          />
        </div>

        <div className="login-brand-text">
          <strong>SREE COMPUTERS</strong>
          <span>Business Management System</span>
        </div>
      </div>

      <section className="login-card">
        <div className="login-icon">
          <LockKeyhole size={23} />
        </div>

        <div className="eyebrow">WELCOME BACK</div>

        <h1>Sign in to your workspace</h1>

        <p className="login-description">
          Use your Sree Computers account to continue.
        </p>

        <form onSubmit={submit} className="form-stack login-form">
          <label className="form-field">
            <span>Username</span>

            <div className="input-with-icon">
              <UserRound size={17} />

              <input
                required
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Enter your username"
              />
            </div>
          </label>

          <label className="form-field">
            <span>Password</span>

            <div className="input-with-icon">
              <LockKeyhole size={17} />

              <input
                required
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
              />
            </div>
          </label>

          {error && (
            <div className="inline-alert error">
              <AlertCircle size={17} />
              {error}
            </div>
          )}

          <button
            className="button button-primary login-submit"
            disabled={busy}
          >
            {busy && <LoaderCircle size={17} className="spin" />}
            Sign in
            <ArrowRight size={17} />
          </button>
        </form>
      </section>

      <div className="login-footnote">
        Sree Computers · Authorized users only
      </div>
    </main>
  );
}
