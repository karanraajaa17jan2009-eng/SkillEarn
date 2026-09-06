import { useState } from 'react';
import { Link } from 'react-router-dom';
import { requestPasswordReset, resetPassword } from '../api/authApi';
import { AuthFrame } from './LoginPage';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState('request');
  const [form, setForm] = useState({ email: '', otp: '', password: '', confirmation: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function update(field, value) { setForm((current) => ({ ...current, [field]: value })); }

  async function sendCode(event) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try { await requestPasswordReset(form.email); setStep('reset'); setMessage('Check your inbox for a six-digit reset code. It expires in 10 minutes.'); }
    catch (requestError) { setError(requestError.response?.data?.message || 'Unable to send a reset code right now'); }
    finally { setBusy(false); }
  }

  async function savePassword(event) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    if (form.password !== form.confirmation) { setError('Passwords do not match'); setBusy(false); return; }
    try { await resetPassword({ email: form.email, otp: form.otp, password: form.password }); setStep('complete'); setMessage('Your password has been updated.'); }
    catch (requestError) { setError(requestError.response?.data?.message || 'Unable to update your password'); }
    finally { setBusy(false); }
  }

  return <AuthFrame eyebrow="Account recovery" title={step === 'complete' ? 'You are back in control.' : 'Reset your password.'}>
    {step === 'request' && <form onSubmit={sendCode} className="space-y-5"><div className="rounded-2xl bg-paper p-4 text-sm leading-6 text-ink/65">Enter the email connected to your SkillEarn account. We will send a private reset code if it exists.</div><Field label="Email address" type="email" value={form.email} onChange={(value) => update('email', value)} />{feedback(error, message)}<button disabled={busy} className="w-full rounded-full bg-flame px-5 py-3 font-bold text-white disabled:opacity-50">{busy ? 'Sending code...' : 'Send reset code'}</button><p className="text-center text-sm text-ink/60"><Link to="/login" className="font-bold text-flame">Back to login</Link></p></form>}
    {step === 'reset' && <form onSubmit={savePassword} className="space-y-5"><div className="rounded-2xl bg-paper p-4 text-sm leading-6 text-ink/65">Use the six-digit code from your email, then choose a strong password with at least eight characters.</div><Field label="Reset code" value={form.otp} onChange={(value) => update('otp', value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" maxLength={6} /><PasswordField label="New password" value={form.password} onChange={(value) => update('password', value)} /><PasswordField label="Confirm new password" value={form.confirmation} onChange={(value) => update('confirmation', value)} />{feedback(error, message)}<button disabled={busy} className="w-full rounded-full bg-flame px-5 py-3 font-bold text-white disabled:opacity-50">{busy ? 'Updating password...' : 'Update password'}</button><button type="button" onClick={() => setStep('request')} className="w-full text-sm font-bold text-ink/55">Use a different email</button></form>}
    {step === 'complete' && <div className="space-y-5"><div className="grid h-14 w-14 place-items-center rounded-2xl bg-mint text-2xl font-black text-ink">✓</div><p className="leading-7 text-ink/65">Your new password is ready. Sign in to continue building your next great piece of work.</p><Link to="/login" className="block w-full rounded-full bg-flame px-5 py-3 text-center font-bold text-white">Continue to login</Link></div>}
  </AuthFrame>;
}

function feedback(error, message) { return <>{error && <p className="rounded-2xl bg-flame/10 px-4 py-3 text-sm font-bold text-flame">{error}</p>}{message && <p className="rounded-2xl bg-mint/40 px-4 py-3 text-sm font-bold text-ink">{message}</p>}</>; }
function Field({ label, type = 'text', value, onChange, ...props }) { return <label className="block text-sm font-bold">{label}<input required type={type} value={value} onChange={(event) => onChange(event.target.value)} className="mt-2 w-full rounded-2xl border border-ink/10 bg-paper px-4 py-3 font-normal outline-none transition focus:border-flame" {...props} /></label>; }
function PasswordField({ label, value, onChange }) { const [visible, setVisible] = useState(false); return <label className="block text-sm font-bold">{label}<span className="relative mt-2 block"><input required minLength={8} type={visible ? 'text' : 'password'} value={value} onChange={(event) => onChange(event.target.value)} className="w-full rounded-2xl border border-ink/10 bg-paper px-4 py-3 pr-20 font-normal outline-none transition focus:border-flame" /><button type="button" onClick={() => setVisible(!visible)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-black text-ink/45">{visible ? 'Hide' : 'Show'}</button></span></label>; }
