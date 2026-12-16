import { useQuery } from '@tanstack/react-query'

import { fetchCurrentUser, type CurrentUser } from '@/features/auth/api'

const DEMO_USER: CurrentUser = {
  id: 'demo-user',
  name: 'Amélia Mucavele',
  email: 'amelia@exemplo.co.mz',
  role: 'user',
}

export function useCurrentUser() {
  return useQuery({
    queryKey: ['auth', 'current-user'],
    queryFn: async () => {
      try {
        return await fetchCurrentUser()
      } catch (error) {
        if (
          import.meta.env.DEV &&
          typeof window !== 'undefined' &&
          ['localhost', '127.0.0.1'].includes(window.location.hostname) &&
          error instanceof TypeError
        ) return DEMO_USER
        throw error
      }
    },
    retry: false,
  })
}
