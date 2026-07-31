import {
  FilePlus2,
  ArrowUpRight,
  Undo2,
  CheckCircle2,
  XCircle,
  PencilLine,
  Save,
} from 'lucide-react'
import { fmtDate, fmtTime, relTime } from '../lib/format'
import { cx } from './ui'

const EVENT_META = {
  submitted: { icon: FilePlus2, dot: 'bg-navy-500', ring: 'ring-navy-100 text-navy-700', label: 'Submitted' },
  forwarded: { icon: ArrowUpRight, dot: 'bg-emerald-500', ring: 'ring-emerald-100 text-emerald-700', label: 'Forwarded' },
  returned: { icon: Undo2, dot: 'bg-red-500', ring: 'ring-red-100 text-red-600', label: 'Returned' },
  resubmitted: { icon: PencilLine, dot: 'bg-brand-500', ring: 'ring-brand-100 text-brand-700', label: 'Resubmitted' },
  rejected: { icon: XCircle, dot: 'bg-rose-500', ring: 'ring-rose-100 text-rose-700', label: 'Rejected' },
  approved: { icon: CheckCircle2, dot: 'bg-emerald-500', ring: 'ring-emerald-100 text-emerald-700', label: 'Approved' },
  draft_saved: { icon: Save, dot: 'bg-slate-400', ring: 'ring-slate-200 text-slate-500', label: 'Draft saved' },
}

/**
 * Vertical audit timeline. Newest at bottom (chronological), so the current
 * state sits at the end — matches how a case file reads.
 */
export function Timeline({ events, compact }) {
  const sorted = [...events].sort((a, b) => new Date(a.at) - new Date(b.at))
  const last = sorted[sorted.length - 1]
  return (
    <ol className="relative">
      <span className="absolute bottom-4 left-[15px] top-2 w-px bg-slate-200" />
      {sorted.map((e, i) => {
        const meta = EVENT_META[e.event] || EVENT_META.forwarded
        const Icon = meta.icon
        const isLast = e === last
        return (
          <li key={e.id || i} className="relative flex gap-3.5 pb-5 last:pb-0">
            <span className="relative z-10 mt-0.5 shrink-0">
              <span
                className={cx(
                  'flex h-8 w-8 items-center justify-center rounded-full ring-4',
                  meta.ring,
                )}
              >
                <Icon size={14} />
              </span>
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-[13px] font-bold text-slate-800">{meta.label}</span>
                <span className="text-[11.5px] text-slate-400">Stage {e.stage}</span>
                <span className="ml-auto shrink-0 text-[11.5px] font-medium text-slate-400" title={fmtDate(e.at)}>
                  {fmtDate(e.at)} {fmtTime(e.at)}
                </span>
              </div>
              <p className="mt-0.5 text-[12.5px] text-slate-500">
                <span className="font-semibold text-slate-700">{e.actor}</span>
                {e.role && <span className="text-slate-400"> · {e.role}</span>}
              </p>
              {e.note && (
                <p
                  className={cx(
                    'mt-1.5 rounded-lg border bg-slate-50/80 px-3 py-2 text-[12.5px] leading-relaxed text-slate-600',
                    e.event === 'returned' && 'border-red-100 bg-red-50/70 text-red-800',
                    e.event === 'rejected' && 'border-rose-100 bg-rose-50/70 text-rose-800',
                    e.event === 'approved' && 'border-emerald-100 bg-emerald-50/70 text-emerald-800',
                  )}
                >
                  {e.note}
                </p>
              )}
              {!compact && isLast && e.event === 'submitted' && (
                <p className="mt-1 text-[11px] text-slate-400">awaiting {relTime(e.at)} · next: FMCO review</p>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
