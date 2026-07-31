import {
  FilePlus2,
  ClipboardList,
  LayoutDashboard,
  ArrowLeftRight,
  ShieldCheck,
  Building2,
} from 'lucide-react'
import { useStore } from '../store'
import { REVIEWER_ROLES } from '../lib/stages'
import { contractorById } from '../data'
import { cx, Avatar } from './ui'

function Logo({ light }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500/15 ring-1 ring-brand-400/30">
        <svg width="16" height="16" viewBox="0 0 32 32" fill="none">
          <path d="M10 11h12M10 16h8M10 21h10" stroke="#12A98F" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </span>
      <span>
        <span className={cx('block font-display text-[15px] font-bold leading-none', light ? 'text-white' : 'text-navy-900')}>
          Aplify
        </span>
        <span className={cx('block text-[10px] font-medium uppercase tracking-[0.14em]', light ? 'text-navy-400' : 'text-slate-400')}>
          Permit &amp; DMS
        </span>
      </span>
    </div>
  )
}

export function LogoMark({ size = 28 }) {
  return (
    <span
      className="flex items-center justify-center rounded-lg bg-navy-900 text-white"
      style={{ height: size, width: size }}
    >
      <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 32 32" fill="none">
        <path d="M10 11h12M10 16h8M10 21h10" stroke="#3FC1AB" strokeWidth="3.2" strokeLinecap="round" />
      </svg>
    </span>
  )
}

const NAV = {
  contractor: [
    { key: 'home', label: 'My Permits', icon: ClipboardList, path: '/contractor' },
    { key: 'new', label: 'New Permit', icon: FilePlus2, path: '/contractor/new' },
  ],
  reviewer: [
    { key: 'queue', label: 'Review Queue', icon: ClipboardList, path: '/reviewer', tab: 'queue' },
    { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/reviewer', tab: 'dashboard' },
  ],
}

export default function Layout({ children }) {
  const { role, contractorId, reviewerRole, navigate, contractors, setReviewerTab } = useStore()
  const ctr = contractorById(contractorId) || contractors[0]
  const rl = REVIEWER_ROLES.find((r) => r.key === reviewerRole)
  const items = role === 'contractor' ? NAV.contractor : NAV.reviewer

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <aside className="hidden w-[228px] shrink-0 flex-col bg-navy-950 lg:flex">
        <div className="px-5 pb-4 pt-5">
          <Logo light />
        </div>

        <div className="mx-5 rounded-lg bg-white/[0.04] px-3.5 py-2.5 ring-1 ring-white/5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-navy-400">
            {role === 'contractor' ? 'Contractor workspace' : 'Reviewer workspace'}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] font-semibold text-slate-200">
            {role === 'contractor' ? ctr.company : `${rl.name} · ${rl.org}`}
          </p>
        </div>

        <nav className="mt-4 flex-1 space-y-0.5 px-3">
          {items.map((item) => (
            <button
              key={item.key}
              onClick={() => {
                if (role === 'reviewer' && item.tab) setReviewerTab(item.tab)
                navigate(item.path)
              }}
              className={cx(
                'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold transition-colors',
                item.key === 'queue'
                  ? 'bg-brand-500/15 text-white ring-1 ring-brand-400/30'
                  : item.key === 'home'
                    ? 'bg-white/[0.06] text-white'
                    : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-200',
              )}
            >
              <item.icon size={16} className={item.key === 'queue' ? 'text-brand-400' : ''} />
              {item.label}
              {item.key === 'queue' && (
                <span className="ml-auto rounded-full bg-brand-500/25 px-1.5 py-0.5 text-[10px] font-bold text-brand-300">
                  {role === 'reviewer' ? queueCount() : ''}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="border-t border-white/[0.06] p-4">
          <div className="flex items-center gap-2.5">
            <Avatar name={role === 'contractor' ? ctr.contact : rl.title} size={8} tone={role === 'reviewer' ? 2 : 0} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-semibold text-slate-200">
                {role === 'contractor' ? ctr.contact : rl.title}
              </p>
              <p className="truncate text-[11px] text-navy-400">{role === 'contractor' ? ctr.email : rl.org}</p>
            </div>
            <button
              onClick={() => navigate('/')}
              className="rounded-md p-1.5 text-navy-400 transition-colors hover:bg-white/10 hover:text-white"
              title="Switch role"
            >
              <ArrowLeftRight size={15} />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar role={role} rl={rl} />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  )
}

function queueCount() {
  const { permits, reviewerRole } = useStore.getState()
  const stage = REVIEWER_ROLES.find((r) => r.key === reviewerRole)?.stage
  return permits.filter((p) => p.stage === stage && (p.status === 'submitted' || p.status === 'in_review')).length
}

function TopBar({ role, rl }) {
  const navigate = useStore((s) => s.navigate)
  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-slate-200/80 bg-white/80 px-6 backdrop-blur">
      <div className="flex items-center gap-2 lg:hidden">
        <LogoMark size={26} />
      </div>
      <div className="flex items-center gap-2 text-[12.5px] font-medium text-slate-400">
        <ShieldCheck size={15} className="text-brand-500" />
        {role === 'contractor' ? (
          <>
            <span>Contractor Portal</span>
            <span className="text-slate-300">/</span>
            <span className="font-semibold text-navy-800">My Permits</span>
          </>
        ) : (
          <>
            <span>{rl.org}</span>
            <span className="text-slate-300">/</span>
            <span className="font-semibold text-navy-800">{rl.title}</span>
          </>
        )}
      </div>
      <div className="ml-auto flex items-center gap-3">
        <span className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-500 sm:flex">
          <Building2 size={12} className="text-slate-400" />
          Demo environment
        </span>
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[12.5px] font-semibold text-slate-600 shadow-card transition-colors hover:border-slate-300 hover:bg-slate-50"
        >
          <ArrowLeftRight size={13} />
          Switch role
        </button>
      </div>
    </header>
  )
}
