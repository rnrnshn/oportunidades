import { useEffect, useId, useRef, useState } from 'react'
import { X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { AuthDialog } from '@/features/auth/AuthDialog'
import type { Mentor } from '@/features/public/mentorship/api'
import { MentorRequestContent } from '@/features/public/mentorship/components/MentorRequestContent'
import { useMentorRequest } from '@/features/public/mentorship/hooks/use-mentor-request'
import type { SignInMode } from '@/lib/auth-store'

export function MentorRequestDialog({
  mentor, preferredSlot, onClose,
}: {
  mentor: Mentor
  preferredSlot?: string
  onClose: () => void
}) {
  const titleId = useId()
  const [authMode, setAuthMode] = useState<SignInMode | null>(null)
  const request = useMentorRequest(mentor, preferredSlot)
  const titleRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (request.isSuccess) titleRef.current?.focus()
  }, [request.isSuccess])

  return (
    <>
      <Dialog open={!authMode} onOpenChange={(open) => { if (!open && !request.isPending) onClose() }}>
        <DialogContent ariaLabelledby={titleId} className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-5 sm:max-w-lg sm:p-7">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={request.isPending}
            onClick={onClose}
            aria-label="Fechar pedido de sessão"
            className="absolute top-3 right-3 size-11 text-brand"
          >
            <X aria-hidden="true" />
          </Button>
          <h2 id={titleId} ref={titleRef} tabIndex={-1} className="mb-5 pr-12 text-xl font-bold text-navy">
            {request.isSuccess ? 'Pedido enviado' : `Pedir mentoria a ${mentor.name}`}
          </h2>
          <MentorRequestContent mentor={mentor} request={request} onSignIn={() => setAuthMode('login')} onDone={onClose} />
        </DialogContent>
      </Dialog>
      <AuthDialog mode={authMode} open={Boolean(authMode)} onOpenChange={(open) => { if (!open) setAuthMode(null) }} onSwitchMode={setAuthMode} />
    </>
  )
}
