import { afterEach, describe, expect, it } from 'vitest'
import { clearAccessToken, getAccessToken, saveAccessToken } from './token'

const tokenKey = 'user-ui-access-token'

afterEach(() => sessionStorage.clear())

describe('access token storage', () => {
  it('returns null when no token is stored', () => {
    expect(getAccessToken()).toBeNull()
  })

  it('saves and retrieves a token from the current browser session', () => {
    saveAccessToken('test-token')
    expect(getAccessToken()).toBe('test-token')
    expect(sessionStorage.getItem(tokenKey)).toBe('test-token')
  })

  it('clears a stored token', () => {
    saveAccessToken('test-token')
    clearAccessToken()
    expect(getAccessToken()).toBeNull()
  })
})
