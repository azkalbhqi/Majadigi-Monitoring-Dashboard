import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import DashboardPage from '../app/dashboard/page'

// Mock useRouter from next/navigation
const mockPush = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}))

describe('DashboardPage Component', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.restoreAllMocks()
    mockPush.mockReset()
    localStorage.clear()
    global.fetch = vi.fn().mockImplementation(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ success: true, data: {} }),
      })
    )
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('redirects to /login if token is missing (unauthorized)', async () => {
    render(<DashboardPage />)

    // Should push to login immediately
    expect(mockPush).toHaveBeenCalledWith('/login')
  })

  it('renders dashboard shell and fetches overview data on mount when authorized', async () => {
    // Set localStorage auth items
    localStorage.setItem('majadigi_admin_token', 'jwt-token-123')
    localStorage.setItem(
      'majadigi_admin_user',
      JSON.stringify({ name: 'Admin Test', role: 'ADMIN' })
    )

    // Mock summary fetch call
    ;(global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          requestMetrics: { totalRequests: 1500, averageLatency: 42, errorRate: 1.2 },
          serviceStatuses: [],
          recentLogs: [],
        },
      }),
    })

    render(<DashboardPage />)

    // Check header info
    expect(screen.getByText('Majadigi Admin')).toBeInTheDocument()
    expect(screen.getByText('System Dashboard Monitoring')).toBeInTheDocument()
    expect(screen.getByText('Admin Test')).toBeInTheDocument()

    // Expect fetch call to health check/summary
    expect(global.fetch).toHaveBeenCalled()
  })

  it('navigates through tabs and fetches corresponding data', async () => {
    localStorage.setItem('majadigi_admin_token', 'jwt-token-123')
    localStorage.setItem(
      'majadigi_admin_user',
      JSON.stringify({ name: 'Admin Test', role: 'ADMIN' })
    )

    // Summary fetch on mount
    ;(global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          requestMetrics: { totalRequests: 100, averageLatency: 20, errorRate: 0 },
          serviceStatuses: [],
          recentLogs: [],
        },
      }),
    })

    render(<DashboardPage />)

    // Tab 1: Traffic Logs click
    ;(global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          hourlyVolume: [],
          percentiles: { min: 5, max: 200, median: 25, p99: 120 },
          statusDistribution: {},
          methodDistribution: {},
          routeHits: [],
          recentLogs: [],
        },
      }),
    })

    const trafficTabBtn = screen.getByRole('button', { name: /traffic logs/i })
    fireEvent.click(trafficTabBtn)

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(2) // 1 summary mount + 1 traffic tab click
    })

    // Tab 2: Database Stats click
    ;(global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          registrationsByHospital: {},
          recentAmbulanceReservations: [],
          tbcScreenings: {},
          userRegistrationStats: {},
        },
      }),
    })

    const dbTabBtn = screen.getByRole('button', { name: /database stats/i })
    fireEvent.click(dbTabBtn)

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(3)
    })
  })

  it('performs logout and clears token', async () => {
    localStorage.setItem('majadigi_admin_token', 'jwt-token-123')
    localStorage.setItem(
      'majadigi_admin_user',
      JSON.stringify({ name: 'Admin Test', role: 'ADMIN' })
    )

    // Summary fetch on mount
    ;(global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          requestMetrics: { totalRequests: 0, averageLatency: 0, errorRate: 0 },
          serviceStatuses: [],
          recentLogs: [],
        },
      }),
    })

    render(<DashboardPage />)

    const logoutBtn = screen.getByTitle('Sign Out')
    fireEvent.click(logoutBtn)

    expect(localStorage.getItem('majadigi_admin_token')).toBeNull()
    expect(localStorage.getItem('majadigi_admin_user')).toBeNull()
    expect(mockPush).toHaveBeenCalledWith('/login')
  })
})
