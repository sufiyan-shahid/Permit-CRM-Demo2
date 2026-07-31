import { useState } from 'react'
import {
  ArrowRight,
  FileText,
  ClipboardCheck,
  GitCompareArrows,
  Table2,
  HardHat,
  ChevronRight,
  Phone,
  Droplets,
  Truck,
  ShieldCheck,
} from 'lucide-react'
import { useStore } from '../store'
import { CONTRACTORS } from '../data'
import { STAGES, REVIEWER_ROLES } from '../lib/stages'
import { cx, Select, Toasts } from '../components/ui'

const STAGE_ICONS = [HardHat, ClipboardCheck, GitCompareArrows, ShieldCheck, FileText, Table2]

export default function Landing() {
  const { navigate, setRole, setContractor, setReviewerRole } = useStore()
  const [ctr, setCtr] = useState('c1')
  const [rl, setRl] = useState('fmco')

  const enterContractor = () => {
    setContractor(ctr)
    setRole('contractor')
    navigate('/contractor')
  }
  const enterReviewer = () => {
    setReviewerRole(rl)
    setRole('reviewer')
    navigate('/reviewer')
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-navy-950 text-white">
      {/* background atmosphere */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-brand-500/15 blur-[120px]" />
        <div className="absolute -bottom-48 right-0 h-[460px] w-[460px] rounded-full bg-navy-500/30 blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(148,163,184,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.06) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        />
      </div>

      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col px-6 pb-10 pt-6">
        {/* top bar */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500/15 ring-1 ring-brand-400/30">
              <svg width="18" height="18" viewBox="0 0 32 32" fill="none">
                <path d="M10 11h12M10 16h8M10 21h10" stroke="#12A98F" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </span>
            <span>
              <span className="block font-display text-[16px] font-bold leading-none">Aplify</span>
              <span className="block text-[10px] font-medium uppercase tracking-[0.16em] text-navy-300">
                Permit &amp; Document Management
              </span>
            </span>
          </div>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11.5px] font-semibold text-brand-300">
            Demo · in-memory data
          </span>
        </header>

        <div className="flex flex-1 flex-col items-center justify-center py-12 lg:flex-row lg:gap-20">
          {/* pitch */}
          <div className="max-w-lg animate-fadeUp text-center lg:text-left">
            <p className="inline-flex items-center gap-2 rounded-full border border-brand-400/25 bg-brand-500/10 px-3 py-1 text-[11.5px] font-semibold uppercase tracking-widest text-brand-300">
              <Truck size={13} />
              Contractor Incoming &amp; Outgoing Permits
            </p>
            <h1 className="mt-5 font-display text-[38px] font-bold leading-[1.08] tracking-tight lg:text-[46px]">
              One approval chain,
              <span className="block text-brand-400">six organisations.</span>
            </h1>
            <p className="mt-4 text-[15px] leading-relaxed text-navy-200">
              Applications for vehicles, drivers, materials and passengers move from the contractor
              through FMCO, PMC, Fifty Investments, CPPA and final verification — with a full audit
              trail of every forward, return and resubmission.
            </p>

            {/* stage chain */}
            <div className="mt-8 hidden items-center justify-center gap-1 lg:flex">
              {STAGES.map((s, i) => (
                <div key={s.stage} className="flex items-center">
                  <div className="flex flex-col items-center gap-1.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-navy-600 bg-navy-900 text-navy-300">
                      {(() => { const I = STAGE_ICONS[i]; return <I size={15} /> })()}
                    </span>
                    <span className="text-[10px] font-medium text-navy-400">{s.name}</span>
                  </div>
                  {i < STAGES.length - 1 && <ChevronRight size={15} className="mx-1 text-navy-600" />}
                </div>
              ))}
            </div>
          </div>

          {/* role cards */}
          <div className="mt-12 grid w-full max-w-md gap-4 lg:mt-0">
            <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur transition-all hover:border-brand-400/30 animate-fadeUp" style={{ animationDelay: '80ms' }}>
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500/20 text-brand-300">
                  <HardHat size={17} />
                </span>
                <div>
                  <h2 className="font-display text-[15px] font-semibold">View as Contractor</h2>
                  <p className="text-[12px] text-navy-300">Apply, track and resubmit permits</p>
                </div>
              </div>
              <div className="mt-4">
                <Select
                  value={ctr}
                  onChange={(e) => setCtr(e.target.value)}
                  className="border-navy-700 bg-navy-900 text-white focus:border-brand-400"
                >
                  {CONTRACTORS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.company} — {c.contact}
                    </option>
                  ))}
                </Select>
              </div>
              <button
                onClick={enterContractor}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-[13.5px] font-semibold text-navy-950 transition-all hover:bg-brand-400 active:scale-[0.99]"
              >
                Enter contractor portal <ArrowRight size={15} />
              </button>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur transition-all hover:border-brand-400/30 animate-fadeUp" style={{ animationDelay: '160ms' }}>
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-500/30 text-brand-300">
                  <ClipboardCheck size={17} />
                </span>
                <div>
                  <h2 className="font-display text-[15px] font-semibold">View as Reviewer</h2>
                  <p className="text-[12px] text-navy-300">Queue, approve, return, dashboard</p>
                </div>
              </div>
              <div className="mt-4">
                <Select
                  value={rl}
                  onChange={(e) => setRl(e.target.value)}
                  className="border-navy-700 bg-navy-900 text-white focus:border-brand-400"
                >
                  {REVIEWER_ROLES.map((r) => (
                    <option key={r.key} value={r.key}>
                      {r.name} — {r.org}
                    </option>
                  ))}
                </Select>
              </div>
              <button
                onClick={enterReviewer}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-[13.5px] font-semibold text-navy-950 transition-all hover:bg-slate-200 active:scale-[0.99]"
              >
                Enter reviewer queue <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>

        {/* footer */}
        <footer className="mt-10 border-t border-white/[0.06] pt-5">
          <p className="text-center text-[11.5px] leading-relaxed text-navy-400">
            <span className="font-semibold text-navy-300">Phase 2 (not in this demo):</span> Android
            tablet &amp; gate check-in · EVA route &amp; obstruction management · utility management
            (water / STP / fuel / catering / waste) · real authentication &amp; RBAC · live Excel
            parsing · real email dispatch. <span className={cx('inline-flex items-center gap-1')}><Phone size={11} /> Demo prototype with in-memory data.</span>
          </p>
        </footer>
      </div>
      <Toasts />
    </div>
  )
}
