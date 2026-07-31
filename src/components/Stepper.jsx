import { Check, Undo2, XCircle } from 'lucide-react'
import { STAGES } from '../lib/stages'
import { cx } from './ui'

/**
 * Horizontal 6-stage progress stepper.
 * permit.stage = stage currently awaiting action (1..6).
 * status: draft | submitted | in_review | returned | approved | rejected
 */
export function StageStepper({ permit, compact }) {
  const { stage, status } = permit
  const current = status === 'approved' ? 7 : status === 'rejected' ? stage : stage

  return (
    <div className={cx('w-full', compact && 'max-w-xl')}>
      <ol className="flex items-center">
        {STAGES.map((s, i) => {
          const idx = i + 1
          const isDone = status === 'approved' ? idx < 6 : status === 'rejected' ? idx < current : idx < current
          const isCurrent = status === 'returned' ? idx === 1 && status === 'returned' : idx === current
          const isRejectedAt = status === 'rejected' && idx === current
          return (
            <li key={s.stage} className={cx('relative flex items-center', i > 0 && 'flex-1')}>
              {i > 0 && (
                <span
                  className={cx(
                    'absolute -top-[3px] right-1/2 left-[-50%] h-[2px]',
                    isDone || idx <= (status === 'approved' ? 6 : current - 1) ? 'bg-emerald-500' : 'bg-slate-200',
                  )}
                />
              )}
              <span className="relative z-10 flex flex-col items-center gap-1.5">
                <span
                  className={cx(
                    'flex h-8 w-8 items-center justify-center rounded-full border-2 font-display text-[12px] font-bold transition-all',
                    isDone && 'border-emerald-500 bg-emerald-500 text-white',
                    isRejectedAt && 'border-rose-500 bg-rose-500 text-white',
                    isCurrent &&
                      status === 'returned' &&
                      'border-red-400 bg-white text-red-600 ring-4 ring-red-100',
                    isCurrent && !isDone && status !== 'returned' && 'border-navy-800 bg-white text-navy-900 ring-4 ring-navy-100',
                    !isDone && !isCurrent && 'border-slate-200 bg-white text-slate-400',
                  )}
                >
                  {isRejectedAt ? <XCircle size={15} /> : isDone ? <Check size={15} strokeWidth={3} /> : status === 'returned' && idx === 1 ? <Undo2 size={14} /> : idx}
                </span>
                {!compact && (
                  <span
                    className={cx(
                      'whitespace-nowrap text-[11px] font-semibold',
                      isCurrent ? 'text-navy-900' : isDone ? 'text-slate-600' : 'text-slate-400',
                    )}
                  >
                    {s.name}
                  </span>
                )}
                {!compact && (
                  <span className="hidden whitespace-nowrap text-[10px] text-slate-400 md:block">{s.short}</span>
                )}
              </span>
            </li>
          )
        })}
        {status === 'approved' && (
          <li className="relative flex items-center">
            <span className="absolute -top-[3px] right-1/2 left-[-50%] h-[2px] bg-emerald-500" />
            <span className="relative z-10 flex flex-col items-center gap-1.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-emerald-500 bg-emerald-500 text-white ring-4 ring-emerald-100">
                <Check size={15} strokeWidth={3} />
              </span>
              {!compact && (
                <span className="whitespace-nowrap text-[11px] font-bold text-emerald-600">Approved</span>
              )}
            </span>
          </li>
        )}
      </ol>
    </div>
  )
}
