// 6-stage cross-organization approval chain
export const STAGES = [
  { stage: 1, name: 'Contractor', org: 'Contractor', short: 'Prepare & submit' },
  { stage: 2, name: 'FMCO', org: 'Facilities Management Co.', short: 'Completeness & readiness' },
  { stage: 3, name: 'PMC', org: 'Project Management Consultant', short: 'Approve or reject' },
  { stage: 4, name: 'Fifty Investments', org: 'Fifty Investments', short: 'Owner review' },
  { stage: 5, name: 'CPPA', org: 'Central Permit & Procurement Authority', short: 'Records verification' },
  { stage: 6, name: 'Final Verification', org: 'Facility Operations', short: 'Final check & release' },
]

// Reviewer roles map 1:1 to stages 2–6 (stage 1 is the contractor)
export const REVIEWER_ROLES = [
  { key: 'fmco', stage: 2, name: 'FMCO', org: 'Facilities Management Co.', title: 'FMCO Reviewer' },
  { key: 'pmc', stage: 3, name: 'PMC', org: 'Project Management Consultant', title: 'PMC Reviewer' },
  { key: 'fifty', stage: 4, name: 'Fifty Investments', org: 'Fifty Investments', title: 'Fifty Reviewer' },
  { key: 'cppa', stage: 5, name: 'CPPA', org: 'Central Permit & Procurement Authority', title: 'CPPA Reviewer' },
  { key: 'final', stage: 6, name: 'Stage 6', org: 'Final Verification', title: 'Stage 6 Verifier' },
]

export const roleByStage = (stage) => REVIEWER_ROLES.find((r) => r.stage === stage)

export const STATUS_META = {
  draft: { label: 'Draft', tone: 'slate' },
  submitted: { label: 'Awaiting FMCO', tone: 'amber' },
  in_review: { label: 'In review', tone: 'amber' },
  returned: { label: 'Returned', tone: 'red' },
  approved: { label: 'Approved', tone: 'green' },
  rejected: { label: 'Rejected', tone: 'rose' },
}

// Permit status progression by stage
export const statusAtStage = (permit) => {
  if (permit.status === 'returned' || permit.status === 'rejected' || permit.status === 'draft' || permit.status === 'approved') {
    return permit.status
  }
  return permit.status === 'submitted' ? 'submitted' : 'in_review'
}
