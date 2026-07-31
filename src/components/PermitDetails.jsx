import { Download, Truck, User, Package, Users, FileText, GitCompareArrows } from 'lucide-react'
import { useStore } from '../store'
import { fmtNum, fmtDate } from '../lib/format'
import { reconciliation } from '../lib/reconcile'
import { cx, Badge, KV, KVGrid } from './ui'

function Section({ icon: Icon, title, badge, children, alert }) {
  return (
    <section className={cx('overflow-hidden rounded-xl border bg-white shadow-card', alert ? 'border-red-200' : 'border-slate-200/80')}>
      <header className={cx('flex items-center gap-2 border-b px-4 py-3', alert ? 'border-red-100 bg-red-50/50' : 'border-slate-100')}>
        <Icon size={15} className={alert ? 'text-red-500' : 'text-navy-500'} />
        <h3 className="font-display text-[13px] font-semibold text-navy-900">{title}</h3>
        {badge && <span className="ml-auto">{badge}</span>}
      </header>
      <div className="p-4">{children}</div>
    </section>
  )
}

function MaterialTable({ materials, balance }) {
  if (!materials?.length)
    return <p className="text-[13px] text-slate-400">No material / equipment lines.</p>
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[420px] text-left text-[13px]">
        <thead>
          <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            <th className="pb-2 pr-3">Item</th>
            <th className="pb-2 pr-3 text-right">Quantity</th>
            <th className="pb-2 pr-3">Unit</th>
            <th className="pb-2 text-right">Weight</th>
            {balance && <th className="pb-2 text-right">Remaining balance</th>}
          </tr>
        </thead>
        <tbody>
          {materials.map((m) => {
            const rem = balance?.[m.parentMaterialId ?? m.id]
            return (
              <tr key={m.id} className="border-b border-slate-50 last:border-0">
                <td className="py-2 pr-3 font-medium text-slate-800">{m.name}</td>
                <td className={cx('py-2 pr-3 text-right font-semibold', rem != null && m.quantity > rem ? 'text-red-600' : 'text-slate-900')}>
                  {fmtNum(m.quantity)}
                  {rem != null && m.quantity > rem && <span className="ml-1.5 text-[10px] font-bold uppercase">over</span>}
                </td>
                <td className="py-2 pr-3 text-slate-500">{m.unit}</td>
                <td className="py-2 text-right text-slate-500">{m.weight != null ? `${fmtNum(m.weight)} kg` : '—'}</td>
                {balance && (
                  <td className="py-2 text-right">
                    {rem != null ? (
                      <Badge tone={m.quantity > rem ? 'red' : 'teal'} dot>
                        {fmtNum(rem)} {m.unit}
                      </Badge>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </td>
                )}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export function ReconciliationPanel({ permit }) {
  const permits = useStore((s) => s.permits)
  const parent = permits.find((p) => p.id === permit.parentPermitId)
  if (permit.type !== 'outgoing') return null
  const balances = reconciliation(parent, permits, permit.id)
  return (
    <Section
      icon={GitCompareArrows}
      title="Reconciliation against parent permit"
      badge={<Badge tone="navy" dot>{parent ? `Parent: ${parent.id}` : 'No parent linked'}</Badge>}
    >
      {parent ? (
        <div className="space-y-3">
          <div className="rounded-lg bg-navy-50/60 px-3.5 py-2.5 text-[12.5px] text-navy-800">
            <span className="font-semibold">Parent {parent.id}</span> — “{parent.title}” · received{' '}
            {fmtDate(parent.validFrom)} · {parent.materials.reduce((s, m) => s + m.quantity, 0).toLocaleString()} units logged
          </div>
          <MaterialTable materials={permit.materials} balance={balances} />
          {permit.materials.some((m) => balances[m.parentMaterialId] != null && m.quantity > balances[m.parentMaterialId]) && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12.5px] font-medium text-red-700">
              Return quantity exceeds remaining balance — the application will be blocked until corrected.
            </p>
          )}
        </div>
      ) : (
        <p className="text-[13px] text-slate-400">Link an approved incoming permit to enable reconciliation.</p>
      )}
    </Section>
  )
}

export function VehicleDriverSection({ permit }) {
  const { vehicle, driver } = permit
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Section icon={Truck} title="Vehicle">
        <KVGrid className="grid-cols-2">
          <KV label="Plate no." value={vehicle.plate} mono />
          <KV label="Make" value={vehicle.make} />
          <KV label="Model" value={vehicle.model} />
          <KV label="Type" value={vehicle.type} />
          <KV label="Purpose" value={vehicle.purpose} className="col-span-2" />
        </KVGrid>
      </Section>
      <Section icon={User} title="Driver">
        <KVGrid className="grid-cols-2">
          <KV label="Name" value={driver.name} />
          <KV label="Company" value={driver.company} />
          <KV label="National ID" value={driver.nationalId} mono />
          <KV label="Licence no." value={driver.licenseNo} mono />
          <KV label="Phone" value={driver.phone} mono />
        </KVGrid>
      </Section>
    </div>
  )
}

export function MaterialsSection({ permit, showBalance }) {
  return (
    <Section icon={Package} title="Materials & equipment" badge={<Badge tone="slate">{permit.materials?.length ?? 0} lines</Badge>}>
      <MaterialTable materials={permit.materials} balance={showBalance ? undefined : undefined} />
    </Section>
  )
}

export function PassengersSection({ permit }) {
  const passengers = permit.passengers || []
  return (
    <Section icon={Users} title="Passenger manifest" badge={<Badge tone={passengers.length ? 'blue' : 'slate'}>{passengers.length} passengers</Badge>}>
      {passengers.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[340px] text-left text-[13px]">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                <th className="pb-2 pr-3">Name</th>
                <th className="pb-2 pr-3">ID type</th>
                <th className="pb-2">ID no.</th>
              </tr>
            </thead>
            <tbody>
              {passengers.map((p) => (
                <tr key={p.id} className="border-b border-slate-50 last:border-0">
                  <td className="py-2 pr-3 font-medium text-slate-800">{p.name}</td>
                  <td className="py-2 pr-3 text-slate-500">{p.idType}</td>
                  <td className="py-2 font-mono text-[12px] text-slate-600">{p.idNo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-[13px] text-slate-400">No passengers. This is optional.</p>
      )}
    </Section>
  )
}

export function DocumentsSection({ documents }) {
  const docs = documents || []
  return (
    <Section
      icon={FileText}
      title="Documents"
      badge={<Badge tone="slate">{docs.length} files · audit trail</Badge>}
    >
      {docs.length ? (
        <ul className="divide-y divide-slate-100">
          {docs.map((d) => (
            <li key={d.id} className="flex items-center gap-3 py-2.5">
              <span
                className={cx(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-md font-mono text-[9px] font-bold uppercase',
                  d.kind === 'pdf' && 'bg-red-50 text-red-600',
                  d.kind === 'xlsx' && 'bg-emerald-50 text-emerald-600',
                  d.kind === 'png' || d.kind === 'jpg' ? 'bg-blue-50 text-blue-600' : !d.kind && 'bg-slate-100 text-slate-500',
                )}
              >
                {d.kind || 'file'}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium text-slate-800">{d.name}</p>
                <p className="text-[11.5px] text-slate-400">
                  v{d.version} · {d.size} · {d.actor || 'Contractor'} · {fmtDate(d.uploadedAt)}
                </p>
              </div>
              <button
                className="rounded-md p-1.5 text-slate-300 transition-colors hover:bg-slate-100 hover:text-slate-600"
                title="Download (demo)"
              >
                <Download size={15} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[13px] text-slate-400">No documents uploaded.</p>
      )}
    </Section>
  )
}
