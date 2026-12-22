export const ALLOWED_EXTENSIONS = ['mp4', 'mp3', 'wav', 'mov', 'avi', 'mkv']

export function getFileExtension(path: string): string {
  const lastDot = path.lastIndexOf('.')
  const lastSep = Math.max(path.lastIndexOf('/'), path.lastIndexOf('\\'))
  if (lastDot === -1 || lastDot < lastSep) return ''
  return path.slice(lastDot + 1).toLowerCase()
}

export function isAllowedMediaFile(path: string): boolean {
  return ALLOWED_EXTENSIONS.includes(getFileExtension(path))
}

export function filterAllowedMediaFiles(paths: string[]): string[] {
  return paths.filter(isAllowedMediaFile)
}

export interface MediaFileItem {
  path: string
  file: File | null
}

export function getAllowedMediaItems(files: File[], paths?: string[]): MediaFileItem[] {
  const resolved =
    paths && paths.length > 0
      ? paths
      : typeof window !== 'undefined'
        ? (window.videoApi?.getPathsForFiles?.(files) ?? [])
        : []
  const items: MediaFileItem[] = []
  files.forEach((file, index) => {
    const path = resolved[index]
    if (path && isAllowedMediaFile(path)) {
      items.push({ path, file })
    }
  })
  return items
}
