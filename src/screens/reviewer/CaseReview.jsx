import { useState } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  Undo2,
  XCircle,
  CheckCircle2,
  MessageSquareText,
  Send,
  Mail,
} from 'lucide-react'
import { useStore, contractorOf } from '../../store'
import { REVIEWER_ROLES, roleByStage, STAGES } from '../../lib/stages'
import { fmtDate, relTime } from '../../lib/format'
import { Badge, Button, Card, CheckRow, Field, Modal, Textarea, KV, KVGrid, Avatar } from '../../components/ui'
import { StageStepper } from '../../components/Stepper'
import { Timeline } from '../../components/Timeline'
import {
  ReconciliationPanel,
  VehicleDriverSection,
  MaterialsSection,
  PassengersSection,
  DocumentsSection,
} from '../../components/PermitDetails'

const RETURN_SECTIONS = [
  { key: 'vehicle', label: 'Vehicle details' },
  { key: 'driver', label: 'Driver details' },
  { key: 'materials', label: 'Materials / quantities' },
  { key: 'documents', label: 'Documents' },
  { key: 'other', label: 'Other' },
]

export default function CaseReview({ id }) {
  const store = useStore()
  const { permits, reviewerRole, navigate, contractors, forwardPermit, returnPermit, rejectPermit, finalDecision } = store
  const permit = permits.find((p) => p.id === id)
  const [modal, setModal] = useState(null)
  const [note, setNote] = useState('')
  const [fields, setFields] = useState([])

  if (!permit) {
    return (
      <div className="p-10 text-center">
        <p className="text-slate-500">Case not found.</p>
        <Button className="mt-3" onClick={() => navigate('/reviewer')}>Back to queue</Button>
      </div>
    )
  }

  const rl = REVIEWER_ROLES.find((r) => r.key === reviewerRole)
  const ctr = contractorOf(contractors, permit)
  const isFinal = rl.stage === 6
  const nextStage = roleByStage(rl.stage + 1)
  const lastEvent = permit.history[permit.history.length - 1]

  const toggleField = (k) =>
    setFields((f) => (f.includes(k) ? f.filter((x) => x !== k) : [...f, k]))

  const confirmApprove = () => {
    forwardPermit(permit.id, note.trim() || undefined)
    store.toast(`${permit.id} approved & forwarded`, 'success', `Case moved to ${nextStage?.org || 'Final Verification'} (Stage ${rl.stage + 1}).`)
    store.toast('Email notification sent', 'info', `To ${nextStage?.org || 'Final Verification'} · ${permit.id}`)
    navigate('/reviewer')
  }

  const confirmReturn = () => {
    returnPermit(permit.id, note.trim(), fields)
    store.toast(`${permit.id} returned to contractor`, 'warning', 'Comment and flagged sections logged on the audit trail.')
    store.toast('Email notification sent', 'info', `To ${ctr?.contact || 'contractor'} · correction requested`)
    navigate('/reviewer')
  }

  const confirmReject = () => {
    rejectPermit(permit.id, note.trim())
    store.toast(`${permit.id} rejected`, 'error', 'Application closed at this stage.')
    store.toast('Email notification sent', 'info', `To ${ctr?.contact || 'contractor'} · rejection reason`)
    navigate('/reviewer')
  }

  const confirmFinal = (approved) => {
    finalDecision(permit.id, approved, note.trim() || undefined)
    store.toast(
      approved ? `${permit.id} APPROVED` : `${permit.id} returned`,
      approved ? 'success' : 'warning',
      approved ? 'Permit released — gate pass is now valid.' : 'Returned to contractor for correction.',
    )
    if (!approved) store.toast('Email notification sent', 'info', `To ${ctr?.contact || 'contractor'}`)
    navigate('/reviewer')
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 lg:px-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <button onClick={() => navigate('/reviewer')} className="flex items-center gap-1.5 text-[13px] font-semibold text-slate-500 hover:text-navy-900">
          <ArrowLeft size={15} /> Review queue
        </button>
        <div className="flex items-center gap-2">
          <Badge tone={permit.status === 'submitted' ? 'amber' : 'blue'} dot>
            {permit.status === 'submitted' ? 'New submission' : 'In review'}
          </Badge>
          <Badge tone="navy" dot>{rl.name} · Stage {rl.stage}</Badge>
        </div>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar name={ctr?.company || '?'} size={10} tone={0} />
          <div>
            <p className="font-mono text-[11.5px] font-medium text-slate-400">{permit.id}</p>
            <h1 className="font-display text-[20px] font-bold leading-tight text-navy-900">{permit.title}</h1>
            <p className="text-[12.5px] text-slate-500">
              {ctr?.company} · {ctr?.contact} · awaiting review {lastEvent ? relTime(lastEvent.at) : ''} · {permit.type === 'incoming' ? 'Incoming' : 'Outgoing'} {permit.term === 'long' ? `(${permit.durationDays}d)` : '(1d)'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" icon={Mail} onClick={() => store.toast('Email notification sent', 'info', 'Reminder to contractor queue')}>Email contractor</Button>
          {isFinal ? (
            <>
              <Button variant="dangerSoft" icon={Undo2} onClick={() => { setModal('return'); setNote(''); setFields([]) }}>Return with comment</Button>
              <Button variant="success" icon={CheckCircle2} onClick={() => { setModal('approve'); setNote('') }}>Approve</Button>
            </>
          ) : (
            <>
              {rl.key === 'pmc' && (
                <Button variant="danger" icon={XCircle} onClick={() => { setModal('reject'); setNote('') }}>Reject</Button>
              )}
              <Button variant="secondary" icon={Undo2} onClick={() => { setModal('return'); setNote(''); setFields([]) }}>Return with comment</Button>
              <Button variant="success" icon={ArrowUpRight} onClick={() => { setModal('approve'); setNote('') }}>
                Approve & forward
              </Button>
            </>
          )}
        </div>
      </div>

      <Card className="mt-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">Approval chain</p>
          <p className="text-[11.5px] text-slate-400">
            Hand-off {rl.stage - 1}/{STAGES.length} · after this: {isFinal ? 'final decision' : nextStage?.org || 'Final Verification'}
          </p>
        </div>
        <StageStepper permit={permit} />
      </Card>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_320px]">
        {/* main column */}
        <div className="min-w-0 space-y-4">
          {permit.type === 'outgoing' && <ReconciliationPanel permit={permit} />}

          <Card>
            <header className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-[13px] font-semibold text-navy-900">Case summary</h3>
              {permit.parentPermitId && <Badge tone="teal" dot>parent {permit.parentPermitId}</Badge>}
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
        </div>

        {/* sidebar */}
        <aside className="space-y-4">
          <Card>
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400">Case timeline</p>
            <Timeline events={permit.history} compact />
          </Card>
          <Card className="bg-navy-900 text-white">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-navy-300">Your decision</p>
            <div className="mt-3 flex flex-col gap-2">
              {isFinal ? (
                <>
                  <Button variant="success" icon={CheckCircle2} onClick={() => { setModal('approve'); setNote('') }}>Approve & release</Button>
                  <Button variant="dangerSoft" icon={Undo2} onClick={() => { setModal('return'); setNote(''); setFields([]) }}>Return with comment</Button>
                </>
              ) : (
                <>
                  <Button variant="success" icon={ArrowUpRight} onClick={() => { setModal('approve'); setNote('') }}>
                    Approve & forward
                  </Button>
                  <Button variant="secondary" className="!text-white !border-white/20 !bg-white/5 hover:!bg-white/10" icon={Undo2} onClick={() => { setModal('return'); setNote(''); setFields([]) }}>
                    Return with comment
                  </Button>
                  {rl.key === 'pmc' && (
                    <Button variant="danger" icon={XCircle} onClick={() => { setModal('reject'); setNote('') }}>Reject</Button>
                  )}
                </>
              )}
            </div>
            <p className="mt-3 text-[11.5px] leading-relaxed text-navy-300">
              Every decision is time-stamped and appended to the audit trail. Returns go back to the contractor; forwards move one stage up.
            </p>
          </Card>
        </aside>
      </div>

      {/* ---- modals ---- */}
      <Modal
        open={modal === 'approve'}
        onClose={() => setModal(null)}
        title={isFinal ? `Approve ${permit.id}?` : `Approve & forward ${permit.id}`}
        subtitle={isFinal ? 'Final verification — releasing the permit.' : `Moves the case to ${nextStage?.org || 'Final Verification'} (Stage ${rl.stage + 1}).`}
        icon={CheckCircle2}
        footer={
          <>
            <Button variant="ghost" onClick={() => setModal(null)}>Cancel</Button>
            <Button variant="success" icon={Send} onClick={isFinal ? () => confirmFinal(true) : confirmApprove}>
              {isFinal ? 'Approve & release' : 'Approve & forward'}
            </Button>
          </>
        }
      >
        <Field label="Internal note (optional)" hint="Stored on the audit trail and included in the notification email.">
          <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder={isFinal ? 'e.g. Permit APPROVED. Gate pass valid from…' : 'e.g. Completeness OK, operational readiness confirmed.'} />
        </Field>
      </Modal>

      <Modal
        open={modal === 'return'}
        onClose={() => setModal(null)}
        title={`Return ${permit.id} to contractor`}
        subtitle="The application goes back to Stage 1. The contractor will see this comment and your flagged sections."
        icon={Undo2}
        footer={
          <>
            <Button variant="ghost" onClick={() => setModal(null)}>Cancel</Button>
            <Button variant="danger" icon={Send} disabled={!note.trim()} onClick={confirmReturn}>
              Return with comment
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Comment for contractor" required>
            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              invalid={!note.trim()}
              placeholder="What needs to be corrected? Be specific so the contractor can fix it in one pass."
              rows={4}
            />
            {!note.trim() && <p className="mt-1 text-[12px] text-red-500">A comment is required so the return has a reason.</p>}
          </Field>
          <div>
            <p className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-slate-400">Flag sections to fix</p>
            <div className="space-y-2">
              {RETURN_SECTIONS.map((s) => (
                <CheckRow
                  key={s.key}
                  checked={fields.includes(s.key)}
                  onChange={() => toggleField(s.key)}
                  label={s.label}
                />
              ))}
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        open={modal === 'reject'}
        onClose={() => setModal(null)}
        title={`Reject ${permit.id}`}
        subtitle="Rejection is terminal — the application is closed and will not move further."
        icon={XCircle}
        footer={
          <>
            <Button variant="ghost" onClick={() => setModal(null)}>Cancel</Button>
            <Button variant="danger" icon={Send} disabled={!note.trim()} onClick={confirmReject}>
              Reject application
            </Button>
          </>
        }
      >
        <Field label="Rejection reason" required hint="Sent to the contractor and stored on the audit trail.">
          <Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={4} placeholder="Why is this application being rejected?" />
          {!note.trim() && <p className="mt-1 text-[12px] text-red-500">A reason is required.</p>}
        </Field>
      </Modal>
    </div>
  )
}
