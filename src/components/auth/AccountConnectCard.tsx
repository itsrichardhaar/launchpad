import { initiateOAuth } from '@/auth/OAuthManager'
import { useAuthStore } from '@/store/authStore'
import { ACCOUNT_CONFIGS } from '@/config/accounts'
import type { AccountSlot } from '@/types/auth'
import { CheckCircle, Link, Unlink } from 'lucide-react'
import { clsx } from 'clsx'

interface Props {
  slot: AccountSlot
}

export function AccountConnectCard({ slot }: Props) {
  const { accounts, disconnectAccount } = useAuthStore()
  const account = accounts[slot]
  const config = ACCOUNT_CONFIGS[slot]

  const handleConnect = () => {
    void initiateOAuth(slot)
  }

  const handleDisconnect = () => {
    disconnectAccount(slot)
  }

  const borderColor = slot === 'work' ? 'border-blue-200' : 'border-emerald-200'
  const iconBg = slot === 'work' ? 'bg-blue-50 text-blue-500' : 'bg-emerald-50 text-emerald-500'

  return (
    <div className={clsx('rounded-xl border-2 p-6 bg-white shadow-sm', borderColor)}>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={clsx('p-2 rounded-lg', iconBg)}>
            {account ? <CheckCircle className="w-5 h-5" /> : <Link className="w-5 h-5" />}
          </div>
          <div>
            <h3 className="font-semibold text-neutral-800">{config.label} Account</h3>
            {account ? (
              <p className="text-sm text-neutral-500">{account.email}</p>
            ) : (
              <p className="text-sm text-neutral-400">{config.loginHint}</p>
            )}
          </div>
        </div>
        {account && (
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-emerald-600 font-medium">Connected</span>
          </div>
        )}
      </div>

      {account ? (
        <div className="mt-4 flex items-center gap-3">
          {account.avatarUrl && (
            <img src={account.avatarUrl} alt={account.displayName} className="w-8 h-8 rounded-full" />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-neutral-700 truncate">{account.displayName}</p>
            <p className="text-xs text-neutral-400">Calendar, Gmail & Tasks synced</p>
          </div>
          <button
            onClick={handleDisconnect}
            className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 transition-colors"
          >
            <Unlink className="w-3 h-3" />
            Disconnect
          </button>
        </div>
      ) : (
        <button
          onClick={handleConnect}
          className={clsx(
            'mt-4 w-full py-2.5 rounded-lg text-sm font-medium transition-colors',
            slot === 'work'
              ? 'bg-blue-500 hover:bg-blue-600 text-white'
              : 'bg-emerald-500 hover:bg-emerald-600 text-white',
          )}
        >
          Connect {config.label} Account
        </button>
      )}
    </div>
  )
}
