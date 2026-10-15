import { describe, it, expect } from 'vitest'
import { apiClient } from '../../src/services/api.js'

describe('SEC-07: API base URL', () => {
  it('defaults to a same-origin path instead of a hardcoded host', () => {
    expect(apiClient.defaults.baseURL).toBe('/api/v1')
    expect(apiClient.defaults.baseURL).not.toMatch(/127\.0\.0\.1|localhost/)
  })
})
