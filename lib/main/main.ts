import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import { electronApp, optimizer } from '@electron-toolkit/utils'
import { openAppWindow } from './app'
import { registerResourcesProtocol } from './protocols'
import { spawn } from 'child_process'
import { join } from 'path'
import { copyFileSync, existsSync, unlinkSync, rmSync, mkdtempSync } from 'fs'
import { tmpdir } from 'os'
import { randomUUID } from 'crypto'

interface DenoiseParams {
  vadThreshold: string
  vadGracePeriod: string
  retroactiveVadGracePeriod: string
}

// Caminhos onde o melt pode estar.
// Em desenvolvimento (npm run dev), app.getAppPath() aponta para a raiz do projeto e os binários estão em resources/mlt/.
// Em produção (app empacotado), process.resourcesPath aponta para resources/ (onde electron-builder coloca extraResources),
// então os binários estão diretamente em mlt/ dentro de resourcesPath.
function mltRoot(): string {
  const devRoot = app.getAppPath()
  const prodRoot = process.resourcesPath
  if (devRoot) {
    return join(devRoot, 'resources', 'mlt')
  }
  if (prodRoot) {
    return join(prodRoot, 'mlt')
  }
  return ''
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

function makeTempPath(suffix: string): string {
  const dir = mkdtempSync(join(tmpdir(), 'denoiser-'))
  return join(dir, `${randomUUID()}${suffix}`)
}

ipcMain.handle(
  'process-video',
  async (_, { input, output, params }: { input: string; output: string; params: DenoiseParams }) => {
    const meltBin = findMelt()
    console.log(`[process-video] input=${input} output=${output} params=${JSON.stringify(params)}`)
    return new Promise<{ success: boolean; output?: string; error?: string }>((resolve, reject) => {
      const tempDir = mkdtempSync(join(tmpdir(), 'denoiser-'))
      let tempInput = input
      let tempOutput = output
      const cleanup = () => {
        try {
          unlinkSync(tempInput)
        } catch {
          /* ignorar falha de limpeza */
        }
        try {
          unlinkSync(tempOutput)
        } catch {
          /* ignorar falha de limpeza */
        }
        try {
          rmSync(tempDir, { recursive: true, force: true })
        } catch {
          /* ignorar falha de limpeza */
        }
      }

      // Se o caminho tiver caracteres não-ASCII (acentos), cria cópias temporárias sem acento
      // para evitar problemas de encoding no Windows com spawn()
      if (isNonAscii(input) || isNonAscii(output)) {
        const inputExt = input.slice(input.lastIndexOf('.'))
        const outputExt = output.slice(output.lastIndexOf('.'))
        tempInput = makeTempPath(inputExt)
        tempOutput = makeTempPath(outputExt)
        try {
          copyFileSync(input, tempInput)
        } catch (err) {
          cleanup()
          const msg = `Não foi possível ler o arquivo de entrada: ${serializeError(err)}`
          console.error('[process-video] copy input error:', msg)
          reject({ success: false, error: msg })
          return
        }
      }

      const baseArgs = [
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
      let errOutput = ''
      proc.stderr.on('data', (d) => {
        errOutput += d.toString()
      })
      proc.on('error', (err) => {
        cleanup()
        const msg = `Não foi possível executar o melt. Detalhe: ${serializeError(err)}`
        console.error('[process-video] spawn error:', msg)
        reject({ success: false, error: msg })
      })
      proc.on('close', (code) => {
        if (code === 0) {
          try {
            if (tempOutput !== output) {
              copyFileSync(tempOutput, output)
            }
            cleanup()
            console.log('[process-video] concluído com sucesso')
            resolve({ success: true, output })
          } catch (err) {
            cleanup()
            const msg = `Não foi possível salvar o resultado: ${serializeError(err)}`
            console.error('[process-video] copy output error:', msg)
            reject({ success: false, error: msg })
          }
        } else {
          cleanup()
          const msg = errOutput || `exit code ${code}`
          console.error('[process-video] melt falhou:', msg)
          reject({ success: false, error: msg })
        }
      })
    })
  }
)

ipcMain.handle('open-file-dialog', async () => {
  const result = await dialog.showOpenDialog({
    properties: ['openFile'],
    filters: [{ name: 'Áudio/Vídeo', extensions: ['mp4', 'mp3', 'wav', 'mov', 'avi', 'mkv'] }],
  })
  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0]
  }
  return null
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

  // Register the custom resources protocol once. The IPC surface (modules, stores, context) is
  // registered by the `@/conveyor/router` import side-effect via ./app.
  registerResourcesProtocol()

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
