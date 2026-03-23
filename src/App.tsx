import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { useAuthStore } from '@/store/authStore'
import { AppShell } from '@/components/layout/AppShell'
import { Dashboard } from '@/pages/Dashboard'
import { Setup } from '@/pages/Setup'
import { OAuthCallback } from '@/pages/OAuthCallback'
import { Settings } from '@/pages/Settings'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: true,
    },
  },
})

function AuthGate({ children }: { children: React.ReactNode }) {
  const { accounts, loading, initialize } = useAuthStore()

  useEffect(() => {
    void initialize()
  }, [initialize])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  const hasAnyAccount = accounts.work || accounts.personal
  if (!hasAnyAccount) return <Navigate to="/setup" replace />

  return <>{children}</>
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/setup" element={<Setup />} />
          <Route path="/auth/callback" element={<OAuthCallback />} />
          <Route
            element={
              <AuthGate>
                <AppShell />
              </AuthGate>
            }
          >
            <Route path="/" element={<Dashboard />} />
            <Route path="/calendar" element={<Dashboard />} />
            <Route path="/inbox" element={<Dashboard />} />
            <Route path="/tasks" element={<Dashboard />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Routes>
      </BrowserRouter>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}
