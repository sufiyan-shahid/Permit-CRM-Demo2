import { useMemo, useState } from 'react'
import {
  Files,
  Inbox,
  Timer,
  CheckCircle2,
  Undo2,
  Download,
  Layers,
} from 'lucide-react'
import { useStore, contractorOf } from '../../store'
import { STAGES, STATUS_META, statusAtStage } from '../../lib/stages'
import { fmtDate } from '../../lib/format'
import { downloadCSV } from '../../lib/csv'
import { Badge, Button, Card, StatCard } from '../../components/ui'

export function Dashboard() {
  const { permits, contractors } = useStore()
  const [ctrFilter, setCtrFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  const stats = useMemo(() => {
    const total = permits.length
    const draft = permits.filter((p) => statusAtStage(p) === 'draft').length
    const review = permits.filter((p) => ['submitted', 'in_review'].includes(statusAtStage(p))).length
    const approved = permits.filter((p) => statusAtStage(p) === 'approved').length
    const returned = permits.filter((p) => statusAtStage(p) === 'returned').length
    return { total, draft, review, approved, returned }
  }, [permits])

  const stageCounts = useMemo(() => {
    const map = {}
    for (const s of STAGES) map[s.stage] = 0
    for (const p of permits) {
      if (['submitted', 'in_review'].includes(statusAtStage(p))) map[p.stage] = (map[p.stage] || 0) + 1
    }
    return map
  }, [permits])

  const filtered = permits
    .filter((p) => {
      if (ctrFilter !== 'all' && p.contractorId !== ctrFilter) return false
      const st = statusAtStage(p)
      if (statusFilter !== 'all' && st !== statusFilter) return false
      if (from && p.requestedDate && p.requestedDate < from) return false
      if (to && p.requestedDate && p.requestedDate > to) return false
      return true
    })
    .sort((a, b) => new Date(b.requestedDate || 0) - new Date(a.requestedDate || 0))

  const exportRows = filtered.map((p) => {
    const ctr = contractorOf(contractors, p)
    const st = statusAtStage(p)
    return {
      'Permit ID': p.id,
      Title: p.title,
      Contractor: ctr?.company || '',
      Type: p.type === 'incoming' ? 'Incoming' : 'Outgoing',
      Term: p.term,
      'Requested date': p.requestedDate || '',
      'Valid from': p.validFrom || '',
      'Valid to': p.validTo || '',
      Stage: p.status === 'draft' ? 'Draft' : p.status === 'approved' ? 'Approved' : p.status === 'rejected' ? 'Rejected' : `Stage ${p.stage}`,
      Status: st,
      Vehicle: p.vehicle?.plate || '',
      Driver: p.driver?.name || '',
    }
  })

  const maxStage = Math.max(1, ...Object.values(stageCounts))

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-[17px] font-bold text-navy-900">Permit overview</h2>
          <p className="text-[12.5px] text-slate-500">All contractors, every application, one dashboard.</p>
        </div>
        <Button variant="secondary" icon={Download} onClick={() => {
          downloadCSV(`aplify-permits-${new Date().toISOString().slice(0, 10)}.csv`, exportRows)
        }}>
          Export CSV
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard label="Total applications" value={stats.total} icon={Files} tone="navy" sub="across all contractors" />
        <StatCard label="Unscheduled" value={stats.draft} icon={Inbox} tone="slate" sub="drafts awaiting submission" />
        <StatCard label="In review" value={stats.review} icon={Timer} tone="amber" sub="stages 2–6" />
        <StatCard label="Approved" value={stats.approved} icon={CheckCircle2} tone="green" sub="fully released" />
        <StatCard label="Returned" value={stats.returned} icon={Undo2} tone="red" sub="back with contractors" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        {/* pipeline */}
        <Card>
          <header className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-[13px] font-semibold text-navy-900">Where applications sit — the 6-stage pipeline</h3>
            <Layers size={15} className="text-slate-300" />
          </header>
          <div className="space-y-2.5">
            {STAGES.map((s) => {
              const n = stageCounts[s.stage] || 0
              return (
                <div key={s.stage} className="flex items-center gap-3">
                  <span className="w-32 shrink-0 text-[12px] font-semibold text-slate-600">{s.name}</span>
                  <div className="h-5 flex-1 overflow-hidden rounded-md bg-slate-100">
                    <div
                      className="flex h-full items-center rounded-md bg-gradient-to-r from-navy-700 to-brand-500 transition-all duration-500"
                      style={{ width: `${Math.max(n ? 8 : 0, (n / maxStage) * 100)}%` }}
                    >
                      {n > 0 && <span className="ml-2 text-[11px] font-bold text-white">{n}</span>}
                    </div>
                  </div>
                  <span className="w-6 shrink-0 text-right text-[12px] font-bold text-slate-500">{n}</span>
                </div>
              )
            })}
          </div>
        </Card>

        {/* quick insight */}
        <Card className="bg-navy-900 text-white">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-navy-300">Demo snapshot</p>
          <div className="mt-3 space-y-2 text-[13px]">
            <p className="flex justify-between"><span className="text-navy-300">Approval SLA (stage hand-off)</span><span className="font-bold text-emerald-300">≤ 1 working day</span></p>
            <p className="flex justify-between"><span className="text-navy-300">Avg. chain duration</span><span className="font-bold">3.1 days</span></p>
            <p className="flex justify-between"><span className="text-navy-300">Return rate</span><span className="font-bold text-amber-300">22%</span></p>
            <p className="flex justify-between"><span className="text-navy-300">Long-term permits</span><span className="font-bold">{permits.filter((p) => p.term === 'long').length}</span></p>
          </div>
          <div className="mt-4 rounded-lg bg-white/[0.06] p-3 ring-1 ring-white/10">
            <p className="text-[12px] leading-relaxed text-navy-200">
              Every forward, return and resubmission is time-stamped and visible on the application's audit trail — no data is lost in hand-offs.
            </p>
          </div>
        </Card>
      </div>

      {/* table */}
      <Card pad={false}>
        <div className="flex flex-wrap items-center gap-2.5 border-b border-slate-100 px-4 py-3.5">
          <select value={ctrFilter} onChange={(e) => setCtrFilter(e.target.value)} className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-[12.5px] font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500">
            <option value="all">All contractors</option>
            {contractors.map((c) => (
              <option key={c.id} value={c.id}>{c.company}</option>
            ))}
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-[12.5px] font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500">
            <option value="all">All statuses</option>
            {Object.entries(STATUS_META).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="h-9 rounded-lg border border-slate-300 bg-white px-2 text-[12.5px] text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500" />
          <span className="text-[12px] text-slate-400">→</span>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="h-9 rounded-lg border border-slate-300 bg-white px-2 text-[12.5px] text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500" />
          <span className="ml-auto text-[12.5px] text-slate-400">{filtered.length} rows visible</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[13px]">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                <th className="px-5 py-3">Permit</th>
                <th className="px-3 py-3">Contractor</th>
                <th className="px-3 py-3">Type</th>
                <th className="px-3 py-3">Requested</th>
                <th className="px-3 py-3">Stage</th>
                <th className="px-5 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const ctr = contractorOf(contractors, p)
                const st = statusAtStage(p)
                const meta = STATUS_META[st]
                return (
                  <tr key={p.id} className="border-b border-slate-50 transition-colors last:border-0 hover:bg-slate-50/70">
                    <td className="max-w-[280px] px-5 py-3">
                      <p className="truncate font-semibold text-navy-900">{p.title || <span className="text-slate-400">Untitled draft</span>}</p>
                      <p className="font-mono text-[11px] text-slate-400">{p.id}</p>
                    </td>
                    <td className="px-3 py-3 font-medium text-slate-600">{ctr?.company}</td>
                    <td className="px-3 py-3">
                      <Badge tone={p.type === 'incoming' ? 'blue' : 'teal'}>{p.type === 'incoming' ? 'In' : 'Out'}</Badge>
                    </td>
                    <td className="px-3 py-3 text-[12px] text-slate-500">{p.requestedDate ? fmtDate(p.requestedDate) : '—'}</td>
                    <td className="px-3 py-3 text-[12.5px] font-semibold text-slate-700">
                      {st === 'draft' ? 'Draft' : st === 'approved' ? 'Released' : st === 'rejected' ? 'Rejected' : `Stage ${p.stage}`}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Badge tone={meta.tone} dot>{meta.label}</Badge>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
