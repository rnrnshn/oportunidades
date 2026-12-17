export function isOpportunityOpen(opportunity: { is_active?: boolean; deadline?: string | null }, now = Date.now()) {
  if (opportunity.is_active === false) return false
  if (!opportunity.deadline) return true
  const deadline = /^\d{4}-\d{2}-\d{2}$/.test(opportunity.deadline)
    ? `${opportunity.deadline}T23:59:59.999+02:00`
    : opportunity.deadline
  const closingTime = Date.parse(deadline)
  return !Number.isFinite(closingTime) || closingTime >= now
}
