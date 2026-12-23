import { app, BrowserWindow, ipcMain, dialog, shell } from 'electron'
import { electronApp, optimizer } from '@electron-toolkit/utils'
import { openAppWindow } from './app'
import { setProcessingActive } from './app'
import { setCloseConfirmed } from './app'
import { registerResourcesProtocol } from './protocols'
import { spawn, type ChildProcess } from 'child_process'
import { join, resolve as pathResolve } from 'path'
import { copyFileSync, existsSync, unlinkSync, rmSync, mkdtempSync } from 'fs'
import { readFile as readFileAsync } from 'fs/promises'
import { tmpdir } from 'os'
import { randomUUID } from 'crypto'
import { registerMediaProtocol, registerMediaFile } from './protocols'

interface DenoiseParams {
  vadThreshold: string
  vadGracePeriod: string
  retroactiveVadGracePeriod: string
}

// Caminhos onde o melt pode estar.
// Dev: <project>/resources/mlt (fonte no repo).
// Prod: <resourcesPath>/mlt (copiado por electron-builder extraResources).
function mltRoot(): string {
  if (app.isPackaged) {
    return join(process.resourcesPath, 'mlt')
  }
  return join(app.getAppPath(), 'resources', 'mlt')
}

function meltPaths(): string[] {
  const root = mltRoot()
  const candidates: string[] = []
  if (root) {
    candidates.push(join(root, 'bin', 'melt.exe'))
    candidates.push(join(root, 'bin', 'melt'))
  }
  candidates.push('melt')
  if (process.platform === 'win32') {
    candidates.push('C:\\Program Files\\mlt\\bin\\melt.exe')
    candidates.push('C:\\Program Files (x86)\\mlt\\bin\\melt.exe')
  } else {
    candidates.push('/usr/bin/melt')
    candidates.push('/usr/local/bin/melt')
  }
  return candidates
}

function ladspaPaths(): string[] {
  const root = mltRoot()
  const candidates: string[] = []
  if (root) {
    candidates.push(join(root, 'lib', 'ladspa'))
  }
  return candidates
}

function findMelt(): string {
  for (const candidate of meltPaths()) {
    if (existsSync(candidate)) {
      return candidate
    }
  }
  return 'melt'
}

function ladspaPath(): string {
  for (const candidate of ladspaPaths()) {
    if (existsSync(candidate)) {
      return candidate
    }
  }
  return ladspaPaths()[0] ?? ''
}

function serializeError(err: unknown): string {
  if (err instanceof Error) {
    return `${err.name}: ${err.message}\n${err.stack ?? ''}`
  }
  if (typeof err === 'object' && err !== null) {
    try {
      return JSON.stringify(err)
    } catch {
      return String(err)
    }
  }
  return String(err)
}

function isNonAscii(s: string): boolean {
  for (let i = 0; i < s.length; i++) {
    if (s.charCodeAt(i) > 127) return true
  }
  return false
}

function fileExt(filePath: string): string {
  const lastDot = filePath.lastIndexOf('.')
  const lastSep = Math.max(filePath.lastIndexOf('/'), filePath.lastIndexOf('\\'))
  return lastDot > lastSep ? filePath.slice(lastDot) : ''
}

const processedOutputs = new Set<string>()
let currentProc: ChildProcess | null = null
let currentOutput: string | null = null

