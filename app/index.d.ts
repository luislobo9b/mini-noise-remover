/// <reference types="electron-vite/node" />

declare module '*.css' {
  const content: string
  export default content
}

declare module '*.png' {
  const content: string
  export default content
}

declare module '*.jpg' {
  const content: string
  export default content
}

declare module '*.jpeg' {
  const content: string
  export default content
}

declare module '*.svg' {
  const content: string
  export default content
}

declare module '*?raw' {
  const content: string
  export default content
}

declare module '*.web' {
  const content: string
  export default content
}

interface VideoApi {
  processVideo: (payload: {
    input: string
    output: string
    params: {
      vadThreshold: string
      vadGracePeriod: string
      retroactiveVadGracePeriod: string
    }
  }) => Promise<{ success: boolean; output?: string; previewUrl?: string; error?: string }>
  openFileDialog: () => Promise<string[] | null>
  checkMelt: () => Promise<{ available: boolean; path: string }>
  onProcessProgress: (callback: (percent: number) => void) => () => void
  saveResult: (outputPath: string) => Promise<{
    success: boolean
    canceled?: boolean
    path?: string
    error?: string
  }>
  resolveOutputPath: (payload: { input: string; vadThreshold: string }) => Promise<string>
  cancelProcess: () => Promise<{ success: boolean }>
  showInFolder: (filePath: string) => Promise<{ success: boolean; error?: string }>
  openPath: (filePath: string) => Promise<{ success: boolean; error?: string }>
  getPathsForFiles: (files: File[]) => string[]
  readFileAsBlob: (path: string) => Promise<Uint8Array | null>
  /** Notifica quando o fechamento da janela está pendente por causa de um processo em andamento. */
  onClosePending: (callback: () => void) => () => void
  /** Libera o fechamento da janela e a fecha (usado após o usuário confirmar a saída). */
  confirmClose: () => Promise<{ success: boolean }>
}

declare interface Window {
  videoApi?: VideoApi
}
