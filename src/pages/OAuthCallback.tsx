import { useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { exchangeCode } from '@/auth/OAuthManager'
import { useAuthStore } from '@/store/authStore'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'

export function OAuthCallback() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { setAccount } = useAuthStore()
  const ran = useRef(false)

  useEffect(() => {
    if (ran.current) return
    ran.current = true

    const code = params.get('code')
    const error = params.get('error')

    if (error || !code) {
      void navigate('/setup?error=oauth_failed')
      return
    }

    exchangeCode(code)
      .then((tokens) => {
        setAccount(tokens.slot, tokens)
        void navigate('/')
      })
      .catch(() => {
        void navigate('/setup?error=exchange_failed')
      })
  }, [params, navigate, setAccount])

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4">
      <LoadingSpinner size="lg" />
      <p className="text-neutral-500 text-sm">Connecting your account...</p>
    </div>
  )
}
