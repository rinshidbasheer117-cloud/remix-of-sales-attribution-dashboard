export const financialFields = ['cost', 'price', 'purchase_cost', 'refurb_cost', 'asking_price', 'sale_price', 'procured_by', 'sourcing_assistant', 'sold_by', 'appointment', 'appointment_by'] as const;

export function assertBikeActionAllowed(admin: boolean, action: string, payload: Record<string, unknown> = {}) {
  if (admin) return;
  if (['intake', 'import', 'available'].includes(action) || financialFields.some(field => Object.hasOwn(payload, field))) {
    throw new Error('Administrator required for financial details');
  }
}

const safeMessages = new Set([
  'Administrator required', 'Administrator required for financial details', 'Access denied',
  'Bike not found', 'Bike stage changed. Refresh and try again', 'Completion date required',
  'Select a mechanic', 'Head mechanic inspection required', 'Showroom photo required',
  'Select an eligible closer', 'Invalid appointment employee', 'Sold bike records are locked',
  'Intake photo required', 'Employee is inactive', 'SKU, brand and model are required',
  'Electric bikes are not supported', 'Purchase date cannot be in the future',
  'Invalid service date', 'Invalid inspection date', 'Invalid listing date', 'Invalid sale date',
  'Select a commission-eligible procurer', 'Select a commission-eligible sourcing assistant',
  'Service completion is required', 'Inspection completion is required', 'Listing completion is required',
  'Sale date, price and closer are required', 'Employee account not assigned',
  'Use a six digit passcode', 'Current passcode required', 'Cannot change your own access',
  'Too many attempts. Try again in 15 minutes',
]);

export function safeBikeError(error: { code?: string; message?: string }, fallback: string, duplicate?: string) {
  if (error.code === '23505' && duplicate) return duplicate;
  return error.code === 'P0001' && error.message && safeMessages.has(error.message) ? error.message : fallback;
}