import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import AuthCard, { buttonClass, inputClass, labelClass, linkClass } from "../components/AuthCard";
import { supabase } from "../lib/supabase";

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email"));

    setBusy(true);
    await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
    setBusy(false);
    setSent(true);
  }

  if (sent) {
    return (
      <AuthCard title="Check your email" subtitle="If that email has an account, we've sent a link to reset your password.">
        <Link to="/login" className={`text-sm ${linkClass}`}>Back to log in</Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Reset your password" subtitle="Enter your email and we'll send you a reset link.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className={labelClass}>Email</label>
          <input id="email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" className={inputClass} />
        </div>
        <button type="submit" disabled={busy} className={buttonClass}>
          {busy ? "One moment please" : "Send reset link"}
        </button>
        <Link to="/login" className={`text-center text-sm ${linkClass}`}>Back to log in</Link>
      </form>
    </AuthCard>
  );
}