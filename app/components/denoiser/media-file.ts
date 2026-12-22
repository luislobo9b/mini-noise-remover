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
