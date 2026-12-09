import { createContext, useContext, useMemo } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { notificationApi } from '@/services/notification.api'
import { useAuth } from '@/hooks/useAuth'

const NotificationContext = createContext(null)

export function NotificationProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const queryClient = useQueryClient()

  const {
    data,
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ['notifications-live'],
    queryFn: async () => {
      const res = await notificationApi.list({ limit: 50 })
      return res.data.data
    },
    enabled: isAuthenticated,
    refetchInterval: 10000,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
    staleTime: 10000,
  })

  const notifications = data?.data || []
  const unreadCount = data?.unreadCount || 0

 
  const refresh = () => {
    refetch()
    queryClient.invalidateQueries({ queryKey: ['notifications'] })
  }

  const value = useMemo(
    () => ({
      notifications,
      unreadCount,
      isLoading,
      isFetching,
      refresh,
    }),
    [notifications, unreadCount, isLoading, isFetching]
  )

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const ctx = useContext(NotificationContext)
  if (!ctx) {
    throw new Error(
      'useNotifications must be used within NotificationProvider'
    )
  }
  return ctx
}