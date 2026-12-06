import { describe, expect, it } from 'vitest';
import { assertBikeActionAllowed, financialFields, safeBikeError } from './bike-security';

describe('administrator-only financial entry', () => {
  it.each(['intake', 'import', 'available'])('blocks operations from %s', action => {
    expect(() => assertBikeActionAllowed(false, action)).toThrow('Administrator required');
    expect(() => assertBikeActionAllowed(true, action)).not.toThrow();
  });
  it.each(financialFields)('blocks operations from supplying %s', field => {
    expect(() => assertBikeActionAllowed(false, 'service', { [field]: 0 })).toThrow('Administrator required');
    expect(() => assertBikeActionAllowed(true, 'service', { [field]: 0 })).not.toThrow();
  });
  it.each(['service', 'inspection', 'listing'])('preserves operational %s updates', stage => {
    expect(() => assertBikeActionAllowed(false, stage, { date: '2026-12-05', employee: 'mechanic', note: 'Done' })).not.toThrow();
  });
});

describe('safe error responses', () => {
  it.each(['23514', '23503', '22P02', 'XX000'])('hides database detail for %s', code => {
    expect(safeBikeError({ code, message: 'relation bikes constraint bikes_purchase_cost_check' }, 'Could not save')).toBe('Could not save');
  });
  it('does not reflect unknown raised errors', () => {
    expect(safeBikeError({ code: 'P0001', message: 'Private database data' }, 'Could not save')).toBe('Could not save');
  });
  it('hides unknown passcode failure details', () => {
    expect(safeBikeError({code:'P0001',message:'employee_pins private account record'}, 'Could not unlock')).toBe('Could not unlock');
  });
  it('preserves approved recovery messages', () => {
    expect(safeBikeError({ code: 'P0001', message: 'Current passcode required' }, 'Could not save')).toBe('Current passcode required');
    expect(safeBikeError({ code: '23505' }, 'Could not save', 'Duplicate SKU')).toBe('Duplicate SKU');
  });
});