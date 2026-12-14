import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

import { fetchCurrentUser, type CurrentUser } from '@/features/auth/api'

const DEMO_USER: CurrentUser = {
  id: 'demo-user',
  name: 'Amélia Mucavele',
  email: 'amelia@exemplo.co.mz',
  role: 'user',
}

export function useCurrentUser() {
  const [isLocalDemo, setIsLocalDemo] = useState(false)

  useEffect(() => {
    setIsLocalDemo(import.meta.env.DEV && ['localhost', '127.0.0.1'].includes(window.location.hostname))
  }, [])

  return useQuery({
    queryKey: ['auth', 'current-user', isLocalDemo ? 'demo' : 'live'],
    queryFn: async () => {
      try {
        return await fetchCurrentUser()
      } catch (error) {
        if (isLocalDemo && error instanceof TypeError) return DEMO_USER
        throw error
      }
    },
    retry: false,
  })
}
