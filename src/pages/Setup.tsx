import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { AccountConnectCard } from '@/components/auth/AccountConnectCard'
import { ArrowRight } from 'lucide-react'

export function Setup() {
  const { accounts } = useAuthStore()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const error = searchParams.get('error')

  const connectedCount = [accounts.work, accounts.personal].filter(Boolean).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-900 to-neutral-800 flex items-center justify-center p-8">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white">Launch Page</h1>
          <p className="text-neutral-400 mt-2">Connect your accounts to get started</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-900/50 border border-red-700 rounded-lg text-red-300 text-sm text-center">
            Authentication failed. Please try again.
          </div>
        )}

        <div className="space-y-4">
          <AccountConnectCard slot="work" />
          <AccountConnectCard slot="personal" />
        </div>

        {connectedCount > 0 && (
          <button
            onClick={() => navigate('/')}
            className="mt-6 w-full flex items-center justify-center gap-2 py-3 bg-white text-neutral-900 rounded-xl font-medium hover:bg-neutral-100 transition-colors"
          >
            {connectedCount === 2 ? 'Go to Dashboard' : 'Continue with connected accounts'}
            <ArrowRight className="w-4 h-4" />
          </button>
        )}

        <p className="mt-4 text-center text-xs text-neutral-500">
          You can connect the second account later from Settings
        </p>
      </div>
    </div>
  )
}
