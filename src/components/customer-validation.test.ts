import { describe, expect, it } from 'vitest'
import { validateCustomerField } from './customer-validation'

describe('validateCustomerField', () => {
  it.each(['name', 'email', 'phone', 'company', 'accountManager', 'status', 'lastContacted'])(
    'requires %s',
    (field) => {
      expect(validateCustomerField(field, '  ')).not.toBe('')
    },
  )

  it('accepts a valid email and rejects malformed addresses', () => {
    expect(validateCustomerField('email', 'person@example.com')).toBe('')
    expect(validateCustomerField('email', 'person@invalid')).toBe('Enter a valid email address.')
  })

  it('enforces text field length limits', () => {
    expect(validateCustomerField('name', 'a'.repeat(256))).toContain('255 characters')
    expect(validateCustomerField('phone', '1'.repeat(51))).toContain('50 characters')
    expect(validateCustomerField('accountManager', 'a'.repeat(256))).toContain('255 characters')
  })

  it('accepts common phone separators and rejects invalid digit counts or characters', () => {
    expect(validateCustomerField('phone', '+1 (415) 555-2671')).toBe('')
    expect(validateCustomerField('phone', '123456')).toContain('7 to 15 digits')
    expect(validateCustomerField('phone', '555-CALL-NOW')).toContain('optional +')
  })

  it('accepts only supported customer statuses', () => {
    expect(validateCustomerField('status', 'active')).toBe('')
    expect(validateCustomerField('status', 'unknown')).toContain('valid customer status')
  })

  it('accepts a real non-future date and rejects invalid or future dates', () => {
    expect(validateCustomerField('lastContacted', '2024-02-29')).toBe('')
    expect(validateCustomerField('lastContacted', '2025-02-29')).toContain('calendar date')
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    expect(validateCustomerField('lastContacted', tomorrow)).toContain('future')
  })
})
