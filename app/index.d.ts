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
  getPathsForFiles: (files: File[]) => string[]
}

declare interface Window {
  videoApi?: VideoApi
}