ipcMain.handle(
  'process-video',
  async (event, { input, output, params }: { input: string; output: string; params: DenoiseParams }) => {
    const meltBin = findMelt()
    setProcessingActive(true)
    console.log(`[process-video] input=${input} output=${output} params=${JSON.stringify(params)}`)
    return new Promise<{ success: boolean; output?: string; previewUrl?: string; error?: string }>(
      (resolve) => {
        const tempDir = mkdtempSync(join(tmpdir(), 'denoiser-'))
        const useTemp = isNonAscii(input) || isNonAscii(output)
        const tempInput = useTemp ? join(tempDir, `${randomUUID()}${fileExt(input)}`) : input
        const tempOutput = useTemp ? join(tempDir, `${randomUUID()}${fileExt(output)}`) : output

        const sendProgress = (percent: number) => {
          if (!event.sender.isDestroyed()) {
            event.sender.send('process-progress', Math.max(0, Math.min(100, Math.round(percent))))
          }
        }

        const cleanup = () => {
          if (tempInput !== input) {
            try {
              unlinkSync(tempInput)
            } catch {
              /* ignorar falha de limpeza */
            }
          }
          if (tempOutput !== output) {
            try {
              unlinkSync(tempOutput)
            } catch {
              /* ignorar falha de limpeza */
            }
          }
          try {
            rmSync(tempDir, { recursive: true, force: true })
          } catch {
            /* ignorar falha de limpeza */
          }
        }

        // Se o caminho tiver caracteres não-ASCII (acentos), cria cópias temporárias sem acento
        // para evitar problemas de encoding no Windows com spawn()
        if (useTemp && tempInput !== input) {
          try {
            copyFileSync(input, tempInput)
          } catch (err) {
            cleanup()
            const msg = `Não foi possível ler o arquivo de entrada: ${serializeError(err)}`
            console.error('[process-video] copy input error:', msg)
            resolve({ success: false, error: msg })
            return
          }
        }

        const baseArgs = [
          '-progress2',
          '-filter',
          'ladspa.9354877',
          `2=${params.vadThreshold}`,
          `3=${params.vadGracePeriod}`,
          `4=${params.retroactiveVadGracePeriod}`,
          '-consumer',
          'avformat:' + tempOutput,
          tempInput,
        ]

        const proc = spawn(meltBin, baseArgs, {
          env: {
            ...process.env,
            LADSPA_PATH: ladspaPath(),
            MLT_PREFIX: mltRoot(),
          },
        })
        currentProc = proc
        currentOutput = output
        let errOutput = ''
        let stderrBuffer = ''
        const parseProgress = (text: string) => {
          const lines = text.split('\n')
          for (const line of lines) {
            const match = /Current Frame:\s+(\d+),\s*percentage:\s*(\d+)/.exec(line)
            if (match) sendProgress(Number(match[2]))
          }
        }
        proc.stderr.on('data', (d) => {
          const text = d.toString()
          errOutput += text
          stderrBuffer += text
          const lines = stderrBuffer.split('\n')
          stderrBuffer = lines.pop() ?? ''
          parseProgress(lines.join('\n'))
        })
        proc.on('error', (err) => {
          currentProc = null
          currentOutput = null
          setProcessingActive(false)
          cleanup()
          const msg = `Não foi possível executar o melt. Detalhe: ${serializeError(err)}`
          console.error('[process-video] spawn error:', msg)
          resolve({ success: false, error: msg })
        })
        proc.on('close', (code) => {
          currentProc = null
          currentOutput = null
          setProcessingActive(false)
          parseProgress(stderrBuffer)
          if (code !== 0) {
            try {
              unlinkSync(tempOutput)
            } catch {
              /* ignore */
            }
          }
          if (code === 0) {
            try {
              if (tempOutput !== output) {
                copyFileSync(tempOutput, output)
              }
              processedOutputs.add(pathResolve(output))
              const token = randomUUID()
              registerMediaFile(token, output)
              cleanup()
              console.log('[process-video] concluído com sucesso')
              resolve({ success: true, output, previewUrl: `denoiser-media://${token}` })
            } catch (err) {
              cleanup()
              const msg = `Não foi possível salvar o resultado: ${serializeError(err)}`
              console.error('[process-video] copy output error:', msg)
              resolve({ success: false, error: msg })
            }
          } else {
            cleanup()
            const msg = errOutput || `exit code ${code}`
            console.error('[process-video] melt falhou:', msg)
            resolve({ success: false, error: msg })
          }
        })
      }
    )
  }
)

ipcMain.handle('cancel-process', async () => {
  if (currentProc) {
    try {
      currentProc.kill()
    } catch {
      /* ignore */
    }
    if (currentOutput) {
      try {
        unlinkSync(currentOutput)
      } catch {
        /* ignore */
      }
    }
    currentProc = null
    currentOutput = null
    return { success: true }
  }
  return { success: false }
})

ipcMain.handle('confirm-close', async (event) => {
  setCloseConfirmed(true)
  const win = BrowserWindow.fromWebContents(event.sender)
  if (win && !win.isDestroyed()) win.close()
  return { success: true }
})

