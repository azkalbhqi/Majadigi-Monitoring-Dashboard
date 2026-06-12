import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import LoginPage from '../app/login/page'

// Mock useRouter from next/navigation
const mockPush = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}))

describe('LoginPage Component', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    mockPush.mockReset()
    localStorage.clear()
    global.fetch = vi.fn().mockImplementation(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ status: 'OK' }),
      })
    )
  })

  it('renders inputs and sign in button correctly', async () => {
    // Mock health check response to be OK
    ;(global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ status: 'OK' }),
    })

    render(<LoginPage />)

    expect(screen.getByPlaceholderText('admin@majadigi.gov')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()

    // Wait for health check status to be resolved
    await waitFor(() => {
      expect(screen.getByText('Online')).toBeInTheDocument()
    })
  })

  it('displays offline status when health check fails', async () => {
    // Mock health check error
    ;(global.fetch as any).mockRejectedValueOnce(new Error('Connection failed'))

    render(<LoginPage />)

    await waitFor(() => {
      expect(screen.getByText('Offline')).toBeInTheDocument()
    })
  })

  it('shows validation error when fields are empty on submit', async () => {
    ;(global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ status: 'OK' }),
    })

    render(<LoginPage />)

    const signInButton = screen.getByRole('button', { name: /sign in/i })
    fireEvent.click(signInButton)

    await waitFor(() => {
      expect(screen.getByText('Please fill in NIK/Email and password')).toBeInTheDocument()
    })
  })

  it('successfully logs in and stores credentials when role is ADMIN', async () => {
    // 1st fetch: Health check
    ;(global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ status: 'OK' }),
    })

    // 2nd fetch: Auth Login post request
    ;(global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          token: 'mock-jwt-token-123',
          user: {
            id: 'admin-1',
            name: 'Super Admin Majadigi',
            role: 'ADMIN',
          },
        },
      }),
    })

    render(<LoginPage />)

    const emailInput = screen.getByPlaceholderText('admin@majadigi.gov')
    const passwordInput = screen.getByPlaceholderText('••••••••')
    const signInButton = screen.getByRole('button', { name: /sign in/i })

    fireEvent.change(emailInput, { target: { value: 'admin@majadigi.gov' } })
    fireEvent.change(passwordInput, { target: { value: 'adminpass' } })
    fireEvent.click(signInButton)

    await waitFor(() => {
      expect(localStorage.getItem('majadigi_admin_token')).toBe('mock-jwt-token-123')
      expect(JSON.parse(localStorage.getItem('majadigi_admin_user') || '{}').name).toBe('Super Admin Majadigi')
      expect(mockPush).toHaveBeenCalledWith('/dashboard')
    })
  })

  it('fails login and shows access denied when role is not ADMIN', async () => {
    // 1st fetch: Health check
    ;(global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ status: 'OK' }),
    })

    // 2nd fetch: Auth Login returns standard user (USER role)
    ;(global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          token: 'mock-jwt-token-user',
          user: {
            id: 'user-12',
            name: 'Regular User',
            role: 'USER',
          },
        },
      }),
    })

    render(<LoginPage />)

    const emailInput = screen.getByPlaceholderText('admin@majadigi.gov')
    const passwordInput = screen.getByPlaceholderText('••••••••')
    const signInButton = screen.getByRole('button', { name: /sign in/i })

    fireEvent.change(emailInput, { target: { value: 'user@majadigi.gov' } })
    fireEvent.change(passwordInput, { target: { value: 'userpass' } })
    fireEvent.click(signInButton)

    await waitFor(() => {
      expect(screen.getByText('Access denied: Admin role required')).toBeInTheDocument()
      expect(localStorage.getItem('majadigi_admin_token')).toBeNull()
      expect(mockPush).not.toHaveBeenCalled()
    })
  })
})
