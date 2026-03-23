import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listTaskLists, listTasks, createTask, completeTask, deleteTask } from '@/api/tasks'
import { useAuthStore } from '@/store/authStore'
import type { AccountSlot } from '@/types/auth'
import type { Task, NewTask } from '@/types/tasks'

export function useTaskLists(slot: AccountSlot) {
  const { accounts } = useAuthStore()
  return useQuery({
    queryKey: ['taskLists', slot],
    queryFn: () => listTaskLists(slot),
    enabled: Boolean(accounts[slot]),
    staleTime: 10 * 60 * 1000,
  })
}

export function useTasks(slot: AccountSlot, taskListId: string, taskListTitle: string) {
  const { accounts } = useAuthStore()
  return useQuery({
    queryKey: ['tasks', slot, taskListId],
    queryFn: () => listTasks(slot, taskListId, taskListTitle),
    enabled: Boolean(accounts[slot]) && Boolean(taskListId),
    staleTime: 30 * 1000,
  })
}

export function useAllTasks() {
  const { accounts } = useAuthStore()
  const queryClient = useQueryClient()

  const workListsQuery = useQuery({
    queryKey: ['taskLists', 'work'],
    queryFn: () => listTaskLists('work'),
    enabled: Boolean(accounts.work),
    staleTime: 10 * 60 * 1000,
  })

  const personalListsQuery = useQuery({
    queryKey: ['taskLists', 'personal'],
    queryFn: () => listTaskLists('personal'),
    enabled: Boolean(accounts.personal),
    staleTime: 10 * 60 * 1000,
  })

  const allLists = [
    ...(workListsQuery.data ?? []),
    ...(personalListsQuery.data ?? []),
  ]

  const taskQueries = useQuery({
    queryKey: ['allTasks', allLists.map((l) => l.id).join(',')],
    queryFn: async () => {
      const results = await Promise.all(
        allLists.map((l) => listTasks(l.slot, l.id, l.title)),
      )
      return results.flat()
    },
    enabled: allLists.length > 0,
    staleTime: 30 * 1000,
  })

  return {
    tasks: (taskQueries.data ?? []).sort((a, b) => {
      if (a.due && b.due) return a.due.getTime() - b.due.getTime()
      if (a.due) return -1
      if (b.due) return 1
      return 0
    }),
    taskLists: allLists,
    isLoading: workListsQuery.isLoading || personalListsQuery.isLoading || taskQueries.isLoading,
    isError: taskQueries.isError,
  }

  void queryClient
}

export function useCreateTask(slot: AccountSlot, taskListId: string, taskListTitle: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (task: NewTask) => createTask(slot, taskListId, taskListTitle, task),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['tasks', slot, taskListId] })
      void queryClient.invalidateQueries({ queryKey: ['allTasks'] })
    },
  })
}

export function useCompleteTask(slot: AccountSlot, taskListId: string, taskListTitle: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (taskId: string) => completeTask(slot, taskListId, taskId, taskListTitle),
    onMutate: async (taskId) => {
      await queryClient.cancelQueries({ queryKey: ['tasks', slot, taskListId] })
      const prev = queryClient.getQueryData<Task[]>(['tasks', slot, taskListId])
      queryClient.setQueryData<Task[]>(['tasks', slot, taskListId], (old) =>
        old?.map((t) => (t.id.endsWith(taskId) ? { ...t, completed: true } : t)),
      )
      return { prev }
    },
    onError: (_err, _id, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(['tasks', slot, taskListId], ctx.prev)
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['tasks', slot, taskListId] })
      void queryClient.invalidateQueries({ queryKey: ['allTasks'] })
    },
  })
}

export function useDeleteTask(slot: AccountSlot, taskListId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (taskId: string) => deleteTask(slot, taskListId, taskId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['tasks', slot, taskListId] })
      void queryClient.invalidateQueries({ queryKey: ['allTasks'] })
    },
  })
}
