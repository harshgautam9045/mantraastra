import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { Loader2, X } from 'lucide-react';

export function NivasaLogo({ inverted = false, showTagline = false }: { inverted?: boolean; showTagline?: boolean }) {
  return (
    <div className="group flex items-center gap-2.5 select-none">
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-2 ${
          inverted
            ? 'bg-white text-blue-800 shadow-md shadow-blue-950/20'
            : 'bg-gradient-to-br from-blue-600 to-blue-800 text-white shadow-md shadow-blue-700/25'
        }`}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.1">
          <path d="M4 11.5L12 5l8 6.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M6.5 10.5V19h11v-8.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M10 19v-4.5h4V19" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="leading-tight">
        <div className={`text-[15px] font-bold tracking-tight ${inverted ? 'text-white' : 'text-blue-950'}`}>
          NIVASA
        </div>
        {showTagline && (
          <div className={`text-[11px] font-medium ${inverted ? 'text-blue-100/90' : 'text-slate-500'}`}>
            A smarter place to belong.
          </div>
        )}
      </div>
    </div>
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  className = '',
  children,
  disabled,
  ...props
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-200 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100 cursor-pointer';
  const variants: Record<string, string> = {
    primary:
      'bg-gradient-to-r from-blue-700 to-blue-600 text-white shadow-sm shadow-blue-700/25 hover:from-blue-800 hover:to-blue-700 hover:-translate-y-0.5 hover:shadow-md hover:shadow-blue-700/30',
    secondary:
      'bg-blue-950 text-white shadow-sm hover:bg-blue-900 hover:-translate-y-0.5 hover:shadow-md',
    outline:
      'border border-blue-200/90 bg-white text-blue-900 hover:border-blue-300 hover:bg-blue-50/70 hover:-translate-y-0.5',
    ghost: 'text-slate-600 hover:bg-blue-50 hover:text-blue-800',
    danger: 'bg-rose-600 text-white hover:bg-rose-700 hover:-translate-y-0.5 shadow-sm',
  };
  const sizes: Record<string, string> = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5.5 py-2.5 text-sm',
  };
  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export function Card({
  children,
  className = '',
  interactive = false,
}: {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(30,58,138,0.04)] ${
        interactive ? 'card-interactive' : 'transition-colors duration-200'
      } ${className}`}
    >
      {children}
    </div>
  );
}

type BadgeTone = 'slate' | 'indigo' | 'emerald' | 'amber' | 'rose' | 'blue';

export function Badge({
  children,
  tone = 'slate',
  className = '',
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  const tones: Record<BadgeTone, string> = {
    slate: 'bg-slate-100 text-slate-700 ring-slate-200/80',
    indigo: 'bg-blue-50 text-blue-700 ring-blue-200/80',
    emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200/70',
    amber: 'bg-amber-50 text-amber-800 ring-amber-200/70',
    rose: 'bg-rose-50 text-rose-700 ring-rose-200/70',
    blue: 'bg-sky-50 text-sky-700 ring-sky-200/70',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function statusTone(status: string): BadgeTone {
  const s = status.toUpperCase();
  if (['PAID', 'APPROVED', 'RESOLVED', 'CLOSED', 'ENTRY', 'AVAILABLE', 'CLAIMED', 'RETURNED'].includes(s)) return 'emerald';
  if (['PENDING', 'ASSIGNED', 'PARTIAL', 'MEDIUM', 'WEEKEND', 'MAINTENANCE'].includes(s)) return 'amber';
  if (['OVERDUE', 'REJECTED', 'URGENT', 'HIGH', 'FLAGGED', 'LOST'].includes(s)) return 'rose';
  if (['IN_PROGRESS', 'CHECKED_OUT', 'EXIT', 'FOUND', 'EVENTS'].includes(s)) return 'indigo';
  return 'slate';
}

export function Input({
  label,
  error,
  className = '',
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string }) {
  return (
    <label className="block space-y-1.5">
      {label && <span className="block text-xs font-medium text-slate-700">{label}</span>}
      <input
        className={`w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition duration-200 hover:border-blue-200 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/12 ${className}`}
        {...props}
      />
      {error && <span className="block text-xs text-rose-600">{error}</span>}
    </label>
  );
}

export function Select({
  label,
  className = '',
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  return (
    <label className="block space-y-1.5">
      {label && <span className="block text-xs font-medium text-slate-700">{label}</span>}
      <select
        className={`w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition duration-200 hover:border-blue-200 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/12 ${className}`}
        {...props}
      >
        {children}
      </select>
    </label>
  );
}

export function Textarea({
  label,
  className = '',
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }) {
  return (
    <label className="block space-y-1.5">
      {label && <span className="block text-xs font-medium text-slate-700">{label}</span>}
      <textarea
        className={`w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition duration-200 hover:border-blue-200 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/12 ${className}`}
        rows={3}
        {...props}
      />
    </label>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-lg',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;
  return (
    <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-blue-950/35 p-4 backdrop-blur-[3px]">
      <div className={`animate-scale-in w-full ${maxWidth} rounded-2xl border border-blue-100 bg-white shadow-2xl shadow-blue-950/15 max-h-[90vh] flex flex-col`}>
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
          <div>
            <h3 className="text-base font-semibold text-blue-950">{title}</h3>
            {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 transition hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="animate-fade-up flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-blue-950 sm:text-2xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="animate-fade-up flex flex-col items-center justify-center rounded-2xl border border-dashed border-blue-200 bg-white px-6 py-12 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
        {icon}
      </div>
      <h3 className="text-sm font-semibold text-blue-950">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-slate-500">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function LoadingScreen({ label = 'Loading NIVASA…' }: { label?: string }) {
  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 text-slate-500">
      <Loader2 className="h-6 w-6 animate-spin text-blue-700" />
      <p className="text-sm">{label}</p>
    </div>
  );
}
