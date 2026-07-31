import { useMemo, useState } from 'react'
import { FilePlus2, Search, RotateCcw, FileText, Clock } from 'lucide-react'
import { useStore } from '../../store'
import { contractorById } from '../../data'
import { statusAtStage, STATUS_META } from '../../lib/stages'
import { fmtDate } from '../../lib/format'
import { cx, Badge, Button, Card, EmptyState, Input, Segmented, Avatar } from '../../components/ui'

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'draft', label: 'Drafts' },
  { value: 'active', label: 'In review' },
  { value: 'returned', label: 'Returned' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
]

export default function ContractorHome() {
  const { contractorId, permits, navigate, contractors } = useStore()
  const [filter, setFilter] = useState('all')
  const [q, setQ] = useState('')
  const ctr = contractorById(contractorId) || contractors[0]

  const mine = useMemo(
    () =>
      permits
        .filter((p) => p.contractorId === contractorId)
        .sort((a, b) => new Date(b.history[b.history.length - 1]?.at || 0) - new Date(a.history[a.history.length - 1]?.at || 0)),
    [permits, contractorId],
  )

  const filtered = mine.filter((p) => {
    const st = statusAtStage(p)
    const s = st === 'in_review' || st === 'submitted' ? 'active' : st
    if (filter !== 'all' && s !== filter) return false
    if (q && !(p.id + p.title).toLowerCase().includes(q.toLowerCase())) return false
    return true
  })

  const counts = {
    draft: mine.filter((p) => statusAtStage(p) === 'draft').length,
    active: mine.filter((p) => ['submitted', 'in_review'].includes(statusAtStage(p))).length,
    returned: mine.filter((p) => statusAtStage(p) === 'returned').length,
    approved: mine.filter((p) => statusAtStage(p) === 'approved').length,
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-[20px] font-bold text-navy-900">My Permits</h1>
          <p className="text-[13px] text-slate-500">
            {ctr.company} · {mine.length} applications · track every stage and resubmit when returned
          </p>
        </div>
        <Button variant="primary" icon={FilePlus2} onClick={() => navigate('/contractor/new')}>
          New permit
        </Button>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Segmented options={FILTERS} value={filter} onChange={setFilter} />
        <div className="relative ml-auto w-full sm:w-64">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input placeholder="Search by ID or title…" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <MiniStat label="Drafts" value={counts.draft} tone="text-slate-600" />
        <MiniStat label="In review" value={counts.active} tone="text-amber-600" />
        <MiniStat label="Returned" value={counts.returned} tone="text-red-600" />
        <MiniStat label="Approved" value={counts.approved} tone="text-emerald-600" />
      </div>

      <Card className="mt-4 overflow-hidden" pad={false}>
        {filtered.length ? (
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                <th className="px-5 py-3">Permit</th>
                <th className="px-3 py-3">Type</th>
                <th className="hidden px-3 py-3 md:table-cell">Dates</th>
                <th className="px-3 py-3">Stage</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const st = statusAtStage(p)
                const meta = STATUS_META[st]
                const isDraft = st === 'draft'
                const isReturned = st === 'returned'
                const last = p.history[p.history.length - 1]
                return (
                  <tr
                    key={p.id}
                    onClick={() => navigate(`/contractor/permit/${p.id}`)}
                    className="group cursor-pointer border-b border-slate-50 transition-colors last:border-0 hover:bg-slate-50/70"
                  >
                    <td className="max-w-[320px] px-5 py-3.5">
                      <p className="truncate font-semibold text-navy-900 group-hover:text-navy-700">{p.title || <span className="text-slate-400">Untitled draft</span>}</p>
                      <p className="font-mono text-[11.5px] text-slate-400">
                        {p.id} · updated {last ? fmtDate(last.at) : '—'}
                      </p>
                    </td>
                    <td className="px-3 py-3.5">
                      <Badge tone={p.type === 'incoming' ? 'blue' : 'teal'}>{p.type === 'incoming' ? 'Incoming' : 'Outgoing'}</Badge>
                    </td>
                    <td className="hidden whitespace-nowrap px-3 py-3.5 text-[12px] text-slate-500 md:table-cell">
                      {p.requestedDate ? (
                        <>
                          {fmtDate(p.requestedDate)}
                          {p.term === 'long' && <span className="text-slate-400"> · {p.durationDays}d</span>}
                        </>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                    <td className="px-3 py-3.5">
                      {isDraft ? (
                        <span className="text-[12px] font-semibold text-slate-400">Not submitted</span>
                      ) : (
                        <span className={cx('inline-flex items-center gap-1.5 text-[12px] font-semibold', p.stage === 6 ? 'text-emerald-600' : 'text-navy-800')}>
                          {Array.from({ length: 6 }, (_, i) => (
                            <span
                              key={i}
                              className={cx(
                                'h-1.5 w-1.5 rounded-full',
                                i < (st === 'approved' ? 6 : st === 'rejected' ? p.stage - 1 : p.stage - 1) ? 'bg-emerald-500' : i === p.stage - 1 ? 'bg-navy-800' : 'bg-slate-200',
                              )}
                            />
                          ))}
                          Stage {st === 'approved' ? '✓' : p.stage}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3.5">
                      <Badge tone={meta.tone} dot>{meta.label}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {isReturned ? (
                        <Button size="sm" variant="dangerSoft" icon={RotateCcw} onClick={(e) => { e.stopPropagation(); navigate(`/contractor/new/${p.id}`) }}>
                          Correct & resubmit
                        </Button>
                      ) : isDraft ? (
                        <Button size="sm" variant="secondary" icon={FileText} onClick={(e) => { e.stopPropagation(); navigate(`/contractor/new/${p.id}`) }}>
                          Continue draft
                        </Button>
                      ) : (
                        <Button size="sm" variant="ghost" icon={Clock} onClick={(e) => { e.stopPropagation(); navigate(`/contractor/permit/${p.id}`) }}>
                          Track
                        </Button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        ) : (
          <EmptyState
            icon={FilePlus2}
            title={mine.length ? 'Nothing matches these filters' : 'No permits yet'}
            desc="Start your first application — it takes about two minutes."
            action={
              <Button variant="primary" icon={FilePlus2} onClick={() => navigate('/contractor/new')}>
                New permit
              </Button>
            }
          />
        )}
      </Card>
    </div>
  )
}

function MiniStat({ label, value, tone }) {
  return (
    <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3 shadow-card">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className={cx('mt-0.5 font-display text-[22px] font-bold leading-none', tone)}>{value}</p>
    </div>
  )
}
