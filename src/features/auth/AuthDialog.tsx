import { lazy, Suspense, useState } from 'react'

import { Dialog, DialogContent } from '@/components/ui/dialog'

const LoginCard = lazy(() => import('./components/LoginCard').then(({ LoginCard }) => ({ default: LoginCard })))
const PasswordResetFlow = lazy(() => import('./components/PasswordResetFlow').then(({ PasswordResetFlow }) => ({ default: PasswordResetFlow })))
const SignupCard = lazy(() => import('./components/SignupCard').then(({ SignupCard }) => ({ default: SignupCard })))

type AuthDialogProps = {
  mode: 'login' | 'signup' | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSwitchMode?: (mode: 'login' | 'signup') => void
}

export function AuthDialog({
  mode,
  open,
  onOpenChange,
  onSwitchMode,
}: AuthDialogProps) {
  // Keep the last form on screen while the dialog plays its exit animation.
  const [lastMode, setLastMode] = useState(mode)
  const [showPasswordReset, setShowPasswordReset] = useState(false)
  if (mode && mode !== lastMode) setLastMode(mode)
  const shownMode = mode ?? lastMode
  if (!shownMode) return null

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) setShowPasswordReset(false)
    onOpenChange(nextOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        ariaLabel={showPasswordReset ? 'Recuperar palavra-passe' : shownMode === 'login' ? 'Entrar' : 'Criar conta'}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-0"
      >
        <Suspense fallback={<p role="status" className="p-6 text-sm text-navy">A carregar formulário…</p>}>
          {showPasswordReset ? (
            <div className="rounded-[20px] bg-white p-6 shadow-2xl">
              <PasswordResetFlow onBack={() => setShowPasswordReset(false)} onClose={() => handleOpenChange(false)} />
            </div>
          ) : shownMode === 'login' ? (
            <LoginCard
              onClose={() => handleOpenChange(false)}
              onSwitchMode={(m) => onSwitchMode?.(m)}
              onForgotPassword={() => setShowPasswordReset(true)}
            />
          ) : (
            <SignupCard
              onClose={() => handleOpenChange(false)}
              onSwitchMode={(m) => onSwitchMode?.(m)}
            />
          )}
        </Suspense>
      </DialogContent>
    </Dialog>
  )
}
