import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen, waitFor } from '@testing-library/react'
import {
  AuthSessionProvider,
  useAuthSession,
} from '@/components/auth/AuthSessionProvider'

const fetchMock = vi.fn()

function meResponse(user: Record<string, unknown> | null) {
  return new Response(JSON.stringify({ user }), {
    status: user ? 200 : 200,
    headers: { 'Content-Type': 'application/json' },
  })
}

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn(), replace: vi.fn(), back: vi.fn() }),
}))

function Probe() {
  const { status, user } = useAuthSession()
  return (
    <div>
      <span data-testid="status">{status}</span>
      <span data-testid="name">{user?.name ?? ''}</span>
    </div>
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
  fetchMock.mockReset()
})

describe('AuthSessionProvider session-state transitions', () => {
  it('starts loading, then resolves authenticated when /api/users/me returns a user', async () => {
    fetchMock.mockResolvedValue(meResponse({ id: '1', name: 'Ada', role: 'viewer' }))
    vi.stubGlobal('fetch', fetchMock as unknown as typeof fetch)

    render(
      <AuthSessionProvider>
        <Probe />
      </AuthSessionProvider>,
    )

    expect(screen.getByTestId('status')).toHaveTextContent('loading')

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('authenticated')
    })
    expect(screen.getByTestId('name')).toHaveTextContent('Ada')
    expect(fetchMock).toHaveBeenCalledWith('/api/users/me', {
      credentials: 'include',
      cache: 'no-store',
    })
  })

  it('resolves anonymous when /api/users/me returns no user', async () => {
    fetchMock.mockResolvedValue(meResponse(null))
    vi.stubGlobal('fetch', fetchMock as unknown as typeof fetch)

    render(
      <AuthSessionProvider>
        <Probe />
      </AuthSessionProvider>,
    )

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('anonymous')
    })
  })

  it('resolves anonymous when the me-check throws', async () => {
    fetchMock.mockRejectedValue(new Error('offline'))
    vi.stubGlobal('fetch', fetchMock as unknown as typeof fetch)

    render(
      <AuthSessionProvider>
        <Probe />
      </AuthSessionProvider>,
    )

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('anonymous')
    })
  })

  it('never lets a me-check that was in flight during clearUser resurrect the session', async () => {
    // The me-check hangs until we resolve it manually, simulating a slow
    // request that is still in flight when the user logs out.
    let resolveMe: ((r: Response) => void) | undefined
    fetchMock.mockReturnValue(
      new Promise<Response>((resolve) => {
        resolveMe = resolve
      }),
    )
    vi.stubGlobal('fetch', fetchMock as unknown as typeof fetch)

    const { rerender } = render(
      <AuthSessionProvider>
        <Probe />
      </AuthSessionProvider>,
    )

    // Fire a second render so the probe exposes clearUser indirectly:
    // use a second consumer component wired to a button.
    const Clearer = () => {
      const { clearUser } = useAuthSession()
      return <button onClick={clearUser}>clear</button>
    }
    rerender(
      <AuthSessionProvider>
        <Probe />
        <Clearer />
      </AuthSessionProvider>,
    )

    await waitFor(() => expect(fetchMock).toHaveBeenCalled())

    await act(async () => {
      screen.getByText('clear').click()
    })
    expect(screen.getByTestId('status')).toHaveTextContent('anonymous')

    // The hung me-check now completes with a signed-in payload — it must be
    // discarded because clearUser invalidated its epoch.
    await act(async () => {
      resolveMe?.(meResponse({ id: '1', name: 'Ada', role: 'viewer' }))
      await Promise.resolve()
    })
    expect(screen.getByTestId('status')).toHaveTextContent('anonymous')
    expect(screen.getByTestId('name')).toHaveTextContent('')
  })
})
