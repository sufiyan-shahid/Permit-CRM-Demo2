import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Save,
  Send,
  Upload,
  Plus,
  Trash2,
  Truck,
  Package,
  Users,
  FileText,
  Check,
  GitCompareArrows,
  AlertTriangle,
  Link2,
  RotateCcw,
  ClipboardList,
} from 'lucide-react'
import { useStore } from '../../store'
import { contractorById } from '../../data'
import { reconciliation } from '../../lib/reconcile'
import { fmtNum, uid } from '../../lib/format'
import { cx, Badge, Button, Card, Field, Input, Select, Textarea } from '../../components/ui'
import {
  ReconciliationPanel,
  VehicleDriverSection,
  MaterialsSection,
  PassengersSection,
  DocumentsSection,
} from '../../components/PermitDetails'

const iso = (d) => d.toISOString().slice(0, 10)
const addDays = (base, n) => {
  const d = new Date(base)
  d.setDate(d.getDate() + n)
  return d
}
const todayIso = () => iso(new Date())

const MOCK_FILES = [
  { name: 'Material_List.xlsx', kind: 'xlsx', size: '128 KB' },
  { name: 'Vehicle_Registration.pdf', kind: 'pdf', size: '84 KB' },
  { name: 'Driver_Licence.pdf', kind: 'pdf', size: '92 KB' },
  { name: 'Delivery_Schedule.pdf', kind: 'pdf', size: '110 KB' },
  { name: 'Passenger_Manifest.xlsx', kind: 'xlsx', size: '48 KB' },
]

