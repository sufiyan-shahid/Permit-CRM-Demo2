import { useEffect, useMemo } from 'react'
import { X, CheckCircle2, AlertTriangle, Info, Check, ChevronDown } from 'lucide-react'
import { useStore } from '../store'

export const cx = (...args) => args.filter(Boolean).join(' ')

// ------------------------------------------------------------------ Badge
const TONES = {
  slate: 'bg-slate-100 text-slate-700 ring-slate-200',
  amber: 'bg-amber-50 text-amber-800 ring-amber-200',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  red: 'bg-red-50 text-red-700 ring-red-200',
  rose: 'bg-rose-50 text-rose-700 ring-rose-200',
  teal: 'bg-teal-50 text-teal-800 ring-teal-200',
  navy: 'bg-navy-50 text-navy-800 ring-navy-200',
  blue: 'bg-blue-50 text-blue-800 ring-blue-200',
}

const DOTS = {
  slate: 'bg-slate-400',
  amber: 'bg-amber-500',
  green: 'bg-emerald-500',
  red: 'bg-red-500',
  rose: 'bg-rose-500',
  teal: 'bg-teal-500',
  navy: 'bg-navy-500',
  blue: 'bg-blue-500',
}

export function Badge({ tone = 'slate', children, dot, className }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ring-1 ring-inset whitespace-nowrap',
        TONES[tone],
        className,
      )}
    >
      {dot && <span className={cx('h-1.5 w-1.5 rounded-full', DOTS[tone])} />}
      {children}
    </span>
  )
}

// ------------------------------------------------------------------ Button
export function Button({
  variant = 'secondary',
  size = 'md',
  icon: Icon,
  iconRight: IconRight,
  children,
  className,
  ...rest
}) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1 disabled:opacity-50 disabled:pointer-events-none select-none active:scale-[0.98]'
  const sizes = {
    sm: 'h-8 px-3 text-[13px]',
    md: 'h-10 px-4 text-sm',
    lg: 'h-11 px-5 text-sm',
  }
  const variants = {
    primary: 'bg-navy-900 text-white hover:bg-navy-800 shadow-card',
    brand: 'bg-brand-600 text-white hover:bg-brand-700 shadow-card',
    success: 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-card',
    danger: 'bg-red-600 text-white hover:bg-red-700 shadow-card',
    secondary: 'bg-white text-slate-700 border border-slate-300 hover:border-slate-400 hover:bg-slate-50 shadow-card',
    ghost: 'text-slate-600 hover:bg-slate-100',
    dangerSoft: 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100',
  }
  return (
    <button className={cx(base, sizes[size], variants[variant], className)} {...rest}>
      {Icon && <Icon className="h-4 w-4" />}
      {children}
      {IconRight && <IconRight className="h-4 w-4" />}
    </button>
  )
}

// ------------------------------------------------------------------ Card
export function Card({ children, className, pad = true, ...rest }) {
  return (
    <div
      className={cx('rounded-xl border border-slate-200/80 bg-white shadow-card', pad && 'p-5', className)}
      {...rest}
    >
      {children}
    </div>
  )
}

// ------------------------------------------------------------------ Form
export function Field({ label, required, error, hint, children, className }) {
  return (
    <div className={className}>
      {label && (
        <label className="mb-1.5 flex items-center gap-1 text-[13px] font-semibold text-slate-700">
          {label}
          {required && <span className="text-red-500">*</span>}
        </label>
      )}
      {children}
      {error && <p className="mt-1 text-[12px] font-medium text-red-600">{error}</p>}
      {!error && hint && <p className="mt-1 text-[12px] text-slate-400">{hint}</p>}
    </div>
  )
}

const inputBase =
  'w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 shadow-card transition-shadow focus:border-brand-500 focus:outline-none focus:shadow-glow disabled:bg-slate-50 disabled:text-slate-400'

export function Input({ invalid, className, ...rest }) {
  return (
    <input
      className={cx(inputBase, 'h-10', invalid && 'border-red-400 focus:border-red-500 focus:shadow-none', className)}
      {...rest}
    />
  )
}

export function Select({ invalid, children, className, ...rest }) {
  return (
    <div className="relative">
      <select
        className={cx(inputBase, 'h-10 appearance-none pr-8', invalid && 'border-red-400', className)}
        {...rest}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
    </div>
  )
}

export function Textarea({ invalid, className, rows = 4, ...rest }) {
  return (
    <textarea
      rows={rows}
      className={cx(inputBase, 'py-2 leading-relaxed', invalid && 'border-red-400', className)}
      {...rest}
    />
  )
}

export function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex items-center gap-2 text-sm text-slate-700"
    >
      <span
        className={cx(
          'relative h-5 w-9 rounded-full transition-colors',
          checked ? 'bg-brand-600' : 'bg-slate-300',
        )}
      >
        <span
          className={cx(
            'absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all',
            checked ? 'left-[18px]' : 'left-0.5',
          )}
        />
      </span>
      {label}
    </button>
  )
}

