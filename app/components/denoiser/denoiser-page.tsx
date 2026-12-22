'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, AlertDescription } from '@/app/components/ui/alert'
import { DropZone } from './drop-zone'
import { ParameterInputs } from './parameter-inputs'
import { ProcessSection } from './process-section'
import { CloseConfirmationDialog } from './close-confirmation-dialog'
import { Separator } from '@/app/components/ui/separator'
import { MediaFileItem } from './media-file'
import { extractThumbnail } from '@/app/lib/thumbnail'

interface DenoiseParams {
  vadThreshold: number
  vadGracePeriod: number
  retroactiveVadGracePeriod: number
}

export function DenoiserPage() {
  const { t } = useTranslation()
  const [selectedFiles, setSelectedFiles] = useState<string[]>([])
  const [thumbnailUrls, setThumbnailUrls] = useState<Map<string, string>>(new Map())
  const thumbnailUrlsRef = useRef(thumbnailUrls)
  thumbnailUrlsRef.current = thumbnailUrls
  const inFlightRef = useRef<Set<string>>(new Set())
  const [params, setParams] = useState<DenoiseParams>({
    vadThreshold: 49,
    vadGracePeriod: 500,
    retroactiveVadGracePeriod: 0,
  })
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const progressRef = useRef({ index: 0, total: 0 })
  const cancelledRef = useRef(false)
  const [status, setStatus] = useState(t('denoiser.status.select'))
  const [meltAvailable, setMeltAvailable] = useState<boolean | null>(null)

  const handleFileSelected = useCallback(
    (items: MediaFileItem[]) => {
      console.log('[denoiser] handleFileSelected:', items.map((i) => i.path))
      const newPaths = items.map((item) => item.path)
      setSelectedFiles((prev) => {
        const next = Array.from(new Set([...prev, ...newPaths]))
        setProgress(0)
        setStatus(
          next.length === 0
            ? t('denoiser.status.noFiles')
            : next.length === 1
              ? t('denoiser.status.oneFile')
              : t('denoiser.status.manyFiles', { count: next.length })
        )
        return next
      })
      items.forEach(({ path, file }) => {
        if (!file || thumbnailUrlsRef.current.has(path) || inFlightRef.current.has(path)) return
        inFlightRef.current.add(path)
        extractThumbnail(file).then((result) => {
          inFlightRef.current.delete(path)
          if (result) {
            console.log('[thumbnail] definida para', path, 'fonte=', result.source)
            setThumbnailUrls((prev) => {
              const next = new Map(prev)
              next.set(path, result.url)
              return next
            })
          } else {
            console.log('[thumbnail] nenhuma thumbnail para', path)
          }
        }).catch((err) => {
          inFlightRef.current.delete(path)
          console.error('[thumbnail] erro ao extrair', path, err)
        })
      })
    },
    [t]
  )

  const handleFileRemove = useCallback((path: string) => {
    const url = thumbnailUrls.get(path)
    if (url) URL.revokeObjectURL(url)
    setThumbnailUrls((prev) => {
      const next = new Map(prev)
      next.delete(path)
      return next
    })
    const next = selectedFiles.filter((p) => p !== path)
    setSelectedFiles(next)
    setStatus(
      next.length === 0
        ? t('denoiser.status.noFiles')
        : next.length === 1
          ? t('denoiser.status.oneFile')
          : t('denoiser.status.manyFiles', { count: next.length })
    )
  }, [selectedFiles, thumbnailUrls, t])

  const handleParamsChange = useCallback((next: DenoiseParams) => {
    setParams(next)
  }, [])

  const handleProcess = useCallback(async () => {
    if (selectedFiles.length === 0 || processing || !window.videoApi) return

    setProcessing(true)
    setProgress(0)
    setStatus(t('denoiser.status.processing'))
    cancelledRef.current = false
    progressRef.current.total = selectedFiles.length
    try {
      for (let i = 0; i < selectedFiles.length; i++) {
        if (cancelledRef.current) {
          setStatus(t('denoiser.status.cancelled'))
          return
        }
        progressRef.current.index = i
        setProgress((i / selectedFiles.length) * 100)
        const input = selectedFiles[i]
        setStatus(t('denoiser.status.processingFile', { current: i + 1, total: selectedFiles.length }))
        const output = await window.videoApi.resolveOutputPath({
          input,
          vadThreshold: String(params.vadThreshold),
        })
        if (cancelledRef.current) {
          setStatus(t('denoiser.status.cancelled'))
          return
        }
        const result = await window.videoApi.processVideo({
          input,
          output,
          params: {
            vadThreshold: String(params.vadThreshold),
            vadGracePeriod: String(params.vadGracePeriod),
            retroactiveVadGracePeriod: String(params.retroactiveVadGracePeriod),
          },
        })
        if (cancelledRef.current) {
          setStatus(t('denoiser.status.cancelled'))
          return
        }
        if (!result.success) {
          throw new Error(result.error ?? t('denoiser.status.failed'))
        }
        setProgress(((i + 1) / selectedFiles.length) * 100)
      }
      if (!cancelledRef.current) setStatus(t('denoiser.status.completed', { count: selectedFiles.length }))
    } catch (err: any) {
      if (cancelledRef.current) {
        setStatus(t('denoiser.status.cancelled'))
        return
      }
      console.error('[process-video] erro:', err)
      const errorMsg = err?.error || err?.message || String(err)
      setStatus(t('denoiser.status.error', { msg: errorMsg }))
    } finally {
      setProcessing(false)
      progressRef.current.total = 0
      cancelledRef.current = false
    }
  }, [selectedFiles, processing, params, t])

  const handleCancel = useCallback(() => {
    cancelledRef.current = true
    if (window.videoApi?.cancelProcess) window.videoApi.cancelProcess()
    setStatus(t('denoiser.status.canceling'))
  }, [t])

  // Aviso ao fechar com processos em andamento.
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (processing) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [processing])
  useEffect(() => {
    if (!window.videoApi?.checkMelt) return
    window.videoApi.checkMelt().then((r) => setMeltAvailable(r.available))
  }, [])

  // Libera as URLs de thumbnail apenas ao desmontar o componente.
  useEffect(() => {
    return () => {
      thumbnailUrls.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [])

  // Recebe o progresso do melt e o converte em progresso global do lote.
  useEffect(() => {
    if (!window.videoApi?.onProcessProgress) return
    return window.videoApi.onProcessProgress((percent) => {
      const { index, total } = progressRef.current
      setProgress(total > 0 ? ((index + percent / 100) / total) * 100 : percent)
    })
  }, [])

  const disabled = selectedFiles.length === 0 || !meltAvailable

  return (
    <div className="space-y-6 p-6">
      {meltAvailable === false && (
        <Alert variant="destructive">
          <AlertDescription>{t('denoiser.meltMissing')}</AlertDescription>
        </Alert>
      )}
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold tracking-tight">{t('denoiser.title')}</h1>
        <DropZone
          onFileSelected={handleFileSelected}
          onFileRemove={handleFileRemove}
          selectedFiles={selectedFiles}
          thumbnailUrls={thumbnailUrls}
          disabled={processing}
        />
        <Separator orientation="horizontal" className="w-full" />
        <ParameterInputs params={params} onParamsChange={handleParamsChange} disabled={processing} />
        <Separator orientation="horizontal" className="w-full" />
        <ProcessSection
          onProcess={handleProcess}
          onCancel={handleCancel}
          processing={processing}
          progress={progress}
          status={status}
          disabled={disabled}
        />
      </div>
      <CloseConfirmationDialog />
    </div>
  )
}
