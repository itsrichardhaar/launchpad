import { AccountConnectCard } from '@/components/auth/AccountConnectCard'

export function Settings() {
  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-2xl font-bold text-neutral-800 mb-6">Settings</h1>

      <section>
        <h2 className="text-sm font-semibold text-neutral-500 uppercase tracking-wider mb-3">Connected Accounts</h2>
        <div className="space-y-3">
          <AccountConnectCard slot="work" />
          <AccountConnectCard slot="personal" />
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-sm font-semibold text-neutral-500 uppercase tracking-wider mb-3">Coming Soon</h2>
        <div className="rounded-xl border border-dashed border-neutral-200 p-6 text-center text-neutral-400">
          <p className="text-sm">My Intervals integration</p>
          <p className="text-xs mt-1">Work tasks, time tracking, and project visibility</p>
        </div>
      </section>
    </div>
  )
}