// ------------------------------------------------------------------ Modal
export function Modal({ open, onClose, title, subtitle, icon: Icon, children, footer, wide }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose?.()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center" role="dialog">
      <div className="absolute inset-0 bg-navy-950/40 backdrop-blur-[2px] animate-fadeIn" onClick={onClose} />
      <div
        className={cx(
          'relative w-full rounded-2xl border border-slate-200 bg-white shadow-lift animate-popIn',
          wide ? 'max-w-2xl' : 'max-w-md',
        )}
      >
        <div className="flex items-start gap-3 border-b border-slate-100 px-5 py-4">
          {Icon && (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-700">
              <Icon className="h-4.5 w-4.5" size={18} />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-[15px] font-semibold text-navy-900">{title}</h3>
            {subtitle && <p className="mt-0.5 text-[12.5px] text-slate-500">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={16} />
          </button>
        </div>
        <div className="max-h-[65vh] overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-4">{footer}</div>}
      </div>
    </div>
  )
}

// ------------------------------------------------------------------ Toasts
export function Toasts() {
  const toasts = useStore((s) => s.toasts)
  const dismiss = useStore((s) => s.dismissToast)
  if (!toasts.length) return null
  const icons = {
    success: <CheckCircle2 size={18} className="text-emerald-500" />,
    warning: <AlertTriangle size={18} className="text-amber-500" />,
    error: <AlertTriangle size={18} className="text-red-500" />,
    info: <Info size={18} className="text-navy-400" />,
  }
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex w-80 flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-lift animate-toastIn"
        >
          {icons[t.tone] || icons.info}
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold text-slate-800">{t.message}</p>
            {t.detail && <p className="mt-0.5 text-[12px] leading-snug text-slate-500">{t.detail}</p>}
          </div>
          <button onClick={() => dismiss(t.id)} className="text-slate-300 hover:text-slate-500">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}

// ------------------------------------------------------------------ Avatar
const AV_COLORS = [
  'bg-navy-700 text-white',
  'bg-brand-600 text-white',
  'bg-slate-500 text-white',
  'bg-amber-600 text-white',
]

export function Avatar({ name, size = 9, className, tone = 0 }) {
  const initials = useMemo(
    () =>
      String(name || '?')
        .split(' ')
        .map((w) => w[0])
        .slice(0, 2)
        .join('')
        .toUpperCase(),
    [name],
  )
  return (
    <span
      className={cx(
        'flex items-center justify-center rounded-full font-display font-semibold text-[11px]',
        AV_COLORS[tone % AV_COLORS.length],
        className,
      )}
      style={{ height: `${size * 4}px`, width: `${size * 4}px` }}
    >
      {initials}
    </span>
  )
}

// ------------------------------------------------------------------ StatCard
export function StatCard({ label, value, icon: Icon, tone = 'slate', sub }) {
  const iconTones = {
    slate: 'bg-slate-100 text-slate-600',
    navy: 'bg-navy-50 text-navy-700',
    teal: 'bg-teal-50 text-teal-700',
    amber: 'bg-amber-50 text-amber-700',
    green: 'bg-emerald-50 text-emerald-700',
    red: 'bg-red-50 text-red-700',
  }
  return (
    <Card className="group relative overflow-hidden">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>
          <p className="mt-1.5 font-display text-[26px] font-bold leading-none text-navy-900">{value}</p>
          {sub && <p className="mt-1.5 text-[12px] text-slate-400">{sub}</p>}
        </div>
        {Icon && (
          <span className={cx('flex h-10 w-10 items-center justify-center rounded-lg', iconTones[tone])}>
            <Icon size={18} />
          </span>
        )}
      </div>
    </Card>
  )
}

// ------------------------------------------------------------------ KV row
export function KV({ label, value, mono }) {
  return (
    <div>
      <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{label}</dt>
      <dd className={cx('mt-0.5 text-[13.5px] font-medium text-slate-800', mono && 'font-mono text-[12.5px]')}>
        {value || <span className="text-slate-300">—</span>}
      </dd>
    </div>
  )
}

export function KVGrid({ children, className }) {
  return (
    <dl className={cx('grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3', className)}>{children}</dl>
  )
}

// ------------------------------------------------------------------ Empty
export function EmptyState({ icon: Icon = Info, title, desc, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
        <Icon size={22} />
      </span>
      <p className="mt-3 font-display text-[15px] font-semibold text-slate-700">{title}</p>
      {desc && <p className="mt-1 max-w-sm text-[13px] text-slate-400">{desc}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

// ------------------------------------------------------------------ Segmented
export function Segmented({ options, value, onChange, className }) {
  return (
    <div className={cx('inline-flex rounded-lg border border-slate-200 bg-slate-100/70 p-0.5', className)}>
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cx(
            'rounded-md px-3 py-1.5 text-[13px] font-semibold transition-all',
            value === o.value ? 'bg-white text-navy-900 shadow-card' : 'text-slate-500 hover:text-slate-700',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

// ------------------------------------------------------------------ Check / radio row
export function CheckRow({ checked, onChange, label, desc }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={cx(
        'flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-all',
        checked ? 'border-brand-300 bg-brand-50/60 ring-1 ring-brand-200' : 'border-slate-200 hover:border-slate-300',
      )}
    >
      <span
        className={cx(
          'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors',
          checked ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 bg-white',
        )}
      >
        {checked && <Check size={13} strokeWidth={3} />}
      </span>
      <span>
        <span className="block text-[13.5px] font-semibold text-slate-800">{label}</span>
        {desc && <span className="block text-[12px] text-slate-500">{desc}</span>}
      </span>
    </button>
  )
}
