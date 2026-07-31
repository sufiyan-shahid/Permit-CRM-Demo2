/**
 * Compute the running return balance for each material line of a parent
 * incoming permit. Returns { [parentMaterialId]: { received, unit, returned, balance } }.
 * Excludes the permit being edited (`excludeId`) and counts only ledger statuses.
 */
export function reconciliation(parent, permits, excludeId) {
  const map = {}
  if (!parent) return map
  for (const pm of parent.materials) {
    let returned = 0
    for (const p of permits) {
      if (p.parentPermitId !== parent.id || p.id === excludeId) continue
      if (!['approved', 'submitted', 'in_review'].includes(p.status)) continue
      for (const m of p.materials) {
        if (m.parentMaterialId === pm.id) returned += m.quantity || 0
      }
    }
    map[pm.id] = { received: pm.quantity, unit: pm.unit, returned, balance: Math.max(0, pm.quantity - returned) }
  }
  return map
}