export default function Wizard({ permitId }) {
  const store = useStore()

  const [working, setWorking] = useState(() => {
    if (permitId) {
      const p = store.permits.find((x) => x.id === permitId)
      if (p) return JSON.parse(JSON.stringify(p))
    }
    if (store.draft) return JSON.parse(JSON.stringify(store.draft))
    const d = store.newDraft()
    return JSON.parse(JSON.stringify(d))
  })

  const isReturned = working.status === 'returned'
  const isResubmit = !!permitId && isReturned
  const isOutgoing = working.type === 'outgoing'
  const contractors = store.contractors
  const ctr = contractorById(working.contractorId) || contractors[0]
  const myApprovedIncoming = useMemo(
    () =>
      store.permits.filter(
        (p) => p.contractorId === working.contractorId && p.type === 'incoming' && p.status === 'approved',
      ),
    [store.permits, working.contractorId],
  )

  const steps = useMemo(() => {
    const s = [
      { key: 'permit', title: 'Permit', icon: ClipboardList, desc: 'Type, term & schedule' },
    ]
    if (isOutgoing) s.push({ key: 'reconcile', icon: GitCompareArrows, title: 'Reconciliation', desc: 'Link parent & returns' })
    s.push({ key: 'vehicle', icon: Truck, title: 'Vehicle & Driver', desc: 'Mandatory details' })
    s.push({ key: 'materials', icon: Package, title: 'Materials & Equipment', desc: isOutgoing ? 'Additional items' : 'Items moving in' })
    s.push({ key: 'passengers', icon: Users, title: 'Passengers', desc: 'Optional manifest' })
    s.push({ key: 'documents', icon: FileText, title: 'Documents', desc: 'Upload & versions' })
    s.push({ key: 'review', icon: Check, title: 'Review & Submit', desc: 'Check before sending' })
    return s
  }, [isOutgoing])

  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})

  const set = (patch) => setWorking((w) => ({ ...w, ...patch }))
  const setVehicle = (patch) => setWorking((w) => ({ ...w, vehicle: { ...w.vehicle, ...patch } }))
  const setDriver = (patch) => setWorking((w) => ({ ...w, driver: { ...w.driver, ...patch } }))

  const flaggedSteps = new Set()
  for (const f of working.returnedFields || []) {
    if (f === 'materials') flaggedSteps.add(isOutgoing ? 'reconcile' : 'materials')
    if (f === 'vehicle' || f === 'driver') flaggedSteps.add('vehicle')
    if (f === 'documents') flaggedSteps.add('documents')
    if (f === 'other') steps.forEach((s) => s.key !== 'review' && flaggedSteps.add(s.key))
  }
  const lastReturn = (working.history || [])
    .filter((h) => h.event === 'returned')
    .sort((a, b) => new Date(a.at) - new Date(b.at))
    .pop()

  // ---- validators ----------------------------------------------------------
  const validate = {
    permit: (w) => {
      const e = []
      if (!w.title?.trim()) e.push('A descriptive title is required.')
      if (!w.requestedDate) e.push('Requested date is required.')
      if (!w.purpose?.trim() || w.purpose.trim().length < 10) e.push('Purpose / description is required (min 10 characters).')
      if (w.term === 'long') {
        if (!w.durationDays || w.durationDays < 1 || w.durationDays > 30) e.push('Long-term permits last between 1 and 30 days.')
        if (w.requestedDate && w.requestedDate < iso(addDays(new Date(), 5))) {
          e.push('Long-term permits must be submitted at least 5 days before the requested date.')
        }
      }
      return e
    },
    reconcile: (w, balances) => {
      const e = []
      if (!w.parentPermitId) e.push('Link an approved parent Incoming Permit to reconcile returns against.')
      const lines = w.materials.filter((m) => m.parentMaterialId)
      if (!lines.length) e.push('Enter at least one return quantity.')
      for (const m of lines) {
        const bal = balances[m.parentMaterialId]?.balance
        if (m.quantity <= 0) e.push(`"${m.name}" needs a quantity greater than zero.`)
        if (bal != null && m.quantity > bal) e.push(`"${m.name}" exceeds the remaining balance of ${fmtNum(bal)} ${m.unit}.`)
      }
      return e
    },
    vehicle: (w) => {
      const e = []
      const v = w.vehicle, d = w.driver
      if (!v.plate?.trim()) e.push('Vehicle plate number is required.')
      if (!v.make?.trim()) e.push('Vehicle make is required.')
      if (!v.model?.trim()) e.push('Vehicle model is required.')
      if (!v.type?.trim()) e.push('Vehicle type is required.')
      if (!d.name?.trim()) e.push('Driver name is required.')
      if (!d.nationalId?.trim()) e.push('Driver national ID is required.')
      if (!d.licenseNo?.trim()) e.push('Driver licence number is required.')
      if (!d.phone?.trim()) e.push('Driver phone is required.')
      return e
    },
    materials: (w) => {
      const e = []
      if (!isOutgoing && !w.materials.length) e.push('Add at least one material or equipment line.')
      for (const m of w.materials) {
        if (!m.name?.trim()) e.push('Every line needs an item name.')
        if (!m.quantity || m.quantity <= 0) e.push(`Quantity is required for "${m.name || 'untitled line'}".`)
        if (!m.unit?.trim()) e.push(`Unit is required for "${m.name || 'untitled line'}".`)
      }
      return e
    },
    passengers: (w) => {
      const e = []
      for (const p of w.passengers) {
        if ((p.name?.trim() && !p.idNo?.trim()) || (!p.name?.trim() && p.idNo?.trim())) {
          e.push('Every passenger needs both a name and an ID number.')
        }
      }
      return e
    },
    documents: (w) => {
      const e = []
      if (!w.documents.length) e.push('At least one document is required (use the mock file picker).')
      return e
    },
  }

  const validateStep = (key) => {
    let list = []
    if (key === 'reconcile') {
      const parent = store.permits.find((p) => p.id === working.parentPermitId)
      const balances = reconciliation(parent, store.permits, working.id)
      list = validate.reconcile(working, balances)
    } else {
      list = validate[key](working)
    }
    setErrors((e) => ({ ...e, [key]: list }))
    return list
  }

  const goNext = () => {
    const key = steps[step].key
    if (key !== 'review' && validateStep(key).length) {
      setTouched((t) => ({ ...t, [key]: true }))
      return
    }
    if (step < steps.length - 1) setStep(step + 1)
  }
  const goBack = () => step > 0 && setStep(step - 1)

  const submit = () => {
    const allKeys = ['permit', ...(isOutgoing ? ['reconcile'] : []), 'vehicle', 'materials', 'passengers', 'documents']
    const bad = []
    for (const k of allKeys) if (validateStep(k).length) bad.push(k)
    if (bad.length) {
      const firstBad = steps.findIndex((s) => bad.includes(s.key))
      setStep(Math.max(0, firstBad))
      setTouched((t) => ({ ...t, ...Object.fromEntries(bad.map((k) => [k, true])) }))
      store.toast('Some required fields are missing or invalid.', 'error', 'Blocked submission — fix the highlighted steps.')
      return
    }
    if (isResubmit) {
      store.resubmitPermit(working.id, working, 'Corrected per reviewer comments and resubmitted with updated details.')
      store.toast(`Application ${working.id} resubmitted`, 'success', 'Now awaiting FMCO completeness review (Stage 2).')
    } else {
      store.submitNew(working)
      store.toast(`Application ${working.id} submitted`, 'success', 'Now awaiting FMCO completeness review (Stage 2).')
    }
    store.navigate('/contractor')
  }

  const saveAsDraft = () => {
    store.saveDraft(working)
    store.toast('Draft saved', 'info', 'You can resume later from "My Permits" → Continue draft.')
    store.navigate('/contractor')
  }

  const addDocument = () => {
    const next = MOCK_FILES.find((f) => !working.documents.some((d) => d.name === f.name))
    const name = next?.name || `Additional_Document_${working.documents.length + 1}.pdf`
    const kind = next?.kind || 'pdf'
    const size = next?.size || `${40 + working.documents.length * 18} KB`
    const existing = working.documents.filter((d) => d.name === name)
    setWorking((w) => ({
      ...w,
      documents: [
        ...w.documents,
        { id: uid('d'), name, kind, size, version: existing.length ? Math.max(...existing.map((d) => d.version)) + 1 : 1, uploadedAt: new Date().toISOString(), actor: ctr.contact },
      ],
    }))
  }
  const removeDocument = (id) => setWorking((w) => ({ ...w, documents: w.documents.filter((d) => d.id !== id) }))

  const goResubmit = () => {
    setStep(0)
    store.navigate(`/contractor/permit/${working.id}`)
  }

  const parent = store.permits.find((p) => p.id === working.parentPermitId)
  const balances = parent ? reconciliation(parent, store.permits, working.id) : {}

  const err = (key) => (touched[key] ? errors[key] || [] : [])

  const setReturnQty = (pmId, val) => {
    const qty = val === '' ? 0 : Number(val)
    setWorking((w) => {
      const existing = w.materials.filter((m) => m.parentMaterialId)
      const others = w.materials.filter((m) => !m.parentMaterialId)
      const lines = existing.filter((m) => m.parentMaterialId !== pmId)
      const pm = parent.materials.find((x) => x.id === pmId)
      if (qty > 0 && pm) {
        lines.push({ id: pm.id, name: pm.name, quantity: qty, unit: pm.unit, weight: pm.weight, parentMaterialId: pmId })
      }
      return { ...w, materials: [...lines, ...others] }
    })
  }

  const current = steps[step]

  // ---- render --------------------------------------------------------------
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button onClick={() => store.navigate('/contractor')} className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 shadow-card transition-colors hover:bg-slate-50">
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 className="font-display text-[19px] font-bold text-navy-900">
              {isResubmit ? `Resubmit ${working.id}` : isReturned ? `Correct & resubmit ${working.id}` : 'New permit application'}
            </h1>
            <p className="text-[12.5px] text-slate-500">
              {ctr.company} · {working.id || 'new draft'}
              {working.status === 'draft' && !isReturned && <span className="ml-2 text-slate-400">(draft)</span>}
            </p>
          </div>
        </div>
        {isResubmit ? (
          <Badge tone="amber" dot>
            Returned — editing flagged fields
          </Badge>
        ) : (
          <Badge tone="navy" dot>
            Stage 1 · Contractor
          </Badge>
        )}
      </div>

      {isReturned && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50/80 p-4 animate-fadeUp">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-600">
              <RotateCcw size={15} />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-bold text-red-800">
                Returned by {lastReturn?.actor || 'reviewer'} — {working.returnedFields.length ? `flagged: ${working.returnedFields.map((f) => f.charAt(0).toUpperCase() + f.slice(1)).join(', ')}` : 'correction required'}
              </p>
              {lastReturn?.note && (
                <p className="mt-1 rounded-lg border border-red-100 bg-white/70 px-3 py-2 text-[13px] leading-relaxed text-red-800">
                  “{lastReturn.note}”
                </p>
              )}
              <p className="mt-1.5 text-[12px] text-red-500">
                Edit the flagged sections below, then resubmit — the full comment history and document versions are preserved.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-5 lg:flex-row">
        {/* step rail */}
        <aside className="w-full shrink-0 lg:w-56">
          <div className="flex gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
            {steps.map((s, i) => (
              <button
                key={s.key}
                onClick={() => i < step || err(s.key).length === 0 ? setStep(i) : null}
                className={cx(
                  'flex min-w-[150px] items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-all lg:min-w-0',
                  i === step
                    ? 'border-navy-800 bg-navy-900 text-white shadow-card'
                    : i < step
                      ? 'border-transparent text-slate-500 hover:bg-white'
                      : 'border-transparent text-slate-400',
                )}
              >
                <span
                  className={cx(
                    'flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[11px] font-bold',
                    i === step ? 'bg-white/15 text-white' : i < step ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400',
                  )}
                >
                  {i < step ? <Check size={13} strokeWidth={3} /> : i + 1}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[12.5px] font-semibold leading-tight">
                    {s.title}
                    {flaggedSteps.has(s.key) && <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-amber-400 align-middle" />}
                  </span>
                  <span className={cx('block truncate text-[10.5px]', i === step ? 'text-navy-300' : 'text-slate-400')}>{s.desc}</span>
                </span>
              </button>
            ))}
          </div>
        </aside>

        {/* content */}
        <div className="min-w-0 flex-1">
          <Card className="min-h-[420px] animate-fadeUp" key={step}>
            {err(current.key).length > 0 && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5">
                <p className="flex items-center gap-1.5 text-[12.5px] font-bold text-red-700">
                  <AlertTriangle size={14} /> Fix the following before continuing
                </p>
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[12.5px] text-red-600">
                  {err(current.key).map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* STEP: permit */}
            {current.key === 'permit' && (
              <div className="space-y-5">
                <div>
                  <p className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-slate-400">Permit type</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {[
                      { v: 'incoming', t: 'Incoming', d: 'Materials, equipment & people entering the facility' },
                      { v: 'outgoing', t: 'Outgoing', d: 'Returns and removals leaving the facility' },
                    ].map((o) => (
                      <TypeCard key={o.v} active={working.type === o.v} title={o.t} desc={o.d}
                        onClick={() => set({ type: o.v, parentPermitId: o.v === 'incoming' ? '' : working.parentPermitId })} />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-slate-400">Term</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {[
                      { v: 'short', t: 'Short-term', d: 'Up to 1 day, any notice period' },
                      { v: 'long', t: 'Long-term', d: 'Up to 30 days · submit ≥ 5 days ahead' },
                    ].map((o) => (
                      <TypeCard key={o.v} active={working.term === o.v} title={o.t} desc={o.d}
                        onClick={() => set({ term: o.v })} />
                    ))}
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Requested start date" required>
                    <Input
                      type="date"
                      invalid={touched.permit && !working.requestedDate}
                      value={working.requestedDate}
                      min={working.term === 'long' ? iso(addDays(new Date(), 5)) : todayIso()}
                      onChange={(e) => {
                        const start = e.target.value
                        const end = working.term === 'long' ? iso(addDays(new Date(start), (working.durationDays || 30) - 1)) : start
                        set({ requestedDate: start, validFrom: start, validTo: end })
                      }}
                    />
                  </Field>
                  <Field label="Duration (days)" required hint={working.term === 'long' ? 'Long-term max 30 days' : 'Short-term is a single day'}>
                    <Input
                      type="number" min={1} max={30}
                      value={working.term === 'short' ? 1 : working.durationDays}
                      disabled={working.term === 'short'}
                      onChange={(e) => {
                        const n = Number(e.target.value)
                        const end = working.requestedDate ? iso(addDays(new Date(working.requestedDate), (n || 1) - 1)) : ''
                        set({ durationDays: n, validTo: end })
                      }}
                    />
                  </Field>
                </div>
                <Field label="Application title" required error={touched.permit && !working.title ? 'Title is required' : undefined}>
                  <Input
                    placeholder="e.g. Material delivery — rebar & scaffolding"
                    value={working.title}
                    invalid={touched.permit && !working.title}
                    onChange={(e) => set({ title: e.target.value })}
                  />
                </Field>
                <Field label="Purpose / description" required error={touched.permit && (!working.purpose || working.purpose.trim().length < 10) ? 'Description is required (min 10 characters)' : undefined}>
                  <Textarea
                    placeholder="What is moving, why, and via which gate?"
                    value={working.purpose}
                    invalid={touched.permit && (!working.purpose || working.purpose.trim().length < 10)}
                    onChange={(e) => set({ purpose: e.target.value })}
                  />
                </Field>
              </div>
            )}

            {/* STEP: reconciliation */}
            {current.key === 'reconcile' && (
              <div className="space-y-4">
                <Field label="Link parent Incoming Permit" required hint="Only approved incoming permits can be reconciled against">
                  <Select
                    value={working.parentPermitId}
                    invalid={touched.reconcile && !working.parentPermitId}
                    onChange={(e) => {
                      const next = e.target.value
                      set((w) => ({
                        parentPermitId: next,
                        materials: next !== w.parentPermitId ? w.materials.filter((m) => !m.parentMaterialId) : w.materials,
                      }))
                    }}
                  >
                    <option value="">Select an approved parent permit…</option>
                    {myApprovedIncoming.map((p) => (
                      <option key={p.id} value={p.id}>{p.id} — {p.title}</option>
                    ))}
                  </Select>
                </Field>
                {!myApprovedIncoming.length && (
                  <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[12.5px] text-amber-800">
                    No approved incoming permits for this contractor yet. Switch to contractor NovaBuild to demo the full outgoing flow.
                  </p>
                )}
                {parent ? (
                  <div className="overflow-hidden rounded-xl border border-slate-200">
                    <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/70 px-4 py-3">
                      <Link2 size={14} className="text-brand-600" />
                      <p className="text-[13px] font-semibold text-slate-800">{parent.id} — {parent.title}</p>
                      <Badge tone="green" className="ml-auto">{parent.materials.reduce((s, m) => s + m.quantity, 0).toLocaleString()} units received</Badge>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {parent.materials.map((pm) => {
                        const b = balances[pm.id]
                        const currentQty = working.materials.find((m) => m.parentMaterialId === pm.id)?.quantity || 0
                        const over = currentQty > (b?.balance || 0)
                        return (
                          <div key={pm.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                            <div className="min-w-[180px] flex-1">
                              <p className="text-[13px] font-semibold text-slate-800">{pm.name}</p>
                              <p className="text-[11.5px] text-slate-400">
                                Received <span className="font-semibold text-slate-600">{fmtNum(b?.received || pm.quantity)} {pm.unit}</span>
                                {' · '}already returned <span className="font-semibold text-slate-600">{fmtNum(b?.returned || 0)} {pm.unit}</span>
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Remaining</p>
                              <p className={cx('font-mono text-[14px] font-bold', b?.balance <= 0 ? 'text-slate-400' : 'text-emerald-600')}>
                                {fmtNum(b?.balance || 0)} {pm.unit}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Input
                                type="number" min={0} max={b?.balance || 0}
                                value={currentQty || ''}
                                placeholder="0"
                                className={cx('w-32 text-center', over && 'border-red-400 text-red-600')}
                                onChange={(e) => setReturnQty(pm.id, e.target.value)}
                              />
                              <span className="text-[12px] text-slate-400">return now</span>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                    <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-2.5 text-[11.5px] text-slate-500">
                      Balances update live and can never go negative — the system blocks over-returns.
                    </div>
                  </div>
                ) : (
                  <p className="flex items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-[13px] text-slate-500">
                    <GitCompareArrows size={16} className="text-slate-400" />
                    Select a parent permit to enable the reconciliation view.
                  </p>
                )}
              </div>
            )}

            {/* STEP: vehicle & driver */}
            {current.key === 'vehicle' && (
              <div className="space-y-6">
                <div>
                  <p className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-slate-400">Vehicle</p>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Field label="Plate number" required error={touched.vehicle && !working.vehicle.plate ? 'Required' : undefined}>
                      <Input placeholder="DUK 4471" value={working.vehicle.plate} invalid={touched.vehicle && !working.vehicle.plate}
                        onChange={(e) => setVehicle({ plate: e.target.value })} className="font-mono" />
                    </Field>
                    <Field label="Make" required error={touched.vehicle && !working.vehicle.make ? 'Required' : undefined}>
                      <Input placeholder="Mercedes-Benz" value={working.vehicle.make} invalid={touched.vehicle && !working.vehicle.make}
                        onChange={(e) => setVehicle({ make: e.target.value })} />
                    </Field>
                    <Field label="Model" required error={touched.vehicle && !working.vehicle.model ? 'Required' : undefined}>
                      <Input placeholder="Actros 3345" value={working.vehicle.model} invalid={touched.vehicle && !working.vehicle.model}
                        onChange={(e) => setVehicle({ model: e.target.value })} />
                    </Field>
                    <Field label="Type" required error={touched.vehicle && !working.vehicle.type ? 'Required' : undefined}>
                      <Select value={working.vehicle.type} invalid={touched.vehicle && !working.vehicle.type}
                        onChange={(e) => setVehicle({ type: e.target.value })}>
                        <option value="">Select…</option>
                        {['Flatbed truck', 'Box truck', 'Curtainside truck', 'Crane', 'Pickup', 'Trailer', 'Van'].map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </Select>
                    </Field>
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-slate-400">Driver (mandatory)</p>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Field label="Full name" required error={touched.vehicle && !working.driver.name ? 'Required' : undefined}>
                      <Input placeholder="Rafiq Ahmed" value={working.driver.name} invalid={touched.vehicle && !working.driver.name}
                        onChange={(e) => setDriver({ name: e.target.value })} />
                    </Field>
                    <Field label="National ID" required error={touched.vehicle && !working.driver.nationalId ? 'Required' : undefined}>
                      <Input placeholder="784-1993-0044471" value={working.driver.nationalId} invalid={touched.vehicle && !working.driver.nationalId}
                        onChange={(e) => setDriver({ nationalId: e.target.value })} className="font-mono" />
                    </Field>
                    <Field label="Licence no." required error={touched.vehicle && !working.driver.licenseNo ? 'Required' : undefined}>
                      <Input placeholder="DXB-881230" value={working.driver.licenseNo} invalid={touched.vehicle && !working.driver.licenseNo}
                        onChange={(e) => setDriver({ licenseNo: e.target.value })} className="font-mono" />
                    </Field>
                    <Field label="Phone" required error={touched.vehicle && !working.driver.phone ? 'Required' : undefined}>
                      <Input placeholder="+971 52 118 7762" value={working.driver.phone} invalid={touched.vehicle && !working.driver.phone}
                        onChange={(e) => setDriver({ phone: e.target.value })} className="font-mono" />
                    </Field>
                  </div>
                </div>
              </div>
            )}

            {/* STEP: materials */}
            {current.key === 'materials' && (
              <div className="space-y-3">
                {isOutgoing && (
                  <p className="rounded-lg border border-brand-200 bg-brand-50 px-3.5 py-2.5 text-[12.5px] text-brand-800">
                    Return quantities are managed in the Reconciliation step. Add extra equipment or items below that are not tracked against the parent permit.
                  </p>
                )}
                {working.materials.filter((m) => !m.parentMaterialId).map((m, i) => (
                  <MaterialRow
                    key={m.id}
                    m={m}
                    invalid={touched.materials}
                    onRemove={() => setWorking((w) => ({ ...w, materials: w.materials.filter((x) => x.id !== m.id) }))}
                    onPatch={(p) =>
                      setWorking((w) => ({
                        ...w,
                        materials: w.materials.map((x) => (x.id === m.id ? { ...x, ...p } : x)),
                      }))
                    }
                  />
                ))}
                {!isOutgoing && !working.materials.length && (
                  <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center text-[13px] text-slate-500">
                    No material lines yet — add the first one below.
                  </p>
                )}
                <Button
                  variant="secondary" size="sm" icon={Plus}
                  onClick={() =>
                    setWorking((w) => ({
                      ...w,
                      materials: [...w.materials, { id: uid('m'), name: '', quantity: null, unit: '', weight: null, ...(isOutgoing ? { parentMaterialId: '' } : {}) }],
                    }))
                  }
                >
                  Add line
                </Button>
              </div>
            )}

            {/* STEP: passengers */}
            {current.key === 'passengers' && (
              <div className="space-y-3">
                <p className="text-[12.5px] text-slate-500">Optional. Add anyone riding with the vehicle.</p>
                {working.passengers.map((p, i) => (
                  <div key={p.id} className="flex flex-wrap items-end gap-3 rounded-lg border border-slate-200 p-3">
                    <Field label="Name" className="min-w-[180px] flex-1">
                      <Input placeholder="Rania Khalil" value={p.name} onChange={(e) => patchPassenger(p.id, { name: e.target.value })} />
                    </Field>
                    <Field label="ID type" className="w-36">
                      <Select value={p.idType} onChange={(e) => patchPassenger(p.id, { idType: e.target.value })}>
                        <option>National ID</option>
                        <option>Passport</option>
                      </Select>
                    </Field>
                    <Field label="ID no." className="min-w-[140px] flex-1">
                      <Input placeholder="784-1989-0033812" value={p.idNo} className="font-mono" onChange={(e) => patchPassenger(p.id, { idNo: e.target.value })} />
                    </Field>
                    <button onClick={() => setWorking((w) => ({ ...w, passengers: w.passengers.filter((x) => x.id !== p.id) }))}
                      className="mb-1 rounded-md p-2 text-slate-400 hover:bg-red-50 hover:text-red-600">
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
                <Button variant="secondary" size="sm" icon={Plus}
                  onClick={() => setWorking((w) => ({ ...w, passengers: [...w.passengers, { id: uid('p'), name: '', idType: 'National ID', idNo: '' }] }))}>
                  Add passenger
                </Button>
              </div>
            )}

            {/* STEP: documents */}
            {current.key === 'documents' && (
              <div className="space-y-4">
                <button
                  onClick={addDocument}
                  className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/50 px-4 py-8 text-slate-500 transition-all hover:border-brand-400 hover:bg-brand-50/40 hover:text-brand-600"
                >
                  <Upload size={22} />
                  <span className="text-[13.5px] font-semibold">Click to add a file (demo mock)</span>
                  <span className="text-[11.5px] text-slate-400">.xlsx / .pdf / .png — versioned automatically</span>
                </button>
                {err('documents').length > 0 && touched.documents && (
                  <p className="text-[12px] font-medium text-red-600">At least one document is required.</p>
                )}
                {working.documents.map((d) => (
                  <div key={d.id} className="flex items-center gap-3 rounded-lg border border-slate-200 p-3">
                    <span className={cx(
                      'flex h-9 w-9 items-center justify-center rounded-md font-mono text-[10px] font-bold uppercase',
                      d.kind === 'pdf' ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600',
                    )}>{d.kind}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-slate-800">{d.name}</p>
                      <p className="text-[11.5px] text-slate-400">v{d.version} · {d.size}</p>
                    </div>
                    <Badge tone="slate">v{d.version}</Badge>
                    <button onClick={() => removeDocument(d.id)} className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600">
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* STEP: review */}
            {current.key === 'review' && (
              <div className="space-y-4">
                <div className="rounded-lg bg-navy-900 p-4 text-white">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-navy-300">Submission summary</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-1 text-[13.5px]">
                    <span className="font-display font-bold">{working.title}</span>
                    <Badge tone="teal">{working.type === 'incoming' ? 'Incoming' : 'Outgoing'} · {working.term === 'long' ? 'long-term' : 'short-term'}</Badge>
                    <span className="text-navy-300">{working.term === 'long' ? `${working.durationDays} days` : '1 day'}{working.requestedDate ? ` · from ${working.requestedDate}` : ''}</span>
                    {working.parentPermitId && <span className="text-navy-300">· parent {working.parentPermitId}</span>}
                  </div>
                </div>
                {isOutgoing && <ReconciliationPanel permit={working} />}
                <VehicleDriverSection permit={working} />
                <MaterialsSection permit={working} />
                <PassengersSection permit={working} />
                <DocumentsSection documents={working.documents} />
              </div>
            )}
          </Card>

          {/* footer nav */}
          <div className="mt-4 flex items-center justify-between">
            <Button variant="ghost" onClick={goBack} disabled={step === 0} icon={ArrowLeft}>Back</Button>
            <div className="flex items-center gap-2">
              <Button variant="secondary" icon={Save} onClick={saveAsDraft}>Save as draft</Button>
              {step < steps.length - 1 ? (
                <Button variant="primary" iconRight={ArrowRight} onClick={goNext}>Continue</Button>
              ) : (
                <Button variant="success" icon={Send} onClick={submit}>
                  {isResubmit ? 'Submit correction' : 'Submit application'}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  function patchPassenger(id, patch) {
    setWorking((w) => ({ ...w, passengers: w.passengers.map((p) => (p.id === id ? { ...p, ...patch } : p)) }))
  }
}

function TypeCard({ active, title, desc, onClick }) {
  return (
    <button
      onClick={onClick}
      className={cx(
        'flex items-start gap-3 rounded-xl border p-4 text-left transition-all',
        active ? 'border-brand-400 bg-brand-50/60 ring-1 ring-brand-300' : 'border-slate-200 hover:border-slate-300',
      )}
    >
      <span className={cx(
        'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
        active ? 'border-brand-600 bg-brand-600' : 'border-slate-300 bg-white',
      )}>
        {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
      </span>
      <span>
        <span className="block text-[13.5px] font-bold text-navy-900">{title}</span>
        <span className="block text-[12px] text-slate-500">{desc}</span>
      </span>
    </button>
  )
}

function MaterialRow({ m, invalid, onRemove, onPatch }) {
  return (
    <div className="flex flex-wrap items-end gap-3 rounded-lg border border-slate-200 p-3">
      <Field label="Item name" className="min-w-[200px] flex-1" error={invalid && !m.name ? 'Required' : undefined}>
        <Input placeholder="Rebar — Grade 60, 16mm" value={m.name} invalid={invalid && !m.name} onChange={(e) => onPatch({ name: e.target.value })} />
      </Field>
      <Field label="Quantity" className="w-28" error={invalid && (!m.quantity || m.quantity <= 0) ? 'Required' : undefined}>
        <Input type="number" min={1} value={m.quantity || ''} placeholder="0" invalid={invalid && (!m.quantity || m.quantity <= 0)} onChange={(e) => onPatch({ quantity: e.target.value === '' ? null : Number(e.target.value) })} />
      </Field>
      <Field label="Unit" className="w-24" error={invalid && !m.unit ? 'Required' : undefined}>
        <Select value={m.unit} invalid={invalid && !m.unit} onChange={(e) => onPatch({ unit: e.target.value })}>
          <option value="">…</option>
          {['kg', 'pcs', 'bag', 'drum', 'm', 'L', 'set', 'ton'].map((u) => (
            <option key={u} value={u}>{u}</option>
          ))}
        </Select>
      </Field>
      <Field label="Weight / unit" className="w-32" hint="kg">
        <Input type="number" min={0} value={m.weight ?? ''} placeholder="0" onChange={(e) => onPatch({ weight: e.target.value === '' ? null : Number(e.target.value) })} />
      </Field>
      <button onClick={onRemove} className="mb-1 rounded-md p-2 text-slate-400 hover:bg-red-50 hover:text-red-600">
        <Trash2 size={15} />
      </button>
    </div>
  )
}
