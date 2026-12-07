import { describe, expect, it, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useAuthGate } from '@/hooks/useAuthGate'
import type { SessionStatus } from '@/components/auth/AuthSessionProvider'

describe('useAuthGate', () => {
  it('runs the action immediately when authenticated', () => {
    const action = vi.fn()
    const { result } = renderHook(({ status }: { status: SessionStatus }) => useAuthGate(status), {
      initialProps: { status: 'authenticated' as SessionStatus },
    })

    act(() => {
      result.current.requireAuth(action, { returnTo: '/contact' })
    })

    expect(action).toHaveBeenCalledTimes(1)
    expect(result.current.gateState.open).toBe(false)
  })

  it('opens the gate modal when anonymous', () => {
    const action = vi.fn()
    const { result } = renderHook(({ status }: { status: SessionStatus }) => useAuthGate(status), {
      initialProps: { status: 'anonymous' as SessionStatus },
    })

    act(() => {
      result.current.requireAuth(action, {
        reason: 'To book a consultation, please sign in or create a free account.',
        returnTo: '/contact',
      })
    })

    expect(action).not.toHaveBeenCalled()
    expect(result.current.gateState.open).toBe(true)
    expect(result.current.gateState.options.returnTo).toBe('/contact')
    expect(result.current.gateState.options.reason).toContain('book a consultation')
  })

  it('holds the click while loading, then runs the action when the check resolves authenticated', () => {
    const action = vi.fn()
    const { result, rerender } = renderHook(
      ({ status }: { status: SessionStatus }) => useAuthGate(status),
      { initialProps: { status: 'loading' as SessionStatus } },
    )

    act(() => {
      result.current.requireAuth(action, { returnTo: '/contact' })
    })

    // Still loading: neither the action nor the modal fires.
    expect(action).not.toHaveBeenCalled()
    expect(result.current.gateState.open).toBe(false)

    rerender({ status: 'authenticated' })
    expect(action).toHaveBeenCalledTimes(1)
    expect(result.current.gateState.open).toBe(false)
  })

  it('holds the click while loading, then opens the modal when the check resolves anonymous', () => {
    const action = vi.fn()
    const { result, rerender } = renderHook(
      ({ status }: { status: SessionStatus }) => useAuthGate(status),
      { initialProps: { status: 'loading' as SessionStatus } },
    )

    act(() => {
      result.current.requireAuth(action, { returnTo: '/contact' })
    })

    rerender({ status: 'anonymous' })
    expect(action).not.toHaveBeenCalled()
    expect(result.current.gateState.open).toBe(true)
    expect(result.current.gateState.options.returnTo).toBe('/contact')
  })

  it('closeGate closes an open modal', () => {
    const { result } = renderHook(({ status }: { status: SessionStatus }) => useAuthGate(status), {
      initialProps: { status: 'anonymous' as SessionStatus },
    })

    act(() => {
      result.current.requireAuth(() => {}, { returnTo: '/contact' })
    })
    expect(result.current.gateState.open).toBe(true)

    act(() => {
      result.current.closeGate()
    })
    expect(result.current.gateState.open).toBe(false)
    expect(result.current.gateState.options).toEqual({})
  })
})
