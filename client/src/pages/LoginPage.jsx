import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true);
    try { await signIn(form); navigate(location.state?.from?.pathname || '/dashboard', { replace: true }); }
    catch (requestError) { setError(requestError.response?.data?.message || 'Unable to sign in right now'); }
    finally { setBusy(false); }
  }
  return <AuthFrame eyebrow="Welcome back" title="Keep the work moving."><form onSubmit={submit} className="space-y-5"><Field label="Email" type="email" value={form.email} onChange={(value) => setForm({ ...form, email: value })} /><label className="block text-sm font-bold">Password<span className="relative mt-2 block"><input required type={showPassword ? 'text' : 'password'} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="w-full rounded-2xl border border-ink/10 bg-paper px-4 py-3 pr-20 font-normal outline-none focus:border-flame" /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-black text-ink/45">{showPassword ? 'Hide' : 'Show'}</button></span></label><div className="-mt-2 text-right"><Link to="/forgot-password" className="text-sm font-bold text-flame">Forgot password?</Link></div>{error && <p className="rounded-2xl bg-flame/10 px-4 py-3 text-sm font-bold text-flame">{error}</p>}<button disabled={busy} className="w-full rounded-full bg-flame px-5 py-3 font-bold text-white disabled:opacity-50">{busy ? 'Signing in...' : 'Log in'}</button><div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.14em] text-ink/30"><span className="h-px flex-1 bg-ink/10" />or<span className="h-px flex-1 bg-ink/10" /></div><a href={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'}/auth/google`} className="block w-full rounded-full border border-ink/15 px-5 py-3 text-center font-bold transition hover:border-ink/40">Continue with Google</a><p className="text-center text-sm text-ink/60">New here? <Link to="/signup" className="font-bold text-flame">Create an account</Link></p></form></AuthFrame>;
}

function Field({ label, type = 'text', value, onChange, required = true }) { return <label className="block text-sm font-bold">{label}<input required={required} type={type} value={value} onChange={(event) => onChange(event.target.value)} className="mt-2 w-full rounded-2xl border border-ink/10 bg-paper px-4 py-3 font-normal outline-none focus:border-flame" /></label>; }

export function AuthFrame({ eyebrow, title, children }) { return <div className="min-h-screen bg-paper text-ink"><div className="mx-auto grid min-h-screen max-w-6xl items-center gap-12 px-5 py-10 lg:grid-cols-[0.8fr_1fr] lg:px-12"><div className="hidden lg:block"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-2xl bg-flame font-display text-xl font-black text-white">S</span><p className="font-display text-xl font-black">SkillEarn</p></div><h1 className="mt-8 max-w-md font-display text-6xl font-black leading-none tracking-[-0.05em]">Work that feels worth doing.</h1><p className="mt-6 max-w-sm leading-7 text-ink/60">A trusted place for Clients to find focused help and Helpers to build a body of work.</p><div className="mt-10 flex gap-3"><span className="rounded-full bg-white px-4 py-2 text-xs font-black ring-1 ring-ink/10">Verified people</span><span className="rounded-full bg-mint/50 px-4 py-2 text-xs font-black">Focused work</span></div></div><section className="mx-auto w-full max-w-md rounded-[2rem] bg-white p-7 shadow-xl shadow-ink/5 ring-1 ring-ink/5 md:p-10"><p className="text-sm font-black uppercase tracking-[0.15em] text-flame">{eyebrow}</p><h2 className="mt-3 mb-8 font-display text-4xl font-black leading-none">{title}</h2>{children}</section></div></div>; }