ipcMain.handle('save-result', async (_event, { outputPath }: { outputPath: string }) => {
  try {
    if (!processedOutputs.has(pathResolve(outputPath))) {
      return { success: false, error: 'Arquivo não reconhecido.' }
    }

    const result = await dialog.showSaveDialog({
      defaultPath: outputPath,
      filters: [{ name: 'Áudio/Vídeo', extensions: ['mp4', 'mp3', 'wav', 'mov', 'avi', 'mkv'] }],
      properties: ['showOverwriteConfirmation'],
    })

    if (result.canceled || !result.filePath) {
      return { canceled: true }
    }

    if (pathResolve(result.filePath) === pathResolve(outputPath)) {
      return { success: true, path: result.filePath }
    }

    copyFileSync(outputPath, result.filePath)
    return { success: true, path: result.filePath }
  } catch (err) {
    return { success: false, error: serializeError(err) }
  }
})

ipcMain.handle('open-file-dialog', async () => {
  const result = await dialog.showOpenDialog({
    properties: ['openFile', 'multiSelections'],
    filters: [{ name: 'Áudio/Vídeo', extensions: ['mp4', 'mp3', 'wav', 'mov', 'avi', 'mkv'] }],
  })
  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths
  }
  return null
})

ipcMain.handle('read-file-blob', async (_event, filePath: string) => {
  try {
    const buf = await readFileAsync(filePath)
    return new Uint8Array(buf)
  } catch {
    return null
  }
})

ipcMain.handle(
  'resolve-output-path',
  async (_event, { input, vadThreshold }: { input: string; vadThreshold: string }) => {
    const lastDot = input.lastIndexOf('.')
    const lastSep = Math.max(input.lastIndexOf('/'), input.lastIndexOf('\\'))
    const base = lastSep !== -1 ? input.slice(lastSep + 1) : input
    const name = lastDot > lastSep ? base.slice(0, lastDot - (lastSep + 1)) : base
    const ext = lastDot > lastSep ? base.slice(lastDot - (lastSep + 1)) : ''
    const dir =
      lastSep !== -1 ? input.slice(0, lastSep + 1) : input.endsWith('\\') || input.endsWith('/') ? input : input + '\\'
    let counter = 0
    let candidate = `${dir}${name}_denoised_${vadThreshold}${ext}`
    while (existsSync(candidate)) {
      counter += 1
      candidate = `${dir}${name}_denoised_${vadThreshold} (${counter})${ext}`
    }
    return candidate
  }
)

ipcMain.handle('show-in-folder', async (_event, filePath: string) => {
  if (typeof filePath !== 'string' || !filePath) return { success: false }
  const resolved = pathResolve(filePath)
  if (!existsSync(resolved)) return { success: false, error: 'not_found' }
  shell.showItemInFolder(resolved)
  return { success: true }
})

ipcMain.handle('open-path', async (_event, filePath: string) => {
  if (typeof filePath !== 'string' || !filePath) return { success: false }
  const resolved = pathResolve(filePath)
  if (!existsSync(resolved)) return { success: false, error: 'not_found' }
  const err = await shell.openPath(resolved)
  return err ? { success: false, error: err } : { success: true }
})

ipcMain.handle('check-melt', async () => {
  const meltBin = findMelt()
  return { available: existsSync(meltBin), path: meltBin }
})

// Chromium only auto-detects a keyring on desktops it recognizes, so on anything else (Hyprland,
// sway, bare WMs) safeStorage silently degrades to `basic_text` and reports itself unavailable.
// Naming the backend opts back in where a secret service is actually running; if none is, Chromium
// falls back on its own. Must run before the app is ready.
if (process.platform === 'linux') app.commandLine.appendSwitch('password-store', 'gnome-libsecret')

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.electron')

  // Register the custom resources and media protocols once. The IPC surface (modules, stores, context) is
  // registered by the `@/conveyor/router` import side-effect via ./app.
  registerResourcesProtocol()
  registerMediaProtocol()

  // Open the main window.
  openAppWindow()

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) {
      openAppWindow()
    }
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// In this file, you can include the rest of your app's specific main process
// code. You can also put them in separate files and import them here.
