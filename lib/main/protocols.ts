import { protocol, net } from 'electron'
import { createReadStream, existsSync, statSync } from 'fs'
import { extname, join, resolve } from 'path'
import { Readable } from 'stream'
import { pathToFileURL } from 'url'

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'denoiser-media',
    privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true },
  },
])

const mediaFiles = new Map<string, string>()

export function registerResourcesProtocol() {
  protocol.handle('res', async (request) => {
    try {
      const url = new URL(request.url)
      // Combine hostname and pathname to get the full path
      const fullPath = join(url.hostname, url.pathname.slice(1))
      const filePath = join(__dirname, '../../resources', fullPath)
      return net.fetch(pathToFileURL(filePath).toString())
    } catch (error) {
      console.error('Protocol error:', error)
      return new Response('Resource not found', { status: 404 })
    }
  })
}

export function registerMediaProtocol() {
  protocol.handle('denoiser-media', async (request) => {
    const url = new URL(request.url)
    const filePath = mediaFiles.get(url.hostname)
    if (!filePath || !existsSync(filePath)) {
      return new Response('Not found', { status: 404 })
    }

    const fileStat = statSync(filePath)
    const contentType = mimeType(filePath)
    const range = request.headers.get('range')

    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim())
      if (!match) {
        return new Response('Range not satisfiable', {
          status: 416,
          headers: { 'Content-Range': `bytes */${fileStat.size}` },
        })
      }

      const start = match[1] === '' ? 0 : Number(match[1])
      const end = match[2] === '' ? fileStat.size - 1 : Number(match[2])
      if (!Number.isFinite(start) || !Number.isFinite(end) || start >= fileStat.size || start > end) {
        return new Response('Range not satisfiable', {
          status: 416,
          headers: { 'Content-Range': `bytes */${fileStat.size}` },
        })
      }

      const safeEnd = Math.min(end, fileStat.size - 1)
      return new Response(Readable.toWeb(createReadStream(filePath, { start, end: safeEnd })) as BodyInit, {
        status: 206,
        headers: {
          'Content-Type': contentType,
          'Content-Length': String(safeEnd - start + 1),
          'Content-Range': `bytes ${start}-${safeEnd}/${fileStat.size}`,
          'Accept-Ranges': 'bytes',
        },
      })
    }

    return new Response(Readable.toWeb(createReadStream(filePath)) as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Length': String(fileStat.size),
        'Accept-Ranges': 'bytes',
      },
    })
  })
}

export function registerMediaFile(token: string, filePath: string) {
  mediaFiles.set(token, resolve(filePath))
}

function mimeType(filePath: string): string {
  switch (extname(filePath).toLowerCase()) {
    case '.mp4':
    case '.m4v':
      return 'video/mp4'
    case '.mov':
      return 'video/quicktime'
    case '.webm':
      return 'video/webm'
    case '.mkv':
      return 'video/x-matroska'
    case '.avi':
      return 'video/x-msvideo'
    case '.mp3':
      return 'audio/mpeg'
    case '.wav':
      return 'audio/wav'
    case '.m4a':
      return 'audio/mp4'
    case '.aac':
      return 'audio/aac'
    case '.ogg':
    case '.oga':
      return 'audio/ogg'
    default:
      return 'application/octet-stream'
  }
}
