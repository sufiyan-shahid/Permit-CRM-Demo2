import { useMemo, useState } from 'react'
import { ChevronRight, Search, ClipboardList } from 'lucide-react'
import { useStore, contractorOf } from '../../store'
import { REVIEWER_ROLES } from '../../lib/stages'
import { fmtDate, relTime } from '../../lib/format'
import { Badge, Button, Card, EmptyState, Input, Segmented } from '../../components/ui'
import { Dashboard } from './Dashboard'

export default function ReviewerHome() {
  const { reviewerRole, setReviewerRole, reviewerTab, setReviewerTab, navigate } = useStore()
  const tab = reviewerTab
  const setTab = setReviewerTab

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[20px] font-bold text-navy-900">Review workspace</h1>
          <p className="text-[13px] text-slate-500">Switch reviewer roles to demo every hand-off in the chain.</p>
        </div>
        <Segmented
          options={REVIEWER_ROLES.map((r) => ({ value: r.key, label: r.name }))}
          value={reviewerRole}
          onChange={(v) => {
            setReviewerRole(v)
            if (tab !== 'queue') setTab('queue')
            navigate('/reviewer')
          }}
        />
      </div>

      <div className="mt-5 flex items-center gap-1 border-b border-slate-200">
        {[
          { key: 'queue', label: 'Review queue' },
          { key: 'dashboard', label: 'Dashboard' },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={
              tab === t.key
                ? '-mb-px border-b-2 border-navy-900 px-4 py-2.5 text-[13.5px] font-bold text-navy-900'
                : 'px-4 py-2.5 text-[13.5px] font-semibold text-slate-400 hover:text-slate-600'
            }
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-4">{tab === 'queue' ? <Queue /> : <Dashboard />}</div>
    </div>
  )
}

function Queue() {
  const { permits, reviewerRole, navigate, contractors } = useStore()
  const rl = REVIEWER_ROLES.find((r) => r.key === reviewerRole)

  const [q, setQ] = useState('')
  const [ctrFilter, setCtrFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  const queue = useMemo(() => {
    return permits
      .filter((p) => p.stage === rl.stage && (p.status === 'submitted' || p.status === 'in_review'))
      .sort((a, b) => {
        const la = a.history[a.history.length - 1]?.at
        const lb = b.history[b.history.length - 1]?.at
        return new Date(lb) - new Date(la)
      })
  }, [permits, rl.stage])

  const filtered = queue.filter((p) => {
    if (q && !(p.id + p.title).toLowerCase().includes(q.toLowerCase())) return false
    if (ctrFilter !== 'all' && p.contractorId !== ctrFilter) return false
    if (statusFilter === 'submitted' && p.status !== 'submitted') return false
    if (statusFilter === 'in_review' && p.status !== 'in_review') return false
    return true
  })

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-64">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input placeholder="Search applications…" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
        </div>
        <select
          value={ctrFilter}
          onChange={(e) => setCtrFilter(e.target.value)}
          className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-[13px] font-medium text-slate-700 shadow-card focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="all">All contractors</option>
          {contractors.map((c) => (
            <option key={c.id} value={c.id}>{c.company}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-[13px] font-medium text-slate-700 shadow-card focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="all">Any status</option>
          <option value="submitted">Newly submitted</option>
          <option value="in_review">In review</option>
        </select>
        <span className="ml-auto text-[12.5px] font-semibold text-slate-500">
          {filtered.length} of {queue.length} awaiting {rl.name}
        </span>
      </div>

      <Card className="mt-4 overflow-hidden" pad={false}>
        {filtered.length ? (
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                <th className="px-5 py-3">Application</th>
                <th className="hidden px-3 py-3 lg:table-cell">Contractor</th>
                <th className="hidden px-3 py-3 md:table-cell">Requested</th>
                <th className="px-3 py-3">Awaiting</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const ctr = contractorOf(contractors, p)
                const last = p.history[p.history.length - 1]
                return (
                  <tr
                    key={p.id}
                    onClick={() => navigate(`/reviewer/case/${p.id}`)}
                    className="group cursor-pointer border-b border-slate-50 transition-colors last:border-0 hover:bg-slate-50/70"
                  >
                    <td className="max-w-[300px] px-5 py-3.5">
                      <p className="truncate font-semibold text-navy-900 group-hover:text-navy-700">{p.title}</p>
                      <p className="font-mono text-[11.5px] text-slate-400">
                        {p.id} · {p.type === 'incoming' ? 'Incoming' : 'Outgoing'} · {p.term === 'long' ? `${p.durationDays}d` : '1d'}
                      </p>
                    </td>
                    <td className="hidden px-3 py-3.5 lg:table-cell">
                      <span className="font-medium text-slate-700">{ctr?.company}</span>
                    </td>
                    <td className="hidden px-3 py-3.5 text-[12px] text-slate-500 md:table-cell">
                      {p.requestedDate ? fmtDate(p.requestedDate) : '—'}
                    </td>
                    <td className="px-3 py-3.5">
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-amber-600">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500" />
                        {last ? relTime(last.at) : '—'}
                      </span>
                    </td>
                    <td className="px-3 py-3.5">
                      <Badge tone={p.status === 'submitted' ? 'amber' : 'blue'} dot>
                        {p.status === 'submitted' ? 'New submission' : 'In review'}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Button size="sm" variant="secondary" iconRight={ChevronRight} onClick={(e) => { e.stopPropagation(); navigate(`/reviewer/case/${p.id}`) }}>
                        Review
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        ) : (
          <EmptyState
            icon={ClipboardList}
            title="Queue is clear"
            desc="No applications are awaiting this role right now. Switch roles above or submit a new application as a contractor."
          />
        )}
      </Card>
    </div>
  )
}
