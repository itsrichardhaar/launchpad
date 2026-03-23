import { useQuery } from '@tanstack/react-query'
import { listThreads } from '@/api/gmail'
import { useAuthStore } from '@/store/authStore'
import type { UnifiedThread } from '@/types/gmail'
import type { AccountSlot } from '@/types/auth'

export function useGmailThreads(query = 'in:inbox', maxResults = 30) {
  const { accounts } = useAuthStore()

  const workQuery = useQuery({
    queryKey: ['gmail', 'work', query, maxResults],
    queryFn: () => listThreads('work', query, maxResults),
    enabled: Boolean(accounts.work),
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  })

  const personalQuery = useQuery({
    queryKey: ['gmail', 'personal', query, maxResults],
    queryFn: () => listThreads('personal', query, maxResults),
    enabled: Boolean(accounts.personal),
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  })

  const allThreads: UnifiedThread[] = [
    ...(workQuery.data ?? []),
    ...(personalQuery.data ?? []),
  ].sort((a, b) => b.date.getTime() - a.date.getTime())

  const unreadCount = allThreads.filter((t) => t.unread).length

  return {
    threads: allThreads,
    unreadCount,
    isLoading: workQuery.isLoading || personalQuery.isLoading,
    isError: workQuery.isError || personalQuery.isError,
  }
}

export function useThreadsBySlot(slot: AccountSlot, query = 'in:inbox', maxResults = 20) {
  const { accounts } = useAuthStore()

  return useQuery({
    queryKey: ['gmail', slot, query, maxResults],
    queryFn: () => listThreads(slot, query, maxResults),
    enabled: Boolean(accounts[slot]),
    staleTime: 2 * 60 * 1000,
  })
}
