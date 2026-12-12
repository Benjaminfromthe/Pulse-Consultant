import { afterEach, describe, expect, it, vi } from 'vitest'
import { logout } from '@/lib/logout'

function mockFetch(implementation: typeof fetch) {
  vi.stubGlobal('fetch', vi.fn(implementation))
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('logout helper', () => {
  it('clears client state first and again after logout, POSTs /api/users/logout, then refreshes and pushes home', async () => {
    const onLoggedOut = vi.fn()
    const router = { refresh: vi.fn(), push: vi.fn() }
    const fetchMock = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }))
    mockFetch(fetchMock as unknown as typeof fetch)

    await logout(router, onLoggedOut)

    // Client state drops before the POST fires and is invalidated again after.
    expect(onLoggedOut).toHaveBeenCalledTimes(2)
    expect(onLoggedOut.mock.invocationCallOrder[0]).toBeLessThan(fetchMock.mock.invocationCallOrder[0])
    expect(fetchMock.mock.calls.length).toBeGreaterThanOrEqual(1)
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('/api/users/logout')
    expect(init.method).toBe('POST')
    expect(init.credentials).toBe('include')
    expect(init.headers).toMatchObject({ 'Content-Type': 'application/json' })
    // Router is refreshed and redirected home.
    expect(router.refresh).toHaveBeenCalledTimes(1)
    expect(router.push).toHaveBeenCalledWith('/')
  })

  it('still refreshes and redirects when the logout POST fails', async () => {
    const onLoggedOut = vi.fn()
    const router = { refresh: vi.fn(), push: vi.fn() }
    mockFetch(vi.fn().mockRejectedValue(new Error('offline')) as unknown as typeof fetch)

    await expect(logout(router, onLoggedOut)).resolves.toBeUndefined()

    expect(onLoggedOut).toHaveBeenCalledTimes(2)
    expect(router.refresh).toHaveBeenCalledTimes(1)
    expect(router.push).toHaveBeenCalledWith('/')
  })

  it('works without the optional onLoggedOut callback', async () => {
    const router = { refresh: vi.fn(), push: vi.fn() }
    mockFetch(vi.fn().mockResolvedValue(new Response('{}', { status: 200 })))

    await expect(logout(router)).resolves.toBeUndefined()
    expect(router.refresh).toHaveBeenCalledTimes(1)
  })
})
