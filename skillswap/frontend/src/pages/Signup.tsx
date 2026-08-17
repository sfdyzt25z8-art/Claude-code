import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../store/auth";
import { ApiError } from "../lib/api";

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: "", username: "", email: "", password: "", birthYear: "" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await signup({
        firstName: form.firstName,
        username: form.username,
        email: form.email,
        password: form.password,
        birthYear: form.birthYear ? Number(form.birthYear) : undefined,
      });
      navigate("/onboarding");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Couldn't create your account. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">S</div>
          <span className="text-lg font-bold">SkillSwap</span>
        </Link>
        <div className="card p-6 sm:p-8">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Create your account</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Start trading skills in a couple of minutes.</p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div>
              <label className="label">First name</label>
              <input required maxLength={40} className="input" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} placeholder="Alex" />
            </div>
            <div>
              <label className="label">Username</label>
              <input required minLength={3} maxLength={24} pattern="[a-zA-Z0-9_]+" className="input" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="alex_learns" />
            </div>
            <div>
              <label className="label">Email</label>
              <input required type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
            </div>
            <div>
              <label className="label">Password</label>
              <input required minLength={8} type="password" className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" />
            </div>
            <div>
              <label className="label">Birth year <span className="font-normal text-slate-400">(optional — helps us apply the right safety defaults)</span></label>
              <input type="number" min={1900} max={new Date().getFullYear()} className="input" value={form.birthYear} onChange={(e) => setForm({ ...form, birthYear: e.target.value })} placeholder="1998" />
            </div>

            {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">{error}</p>}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>
        </div>
        <p className="mt-4 text-center text-sm text-slate-500 dark:text-slate-400">
          Already have an account? <Link to="/login" className="font-medium text-brand-600 dark:text-brand-400">Log in</Link>
        </p>
      </div>
    </div>
  );
}
