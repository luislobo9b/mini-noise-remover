import { parseBlob } from 'music-metadata'

const VIDEO_EXTENSIONS = ['mp4', 'mov', 'avi', 'mkv']

export interface ThumbnailResult {
  url: string
  source: 'embedded' | 'video-frame'
  format: string
}

function extensionOf(file: File): string {
  const dot = file.name.lastIndexOf('.')
  return dot === -1 ? '' : file.name.slice(dot + 1).toLowerCase()
}

function timeout(ms: number): Promise<never> {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new Error(`Timeout após ${ms}ms`)), ms)
  })
}

async function extractEmbeddedThumbnail(file: File): Promise<ThumbnailResult | null> {
  try {
    console.log('[thumbnail] lendo metadados incorporados:', file.name)
    const metadata = await parseBlob(file)
    const picture = metadata.common.picture?.[0]
    console.log('[thumbnail] picture encontrado?', !!picture, 'para', file.name)
    if (!picture) return null
    const pictureData = picture.data as unknown as BlobPart
    const blob = new Blob([pictureData], { type: picture.format })
    const url = URL.createObjectURL(blob)
    return { url, source: 'embedded', format: picture.format }
  } catch (err) {
    console.warn('[thumbnail] embedded falhou para', file.name, err)
    return null
  }
}

async function extractVideoFrame(file: File): Promise<ThumbnailResult | null> {
  const url = URL.createObjectURL(file)
  const video = document.createElement('video')

  video.muted = true
  video.preload = 'auto'
  video.playsInline = true
  video.src = url

  try {
    await Promise.race([
      new Promise<void>((resolve, reject) => {
        video.onloadedmetadata = () => resolve()
        video.onloadeddata = () => resolve()
        video.onerror = () => reject(new Error('Falha ao carregar metadados do vídeo'))
      }),
      timeout(15000),
    ])

    console.log(
      '[thumbnail] vídeo carregado:',
      file.name,
      'duracao=',
      video.duration,
      'largura=',
      video.videoWidth,
      'altura=',
      video.videoHeight
    )

    if (!video.duration || video.duration <= 0 || !isFinite(video.duration)) {
      console.warn('[thumbnail] vídeo sem duração válida:', file.name, video.duration)
      return null
    }

    // Tenta múltiplos pontos de tempo até conseguir um frame válido
    const candidates = [0.1, Math.min(1, video.duration / 2), Math.min(2, video.duration * 0.25)]

    for (const target of candidates) {
      if (target > video.duration) continue

      video.currentTime = target

      await Promise.race([
        new Promise<void>((resolve, reject) => {
          video.onseeked = () => resolve()
          video.onerror = () => reject(new Error('Falha ao buscar frame do vídeo'))
        }),
        timeout(15000),
      ])

      if (video.videoWidth > 0 && video.videoHeight > 0) {
        const canvas = document.createElement('canvas')
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight

        const context = canvas.getContext('2d')
        if (!context) return null

        context.drawImage(video, 0, 0, canvas.width, canvas.height)

        const blob = await new Promise<Blob | null>((resolve) => {
          canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.85)
        })

        if (blob) {
          const thumbUrl = URL.createObjectURL(blob)
          console.log('[thumbnail] frame capturado em', target, 's para', file.name)
          return { url: thumbUrl, source: 'video-frame', format: 'image/jpeg' }
        }
      }
    }

    console.warn('[thumbnail] nenhum frame válido capturado para', file.name)
    return null
  } catch (err) {
    console.warn('[thumbnail] vídeo-frame falhou para', file.name, err)
    return null
  } finally {
    video.pause()
    video.removeAttribute('src')
    video.load()
    URL.revokeObjectURL(url)
  }
}

export async function extractThumbnail(file: File): Promise<ThumbnailResult | null> {
  const extension = extensionOf(file)

  const embedded = await extractEmbeddedThumbnail(file)
  if (embedded) return embedded

  if (VIDEO_EXTENSIONS.includes(extension)) {
    return await extractVideoFrame(file)
  }

  return null
}
