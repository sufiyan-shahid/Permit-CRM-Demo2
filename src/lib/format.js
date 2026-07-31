export const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })

export const fmtTime = (iso) =>
  new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false })

export const fmtDateTime = (iso) => `${fmtDate(iso)} · ${fmtTime(iso)}`

export const fmtNum = (n) => (n == null ? '—' : Number(n).toLocaleString('en-US'))

export const relTime = (iso) => {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days}d ago`
  return fmtDate(iso)
}

export const uid = (prefix = 'id') => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

// Build a display name for the current in-progress stage of a permit
export const stageStatus = (permit) => {
  if (permit.status === 'draft') return { stage: 1, label: 'Draft', done: false }
  if (permit.status === 'approved') return { stage: 6, label: 'Approved', done: true }
  if (permit.status === 'rejected') return { stage: permit.stage || 3, label: 'Rejected', done: false }
  if (permit.status === 'returned') return { stage: 1, label: 'Returned to contractor', done: false }
  return { stage: permit.stage, label: `Stage ${permit.stage}`, done: false }
}

export const permittedDays = (permit) => {
  if (!permit.requestedDate) return 0
  if (!permit.validTo) return permit.term === 'long' ? permit.durationDays || 30 : 1
  const diff = Math.round((new Date(permit.validTo) - new Date(permit.requestedDate)) / 86400000) + 1
  return diff
}
