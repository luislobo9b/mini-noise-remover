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

type DenoiserStatus = { key: string; params?: Record<string, unknown> }

function formatEta(ms: number): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  if (hours > 0) return `${hours}h ${minutes}m`
  if (minutes > 0) return `${minutes}m ${seconds}s`
  return `${seconds}s`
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
  const [eta, setEta] = useState<string | null>(null)
  const progressRef = useRef({ index: 0, total: 0 })
  const progressStartRef = useRef<number | null>(null)
  const cancelledRef = useRef(false)
  const [status, setStatus] = useState<DenoiserStatus>({ key: 'denoiser.status.select' })
  const [lastOutputs, setLastOutputs] = useState<string[]>([])
  const statusText = status.params ? t(status.key, status.params) : t(status.key)
  const [meltAvailable, setMeltAvailable] = useState<boolean | null>(null)

  const selectedStatus = useCallback(
    (count: number): DenoiserStatus =>
      count === 0
        ? { key: 'denoiser.status.noFiles' }
        : count === 1
          ? { key: 'denoiser.status.oneFile' }
          : { key: 'denoiser.status.manyFiles', params: { count } },
    []
  )

  const handleFileSelected = useCallback(
    (items: MediaFileItem[]) => {
      console.log(
        '[denoiser] handleFileSelected:',
        items.map((i) => i.path)
      )
      const newPaths = items.map((item) => item.path)
      const nextFiles = Array.from(new Set([...selectedFiles, ...newPaths]))
      setSelectedFiles(nextFiles)
      setProgress(0)
      setEta(null)
      setLastOutputs([])
      progressStartRef.current = null
      setStatus(selectedStatus(nextFiles.length))
      items.forEach(({ path, file }) => {
        if (!file || thumbnailUrlsRef.current.has(path) || inFlightRef.current.has(path)) return
        inFlightRef.current.add(path)
        extractThumbnail(file)
          .then((result) => {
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
          })
          .catch((err) => {
            inFlightRef.current.delete(path)
            console.error('[thumbnail] erro ao extrair', path, err)
          })
      })
    },
    [selectedFiles, selectedStatus]
  )

  const handleFileRemove = useCallback(
    (path: string) => {
      const url = thumbnailUrls.get(path)
      if (url) URL.revokeObjectURL(url)
      setThumbnailUrls((prev) => {
        const next = new Map(prev)
        next.delete(path)
        return next
      })
      const next = selectedFiles.filter((p) => p !== path)
      setSelectedFiles(next)
      setLastOutputs([])
      setStatus(selectedStatus(next.length))
    },
    [selectedFiles, thumbnailUrls, selectedStatus]
  )

  const handleParamsChange = useCallback((next: DenoiseParams) => {
    setParams(next)
  }, [])

  const handleProcess = useCallback(async () => {
    if (selectedFiles.length === 0 || processing || !window.videoApi) return

    setProcessing(true)
    setProgress(0)
    setEta(null)
    setLastOutputs([])
    progressStartRef.current = null
    setStatus({ key: 'denoiser.status.processing' })
    cancelledRef.current = false
    progressRef.current.total = selectedFiles.length
    const outputs: string[] = []
    try {
      for (let i = 0; i < selectedFiles.length; i++) {
        if (cancelledRef.current) {
          setStatus(selectedStatus(selectedFiles.length))
          return
        }
        progressRef.current.index = i
        setProgress((i / selectedFiles.length) * 100)
        const input = selectedFiles[i]
        setStatus({
          key: 'denoiser.status.processingFile',
          params: { current: i + 1, total: selectedFiles.length },
        })
        const output = await window.videoApi.resolveOutputPath({
          input,
          vadThreshold: String(Math.min(99, params.vadThreshold)),
        })
        if (cancelledRef.current) {
          setStatus(selectedStatus(selectedFiles.length))
          return
        }
        const result = await window.videoApi.processVideo({
          input,
          output,
          params: {
            vadThreshold: String(Math.min(99, params.vadThreshold)),
            vadGracePeriod: String(params.vadGracePeriod),
            retroactiveVadGracePeriod: String(params.retroactiveVadGracePeriod),
          },
        })
        if (cancelledRef.current) {
          setStatus(selectedStatus(selectedFiles.length))
          return
        }
        if (!result.success) {
          setStatus(
            result.error
              ? { key: 'denoiser.status.error', params: { msg: result.error } }
              : { key: 'denoiser.status.failed' }
          )
          return
        }
        if (result.output) outputs.push(result.output)
        setProgress(((i + 1) / selectedFiles.length) * 100)
      }
      if (!cancelledRef.current) {
        setLastOutputs(outputs)
        setStatus({ key: 'denoiser.status.completed', params: { count: outputs.length } })
      }
    } catch (err: any) {
      if (cancelledRef.current) {
        setStatus(selectedStatus(selectedFiles.length))
        return
      }
      console.error('[process-video] erro:', err)
      const errorMsg = err?.error || err?.message || String(err)
      setStatus({ key: 'denoiser.status.error', params: { msg: errorMsg } })
    } finally {
      setProcessing(false)
      progressRef.current.total = 0
      progressStartRef.current = null
      setEta(null)
      cancelledRef.current = false
    }
  }, [selectedFiles, processing, params, selectedStatus])

  const handleCancel = useCallback(() => {
    cancelledRef.current = true
    if (window.videoApi?.cancelProcess) window.videoApi.cancelProcess()
    progressStartRef.current = null
    setEta(null)
    setStatus({ key: 'denoiser.status.canceling' })
  }, [])

  const handleOpenFolder = useCallback(async () => {
    const target = lastOutputs[0]
    if (!target || !window.videoApi?.showInFolder) return
    await window.videoApi.showInFolder(target)
  }, [lastOutputs])

  const handleOpenFile = useCallback(async () => {
    const target = lastOutputs[0]
    if (!target || !window.videoApi?.openPath) return
    await window.videoApi.openPath(target)
  }, [lastOutputs])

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
      const overall = total > 0 ? ((index + percent / 100) / total) * 100 : percent
      setProgress(overall)

      if (overall <= 0 || overall >= 100) {
        setEta(null)
        return
      }
      if (progressStartRef.current === null) progressStartRef.current = Date.now()
      const elapsed = Date.now() - progressStartRef.current
      if (elapsed < 1500 || overall < 1) return
      const remainingMs = (elapsed * (100 - overall)) / overall
      setEta(formatEta(remainingMs))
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
          onOpenFolder={handleOpenFolder}
          onOpenFile={handleOpenFile}
          processing={processing}
          progress={progress}
          eta={eta}
          status={statusText}
          disabled={disabled}
          completed={lastOutputs.length > 0}
          completedSingle={lastOutputs.length === 1}
        />
      </div>
      <CloseConfirmationDialog />
    </div>
  )
}
