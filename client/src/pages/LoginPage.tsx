import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react';
import { Badge, Button, Card, Input, Modal, NivasaLogo } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../lib/api';

const DEMO_STUDENTS = [
  { id: '23CS104', name: 'Aarav Sharma', room: 'A-204' },
  { id: '23EC218', name: 'Priya Nair', room: 'A-302' },
  { id: '24ME087', name: 'Rohan Deshmukh', room: 'A-101' },
  { id: '24CS042', name: 'Kavya Reddy', room: 'A-204' },
  { id: '25AI019', name: 'Kabir Malhotra', room: 'A-101' },
];

const DEMO_STAFF = [
  { role: 'Warden', id: 'EMP-WRD01', name: 'Dr. Meera Kulkarni' },
  { role: 'Mess Mgr', id: 'EMP-MSS01', name: 'Rajesh Verma' },
  { role: 'Security', id: 'EMP-SEC01', name: 'Vikram Singh' },
  { role: 'Maintenance', id: 'EMP-MNT01', name: 'Suresh Yadav' },
  { role: 'Super Admin', id: 'EMP-ADM01', name: 'Ananya Iyer' },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { showToast } = useToast();

  const [rollNumber, setRollNumber] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Forgot password modal
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetRoll, setResetRoll] = useState('');
  const [resetStep, setResetStep] = useState<'request' | 'confirm'>('request');
  const [resetCode, setResetCode] = useState('');
  const [devCodeHint, setDevCodeHint] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetBusy, setResetBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(rollNumber.trim(), password, remember);
      showToast(`Welcome back, ${user.fullName}!`, 'success');
      navigate('/app', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const quickFill = (id: string) => {
    setRollNumber(id);
    setPassword('password123');
    setError('');
  };

  const handleRequestCode = async (e: FormEvent) => {
    e.preventDefault();
    setResetBusy(true);
    try {
      const res = await apiRequest<{ message: string; devResetCode?: string }>('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ rollNumber: resetRoll.trim() }),
      });
      showToast(res.message, 'info');
      setDevCodeHint(res.devResetCode ?? '');
      setResetStep('confirm');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Request failed', 'error');
    } finally {
      setResetBusy(false);
    }
  };

  const handleResetConfirm = async (e: FormEvent) => {
    e.preventDefault();
    setResetBusy(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
          rollNumber: resetRoll.trim(),
          code: resetCode.trim(),
          newPassword,
        }),
      });
      showToast(res.message, 'success');
      setForgotOpen(false);
      setResetStep('request');
      setResetCode('');
      setNewPassword('');
      setDevCodeHint('');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not reset password', 'error');
    } finally {
      setResetBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f6f9ff] lg:flex-row">
      {/* Left Royal Blue branding panel */}
      <div className="relative hidden overflow-hidden flex-col justify-between bg-gradient-to-br from-blue-950 via-blue-800 to-blue-700 p-12 text-white lg:flex lg:w-[44%]">
        <div className="pointer-events-none absolute -right-20 top-12 h-72 w-72 rounded-full bg-sky-300/15 blur-3xl" />
        <div className="pointer-events-none absolute -left-16 bottom-10 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

        <div className="relative">
          <Link to="/">
            <NivasaLogo inverted showTagline />
          </Link>
        </div>

        <div className="animate-fade-up relative max-w-md space-y-6">
          <Badge tone="indigo" className="bg-white/15 text-white ring-white/25 backdrop-blur-xs">
            Aravali Residence · Block A
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight leading-tight">
            One unified portal for calmer, smarter hostel living.
          </h1>
          <p className="text-sm leading-relaxed text-blue-100">
            Sign in with your college roll number or staff employee ID to access fees, mess schedules, outpasses, Face Recognition entry, complaints, and notices.
          </p>
          <div className="space-y-3 pt-2 text-xs text-blue-100">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-emerald-300" />
              Role-based access control enforced on every backend route
            </div>
            <div className="flex items-center gap-2.5">
              <KeyRound className="h-4 w-4 text-sky-200" />
              Hashed credentials & signed JWT session tokens
            </div>
          </div>
        </div>

        <p className="relative text-xs text-blue-200/80">© {new Date().getFullYear()} NIVASA Platform</p>
      </div>

      {/* Right login form */}
      <div className="flex flex-1 flex-col items-center justify-center px-5 py-10 sm:px-8">
        <div className="animate-fade-up w-full max-w-md">
          <div className="mb-6 flex items-center justify-between">
            <Link
              to="/"
              className="group inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-blue-700"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" /> Back to home
            </Link>
            <div className="lg:hidden">
              <NivasaLogo />
            </div>
          </div>

          <Card className="border-blue-100 p-6 shadow-xl shadow-blue-900/6 sm:p-8">
            <h2 className="text-xl font-semibold text-blue-950">Sign in to NIVASA</h2>
            <p className="mt-1 text-sm text-slate-500">Enter your roll number or employee ID.</p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <Input
                label="College Roll Number / Employee ID"
                placeholder="e.g. 23CS104 or EMP-WRD01"
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                required
                autoComplete="username"
              />

              <label className="block space-y-1.5">
                <span className="block text-xs font-medium text-slate-700">Password</span>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 transition duration-200 hover:border-blue-200 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-blue-700 cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </label>

              <div className="flex items-center justify-between text-xs">
                <label className="flex cursor-pointer items-center gap-2 text-slate-600">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-blue-700 focus:ring-blue-500"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResetRoll(rollNumber);
                    setResetStep('request');
                    setForgotOpen(true);
                  }}
                  className="font-medium text-blue-700 hover:text-blue-800 hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>

              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  {error}
                </div>
              )}

              <Button type="submit" loading={submitting} size="lg" className="w-full">
                Sign in
              </Button>
            </form>
          </Card>

          {/* One-click demo accounts — all 5 separate students + 5 staff roles */}
          <Card className="mt-5 border-blue-100 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-blue-950">Quick-fill Student Accounts</span>
              <span className="text-[11px] text-slate-400">Password: password123</span>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {DEMO_STUDENTS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => quickFill(s.id)}
                  className={`rounded-xl border px-2.5 py-2 text-left transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${
                    rollNumber.toUpperCase() === s.id
                      ? 'border-blue-400 bg-blue-50 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-blue-200 hover:bg-blue-50/40'
                  }`}
                >
                  <div className="truncate text-[11px] font-semibold text-blue-950">{s.name}</div>
                  <div className="text-[10px] text-slate-500">{s.id} · {s.room}</div>
                </button>
              ))}
            </div>

            <div className="border-t border-slate-100 pt-2.5">
              <span className="mb-2 block text-[11px] font-semibold text-slate-500">Staff &amp; Admin Accounts</span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {DEMO_STAFF.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => quickFill(acc.id)}
                    className={`rounded-xl border px-2.5 py-2 text-left transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${
                      rollNumber.toUpperCase() === acc.id
                        ? 'border-blue-400 bg-blue-50 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-blue-200 hover:bg-blue-50/40'
                    }`}
                  >
                    <div className="text-[11px] font-semibold text-blue-950">{acc.role}</div>
                    <div className="truncate text-[10px] text-slate-500">{acc.id}</div>
                  </button>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Forgot password modal */}
      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset your password"
        subtitle="Verify with your roll number or employee ID."
      >
        {resetStep === 'request' ? (
          <form onSubmit={handleRequestCode} className="space-y-4">
            <Input
              label="Roll Number / Employee ID"
              placeholder="e.g. 23CS104"
              value={resetRoll}
              onChange={(e) => setResetRoll(e.target.value)}
              required
            />
            <Button type="submit" loading={resetBusy} className="w-full">
              Send 6-digit Reset Code
            </Button>
          </form>
        ) : (
          <form onSubmit={handleResetConfirm} className="space-y-4">
            {devCodeHint && (
              <div className="rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs text-blue-800">
                <strong>Local Dev Mode:</strong> Your reset code is <code className="font-mono font-bold">{devCodeHint}</code>.
              </div>
            )}
            <Input
              label="6-digit Reset Code"
              value={resetCode}
              onChange={(e) => setResetCode(e.target.value)}
              maxLength={6}
              required
            />
            <Input
              label="New Password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={6}
              required
            />
            <Button type="submit" loading={resetBusy} className="w-full">
              Update Password
            </Button>
          </form>
        )}
      </Modal>
    </div>
  );
}
