import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

const { reviewsApi } = vi.hoisted(() => ({
  reviewsApi: { getAll: vi.fn(), getAdminAll: vi.fn(), create: vi.fn(), createAsStaff: vi.fn(), update: vi.fn(), toggleApproval: vi.fn(), delete: vi.fn() },
}))
vi.mock('../../src/services/api.js', () => ({ reviewsApi }))

import { useReviewsStore } from '../../src/stores/reviewsStore'

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
  for (const fn of Object.values(reviewsApi)) fn.mockReset()
})

describe('SEC-09: review submission', () => {
  it('never hardcodes is_approved: true in the payload', async () => {
    reviewsApi.createAsStaff.mockResolvedValue({ data: { data: { id: 1, customer_name: 'x', rating: 5 } } })
    await useReviewsStore().addReview({ name: 'x', rating: 5, comment: 'c' })
    const payload = reviewsApi.createAsStaff.mock.calls[0][0]
    expect(payload).not.toHaveProperty('is_approved')
    expect(payload).not.toHaveProperty('is_featured')
  })

  it('admin-created reviews go to the staff endpoint, not the public one', async () => {
    reviewsApi.createAsStaff.mockResolvedValue({ data: { data: { id: 1 } } })
    await useReviewsStore().addReview({ name: 'x', rating: 5, comment: 'c', approved: false })
    expect(reviewsApi.createAsStaff).toHaveBeenCalledTimes(1)
    expect(reviewsApi.create).not.toHaveBeenCalled()
    expect(reviewsApi.createAsStaff.mock.calls[0][0].is_approved).toBe(false)
  })
})
