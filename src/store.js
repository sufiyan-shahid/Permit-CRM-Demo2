import { create } from 'zustand'
import { SEED_PERMITS, CONTRACTORS } from './data'
import { REVIEWER_ROLES } from './lib/stages'
import { uid } from './lib/format'

// Reviewer display names used in the audit trail
export const REVIEWER_NAMES = {
  fmco: 'M. Farouk',
  pmc: 'Dr. S. Al Mansoori',
  fifty: 'J. Whitfield',
  cppa: 'K. De Silva',
  final: 'Facility Operations',
}

const now = () => new Date().toISOString()

const clone = (x) => JSON.parse(JSON.stringify(x))

export const parseRoute = (path) => {
  const p = path || window.location.hash.replace(/^#/, '') || '/'
  const segs = p.split('/').filter(Boolean)
  if (segs.length === 0) return { page: 'landing' }
  if (segs[0] === 'contractor') {
    if (segs[1] === 'permit') return { page: 'contractorDetail', id: segs[2] }
    if (segs[1] === 'new') return { page: 'contractorNew', id: segs[2] || undefined }
    return { page: 'contractorHome' }
  }
  if (segs[0] === 'reviewer') {
    if (segs[1] === 'case') return { page: 'reviewerCase', id: segs[2] }
    return { page: 'reviewerHome' }
  }
  return { page: 'landing' }
}

export const useStore = create((set, get) => ({
  role: 'landing', // 'landing' | 'contractor' | 'reviewer'
  contractorId: 'c1',
  reviewerRole: 'fmco',
  reviewerTab: 'queue', // 'queue' | 'dashboard'
  contractors: CONTRACTORS,
  permits: clone(SEED_PERMITS),
  toasts: [],
  route: parseRoute(),
  draft: null, // working copy for the wizard

  navigate: (path) => {
    window.location.hash = path
    set({ route: parseRoute(path) })
  },

  setRole: (role) => set({ role }),

  setContractor: (id) => set({ contractorId: id }),

  setReviewerRole: (key) => set({ reviewerRole: key }),

  setReviewerTab: (tab) => set({ reviewerTab: tab }),

  toast: (message, tone = 'success', detail) => {
    const id = uid('t')
    set((s) => ({ toasts: [...s.toasts, { id, message, tone, detail }] }))
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 4200)
  },

  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  // ---- Wizard draft handling -------------------------------------------------
  newDraft: () => {
    const contractorId = get().contractorId
    return {
      id: uid('P'),
      contractorId,
      type: 'incoming',
      term: 'short',
      title: '',
      purpose: '',
      requestedDate: '',
      durationDays: 30,
      validFrom: '',
      validTo: '',
      parentPermitId: '',
      stage: 1,
      status: 'draft',
      vehicle: { plate: '', make: '', model: '', type: '', purpose: '' },
      driver: { name: '', nationalId: '', licenseNo: '', phone: '', company: '' },
      materials: [],
      passengers: [],
      documents: [],
      returnedFields: [],
      history: [],
    }
  },

  setDraft: (draft) => set({ draft: clone(draft) }),

  // Persist the wizard working copy as a saved draft
  saveDraft: (draft) =>
    set((s) => {
      const d = clone(draft)
      const exists = s.permits.some((p) => p.id === d.id)
      if (!d.history.some((h) => h.event === 'draft_saved')) {
        d.history.push({
          id: uid('h'),
          at: now(),
          stage: 1,
          actor: getContractorName(s, d.contractorId),
          role: 'Contractor',
          event: 'draft_saved',
          note: 'Draft saved by contractor.',
        })
      }
      const permits = exists ? s.permits.map((p) => (p.id === d.id ? d : p)) : [...s.permits, d]
      return { permits, draft: null }
    }),

  // Submit a brand-new draft (stage 1 -> awaiting FMCO)
  submitNew: (draft) =>
    set((s) => {
      const d = clone(draft)
      d.status = 'submitted'
      d.stage = 2
      d.returnedFields = []
      d.history.push({
        id: uid('h'),
        at: now(),
        stage: 1,
        actor: getContractorName(s, d.contractorId),
        role: 'Contractor',
        event: 'submitted',
        note: 'Application submitted to FMCO for completeness and readiness review.',
      })
      const exists = s.permits.some((p) => p.id === d.id)
      const permits = exists ? s.permits.map((p) => (p.id === d.id ? d : p)) : [...s.permits, d]
      return { permits, draft: null }
    }),

  // Contractor edits a returned permit and resubmits
  resubmitPermit: (id, updates, note) =>
    set((s) => ({
      permits: s.permits.map((p) => {
        if (p.id !== id) return p
        const updated = { ...clone(p), ...clone(updates) }
        updated.status = 'submitted'
        updated.stage = 2
        updated.returnedFields = []
        updated.history.push({
          id: uid('h'),
          at: now(),
          stage: 1,
          actor: getContractorName(s, p.contractorId),
          role: 'Contractor',
          event: 'resubmitted',
          note: note || 'Corrected and resubmitted to FMCO.',
        })
        return updated
      }),
      draft: null,
    })),

  // Reviewer approves & forwards to the next stage
  forwardPermit: (id, note) =>
    set((s) => {
      const role = s.reviewerRole
      const rl = REVIEWER_ROLES.find((r) => r.key === role)
      const reviewerName = REVIEWER_NAMES[role]
      return {
        permits: s.permits.map((p) => {
          if (p.id !== id) return p
          const next = p.stage + 1
          const nextRole = REVIEWER_ROLES.find((r) => r.stage === next)
          p = { ...p, stage: next, status: 'in_review' }
          p.history.push({
            id: uid('h'),
            at: now(),
            stage: rl.stage,
            actor: reviewerName,
            role: rl.title,
            event: 'forwarded',
            note: note || `Approved and forwarded to ${nextRole ? nextRole.org : 'Final Verification'}.`,
          })
          return p
        }),
      }
    }),

  // Reviewer returns to contractor with comment
  returnPermit: (id, note, fields = []) =>
    set((s) => {
      const role = s.reviewerRole
      const rl = REVIEWER_ROLES.find((r) => r.key === role)
      const reviewerName = REVIEWER_NAMES[role]
      return {
        permits: s.permits.map((p) => {
          if (p.id !== id) return p
          const updated = { ...p, stage: 1, status: 'returned', returnedFields: fields }
          updated.history.push({
            id: uid('h'),
            at: now(),
            stage: rl.stage,
            actor: reviewerName,
            role: rl.title,
            event: 'returned',
            note,
          })
          return updated
        }),
      }
    }),

  // PMC can reject outright
  rejectPermit: (id, note) =>
    set((s) => {
      const role = s.reviewerRole
      const rl = REVIEWER_ROLES.find((r) => r.key === role)
      const reviewerName = REVIEWER_NAMES[role]
      return {
        permits: s.permits.map((p) => {
          if (p.id !== id) return p
          const updated = { ...p, status: 'rejected' }
          updated.history.push({
            id: uid('h'),
            at: now(),
            stage: rl.stage,
            actor: reviewerName,
            role: rl.title,
            event: 'rejected',
            note,
          })
          return updated
        }),
      }
    }),

  // Stage 6 final decision
  finalDecision: (id, approved, note) =>
    set((s) => {
      const reviewerName = REVIEWER_NAMES.final
      return {
        permits: s.permits.map((p) => {
          if (p.id !== id) return p
          const updated = approved
            ? { ...p, stage: 6, status: 'approved' }
            : { ...p, stage: 1, status: 'returned', returnedFields: ['other'] }
          updated.history.push({
            id: uid('h'),
            at: now(),
            stage: 6,
            actor: reviewerName,
            role: 'Final Verification',
            event: approved ? 'approved' : 'returned',
            note: note || (approved ? 'Permit APPROVED by final verification.' : 'Returned to contractor for correction.'),
          })
          return updated
        }),
      }
    }),
}))

const getContractorName = (s, id) => s.contractors.find((c) => c.id === id)?.contact || 'Contractor'

// ---- Derived selectors ------------------------------------------------------
export const roleStage = (role) => REVIEWER_ROLES.find((r) => r.key === role)?.stage || 2

export const queueForRole = (permits, roleKey) => {
  const stage = roleStage(roleKey)
  return permits
    .filter((p) => p.stage === stage && (p.status === 'submitted' || p.status === 'in_review'))
    .sort((a, b) => new Date(b.history[b.history.length - 1]?.at || 0) - new Date(a.history[a.history.length - 1]?.at || 0))
}

export const permitsForContractor = (permits, contractorId) =>
  permits.filter((p) => p.contractorId === contractorId)

export const permitById = (permits, id) => permits.find((p) => p.id === id)

export const contractorOf = (contractors, permit) => contractors.find((c) => c.id === permit.contractorId)
