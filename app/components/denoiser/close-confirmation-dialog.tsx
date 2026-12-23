'use client'

import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/app/components/ui/dialog'
import { Button } from '@/app/components/ui/button'

/**
 * Modal de confirmação de fechamento (substitui o dialog.showMessageBoxSync nativo do Windows).
 * É aberto pelo processo principal via IPC `close-pending` quando há um processamento em andamento
 * e o usuário tenta fechar a janela.
 */
export function CloseConfirmationDialog() {
  const { t } = useTranslation()
  const [open, setOpen] = useState<boolean>(false)

  useEffect(() => {
    const onClosePending = () => setOpen(true)
    const unsub = window.videoApi?.onClosePending?.(onClosePending)
    return () => unsub?.()
  }, [])

  const handleStay = useCallback(() => setOpen(false), [])

  const handleExit = useCallback(async () => {
    setOpen(false)
    await window.videoApi?.cancelProcess?.()
    await window.videoApi?.confirmClose?.()
  }, [])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('dialog.close.title')}</DialogTitle>
          <DialogDescription>{t('dialog.close.description')}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button onClick={handleStay}>{t('dialog.close.stay')}</Button>
          <Button variant="destructive" onClick={handleExit}>
            {t('dialog.close.exit')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
