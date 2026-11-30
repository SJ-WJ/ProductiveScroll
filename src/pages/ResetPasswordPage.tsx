import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import AuthCard, { buttonClass, inputClass, labelClass, linkClass } from "../components/AuthCard";
import { supabase } from "../lib/supabase";
import { useSession } from "../lib/useSession";

export default function ResetPasswordPage() {
  const session = useSession();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get("password"));

    setBusy(true);
    setError("");
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);

    if (error) setError(error.message);
    else navigate("/");
  }

  if (session === undefined) return null;

  if (session === null) {
    return (
      <AuthCard title="Link expired" subtitle="This reset link is invalid or has already been used.">
        <Link to="/forgot-password" className={`text-sm ${linkClass}`}>Send a new link</Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Choose a new password" subtitle={`For ${session.user.email}`}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" className={labelClass}>New password</label>
          <input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" placeholder="At least 8 characters" className={inputClass} />
          {error && <p role="alert" className="text-[13px] text-danger">{error}</p>}
        </div>
        <button type="submit" disabled={busy} className={buttonClass}>
          {busy ? "One moment please" : "Update password"}
        </button>
      </form>
    </AuthCard>
  );
}