import { useQuery } from '@tanstack/react-query'
import { startOfDay, endOfDay, addDays } from 'date-fns'
import { listCalendars, listEvents, toUnifiedEvent } from '@/api/calendar'
import { useAuthStore } from '@/store/authStore'
import type { UnifiedEvent } from '@/types/calendar'
import type { AccountSlot } from '@/types/auth'

async function fetchEventsForSlot(slot: AccountSlot, from: Date, to: Date): Promise<UnifiedEvent[]> {
  const calendars = await listCalendars(slot)
  const selectedCalendars = calendars.filter((c) => c.selected !== false)

  const allEvents = await Promise.all(
    selectedCalendars.map(async (cal) => {
      const raw = await listEvents(slot, cal.id, from, to)
      return raw.map((e) => toUnifiedEvent(e, slot, cal.id, cal.summary, cal.backgroundColor))
    }),
  )

  return allEvents.flat().filter((e) => e.status !== 'cancelled')
}

export function useCalendarEvents(daysAhead = 7) {
  const { accounts } = useAuthStore()
  const from = startOfDay(new Date())
  const to = endOfDay(addDays(from, daysAhead))

  const workQuery = useQuery({
    queryKey: ['calendar', 'work', from.toDateString(), daysAhead],
    queryFn: () => fetchEventsForSlot('work', from, to),
    enabled: Boolean(accounts.work),
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  })

  const personalQuery = useQuery({
    queryKey: ['calendar', 'personal', from.toDateString(), daysAhead],
    queryFn: () => fetchEventsForSlot('personal', from, to),
    enabled: Boolean(accounts.personal),
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  })

  const allEvents: UnifiedEvent[] = [
    ...(workQuery.data ?? []),
    ...(personalQuery.data ?? []),
  ].sort((a, b) => a.startTime.getTime() - b.startTime.getTime())

  return {
    events: allEvents,
    isLoading: workQuery.isLoading || personalQuery.isLoading,
    isError: workQuery.isError || personalQuery.isError,
    workError: workQuery.error,
    personalError: personalQuery.error,
  }
}

export function useTodayEvents() {
  const { events, isLoading, isError } = useCalendarEvents(1)
  const today = startOfDay(new Date())
  const todayEvents = events.filter((e) => {
    const eventDay = startOfDay(e.startTime)
    return eventDay.getTime() === today.getTime()
  })
  return { events: todayEvents, isLoading, isError }
}
