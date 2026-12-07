import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import SettingsForm from '@/components/settings/SettingsForm'

const user = {
  id: '5',
  name: 'Jane Doe',
  email: 'jane@example.com',
  role: 'viewer',
  googleId: null,
}

const push = vi.fn()
const refresh = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, refresh, replace: vi.fn(), back: vi.fn() }),
  usePathname: () => '/settings',
}))

const fetchMock = vi.fn()

beforeEach(() => {
  fetchMock.mockReset()
  push.mockReset()
  refresh.mockReset()
  vi.stubGlobal('fetch', fetchMock as unknown as typeof fetch)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('SettingsForm', () => {
  it('renders read-only account info with role badge and sign-in method', () => {
    render(<SettingsForm user={{ ...user }} />)

    expect(screen.getByText('Jane Doe')).toBeInTheDocument()
    expect(screen.getAllByText('jane@example.com').length).toBeGreaterThan(0)
    expect(screen.getByText('Member')).toBeInTheDocument()
    expect(screen.getByText('Email & Password')).toBeInTheDocument()
  })

  it('shows the Google sign-in method when googleId is set', () => {
    render(<SettingsForm user={{ ...user, googleId: 'google-sub-123' }} />)
    expect(screen.getByText('Google Account')).toBeInTheDocument()
  })

  it('PATCHes the new display name to the own user id on save', async () => {
    fetchMock.mockResolvedValueOnce(new Response('{"doc":{"id":"5"}}', { status: 200 }))
    render(<SettingsForm user={{ ...user }} />)

    const input = screen.getByLabelText('Display name') as HTMLInputElement
    fireEvent.change(input, { target: { value: 'Jane D. Doe' } })
    fireEvent.submit(input.closest('form') as HTMLFormElement)

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1)
    })
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('/api/users/5')
    expect(init.method).toBe('PATCH')
    expect(init.credentials).toBe('include')
    expect(JSON.parse(String(init.body))).toEqual({ name: 'Jane D. Doe' })
    await waitFor(() => {
      expect(screen.getByText('Display name saved.')).toBeInTheDocument()
    })
    expect(refresh).toHaveBeenCalledTimes(1)
  })

  it('shows the server error when the PATCH fails', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({ errors: [{ message: 'You are not allowed to update this user.' }] }),
        { status: 403 },
      ),
    )
    render(<SettingsForm user={{ ...user }} />)

    const input = screen.getByLabelText('Display name')
    fireEvent.change(input, { target: { value: 'Jane D. Doe' } })
    fireEvent.submit(input.closest('form') as HTMLFormElement)

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        'You are not allowed to update this user.',
      )
    })
    expect(refresh).not.toHaveBeenCalled()
  })

  it('does not send a request when the name is unchanged', () => {
    render(<SettingsForm user={{ ...user }} />)

    const input = screen.getByLabelText('Display name')
    fireEvent.submit(input.closest('form') as HTMLFormElement)

    expect(fetchMock).not.toHaveBeenCalled()
    expect(screen.getByText('Display name is already up to date.')).toBeInTheDocument()
  })
})
