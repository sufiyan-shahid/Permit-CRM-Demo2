import { ArrowLeft, RotateCcw, FilePlus2, Download, CalendarDays, GitCompareArrows, Copy } from 'lucide-react'
import { useStore } from '../../store'
import { contractorById } from '../../data'
import { STATUS_META, statusAtStage, roleByStage } from '../../lib/stages'
import { fmtDate, fmtDateTime } from '../../lib/format'
import { Badge, Button, Card, KV, KVGrid, Avatar } from '../../components/ui'
import { StageStepper } from '../../components/Stepper'
import { Timeline } from '../../components/Timeline'
import {
  ReconciliationPanel,
  VehicleDriverSection,
  MaterialsSection,
  PassengersSection,
  DocumentsSection,
} from '../../components/PermitDetails'

export default function PermitDetail({ id }) {
  const { permits, navigate, contractorId } = useStore()
  const permit = permits.find((p) => p.id === id)
  if (!permit) {
    return (
      <div className="p-10 text-center">
        <p className="text-slate-500">Permit not found.</p>
        <Button className="mt-3" onClick={() => navigate('/contractor')}>Back to permits</Button>
      </div>
    )
  }

  const ctr = contractorById(permit.contractorId)
  const st = statusAtStage(permit)
  const meta = STATUS_META[st]
  const lastEvent = permit.history[permit.history.length - 1]
  const lastReturn = [...permit.history].filter((h) => h.event === 'returned').pop()

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 lg:px-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <button onClick={() => navigate('/contractor')} className="flex items-center gap-1.5 text-[13px] font-semibold text-slate-500 hover:text-navy-900">
          <ArrowLeft size={15} /> My Permits
        </button>
        <Badge tone={meta.tone} dot>{meta.label}</Badge>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar name={permit.id} size={10} tone={permit.type === 'incoming' ? 1 : 2} />
          <div>
            <p className="font-mono text-[11.5px] font-medium text-slate-400">{permit.id}</p>
            <h1 className="font-display text-[20px] font-bold leading-tight text-navy-900">{permit.title}</h1>
            <p className="text-[12.5px] text-slate-500">
              {ctr?.company} · {permit.type === 'incoming' ? 'Incoming' : 'Outgoing'} · {permit.term === 'long' ? `long-term (${permit.durationDays} days)` : 'short-term'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" icon={Download} onClick={() => {}}>PDF</Button>
          {st === 'returned' && (
            <Button variant="danger" icon={RotateCcw} onClick={() => navigate(`/contractor/new/${permit.id}`)}>
              Edit & resubmit
            </Button>
          )}
          {st === 'draft' && (
            <Button variant="primary" icon={FilePlus2} onClick={() => navigate(`/contractor/new/${permit.id}`)}>
              Continue draft
            </Button>
          )}
          {st !== 'returned' && st !== 'draft' && (
            <Button variant="primary" icon={FilePlus2} onClick={() => navigate('/contractor/new')}>New permit</Button>
          )}
        </div>
      </div>

      {/* stepper */}
      <Card className="mt-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">Approval chain</p>
          {st !== 'draft' && (
            <p className="text-[11.5px] text-slate-400">
              {st === 'approved' ? 'Released · all six stages complete' : st === 'rejected' ? `Rejected at Stage ${permit.stage}` : st === 'returned' ? 'Back with contractor — awaiting correction' : `Currently at ${roleByStage(permit.stage)?.org || 'FMCO'} (Stage ${permit.stage})`}
            </p>
          )}
        </div>
        <StageStepper permit={permit} />
      </Card>

      {/* returned banner */}
      {st === 'returned' && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-5 animate-fadeUp">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-600">
                <RotateCcw size={17} />
              </span>
              <div className="min-w-0">
                <p className="font-display text-[14.5px] font-bold text-red-800">
                  Returned by {lastReturn?.actor || 'reviewer'} at Stage {lastReturn?.stage} — {fmtDateTime(lastReturn?.at || '')}
                </p>
                <p className="mt-1.5 rounded-lg bg-white/80 px-3.5 py-2.5 text-[13px] leading-relaxed text-red-800 ring-1 ring-red-100">
                  “{lastReturn?.note || 'Corrections required.'}”
                </p>
                {permit.returnedFields?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {permit.returnedFields.map((f) => (
                      <span key={f} className="rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-red-700">
                        {f}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <Button variant="danger" icon={RotateCcw} onClick={() => navigate(`/contractor/new/${permit.id}`)}>
              Edit & resubmit
            </Button>
          </div>
        </div>
      )}

      <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_300px]">
        {/* main column */}
        <div className="min-w-0 space-y-4">
          {permit.type === 'outgoing' && <ReconciliationPanel permit={permit} />}

          <Card>
            <header className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-[13px] font-semibold text-navy-900">Permit details</h3>
              {permit.parentPermitId && (
                <Badge tone="teal" dot><GitCompareArrows size={11} /> parent {permit.parentPermitId}</Badge>
              )}
            </header>
            <KVGrid>
              <KV label="Type" value={permit.type === 'incoming' ? 'Incoming' : 'Outgoing'} />
              <KV label="Term" value={permit.term === 'long' ? `Long-term · ${permit.durationDays} days` : 'Short-term · 1 day'} />
              <KV label="Requested date" value={permit.requestedDate ? fmtDate(permit.requestedDate) : '—'} />
              <KV label="Valid window" value={permit.validFrom && permit.validTo ? `${fmtDate(permit.validFrom)} → ${fmtDate(permit.validTo)}` : '—'} />
              <KV label="Vehicle" value={permit.vehicle?.plate || '—'} mono />
              <KV label="Driver" value={permit.driver?.name || '—'} />
            </KVGrid>
            {permit.purpose && (
              <p className="mt-4 rounded-lg bg-slate-50 px-3.5 py-2.5 text-[13px] leading-relaxed text-slate-600">{permit.purpose}</p>
            )}
          </Card>

          <VehicleDriverSection permit={permit} />
          <MaterialsSection permit={permit} />
          <PassengersSection permit={permit} />
          <DocumentsSection documents={permit.documents} />

          {/* audit trail */}
          <Card>
            <header className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-[13px] font-semibold text-navy-900">Full history & audit trail</h3>
              <span className="text-[11px] text-slate-400">{permit.history.length} events</span>
            </header>
            <Timeline events={permit.history} />
          </Card>
        </div>

        {/* sidebar */}
        <aside className="space-y-4">
          <Card>
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400">Case info</p>
            <div className="space-y-2.5">
              <MetaRow icon={<CalendarDays size={13} />} label="Submitted" value={lastEvent ? fmtDate(lastEvent.at) : '—'} />
              <MetaRow icon={<GitCompareArrows size={13} />} label="Parent permit" value={permit.parentPermitId || 'None'} />
              <MetaRow label="Reviewer stage" value={st === 'approved' ? 'Released' : st === 'draft' ? 'Not submitted' : roleByStage(permit.stage)?.org || '—'} />
            </div>
          </Card>
          <Card>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-slate-400">Quick actions</p>
            <div className="flex flex-col gap-2">
              {st === 'returned' && (
                <Button variant="danger" icon={RotateCcw} onClick={() => navigate(`/contractor/new/${permit.id}`)}>Edit & resubmit</Button>
              )}
              <Button variant="secondary" icon={Download} onClick={() => {}}>Download case summary</Button>
              <Button variant="ghost" icon={Copy} onClick={() => {}}>Copy permit ID</Button>
            </div>
          </Card>
          <Card className="bg-navy-900 text-white">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-widest text-navy-300">Next in line</p>
            {st === 'approved' ? (
              <p className="text-[13px] font-medium text-emerald-300">Permit released. Gate pass is valid for the window above.</p>
            ) : st === 'draft' ? (
              <p className="text-[13px] text-slate-300">Complete the remaining steps and submit to start the chain.</p>
            ) : st === 'returned' ? (
              <p className="text-[13px] text-slate-300">Correct the flagged fields and resubmit to FMCO.</p>
            ) : (
              <p className="text-[13px] text-slate-300">
                Awaiting {roleByStage(permit.stage)?.org || 'FMCO'} (Stage {permit.stage}).
                You'll be notified by email when it moves.
              </p>
            )}
          </Card>
        </aside>
      </div>
    </div>
  )
}

function MetaRow({ icon, label, value }) {
  return (
    <div className="flex items-center justify-between gap-2 text-[12.5px]">
      <span className="flex items-center gap-1.5 text-slate-400">
        {icon}
        {label}
      </span>
      <span className="truncate font-semibold text-slate-700">{value}</span>
    </div>
  )
}
