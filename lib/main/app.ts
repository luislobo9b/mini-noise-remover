import { BrowserWindow, shell, app } from 'electron'
import { join } from 'path'
import { createWindowManager } from 'electron-conveyor/main'
import appIcon from '@/resources/build/icon.png?asset'
import { setupEvents } from '@/conveyor/router'

/** Tracks every window by label; the substrate for cross-window targeting (`ctx.windows`). */
export const windows = createWindowManager()

let windowCount = 0
let processingActive = false
let closeConfirmed = false
export function setProcessingActive(v: boolean) {
  processingActive = v
}
export function isProcessingActive() {
  return processingActive
}
/** Libera o fechamento da janela (definido pelo renderer quando o usuário confirma a saída). */
export function setCloseConfirmed(v: boolean) {
  closeConfirmed = v
}

/** Open a new tracked app window. `page` deep-links it onto an app page (via the URL hash). */
export function openAppWindow(page?: string): BrowserWindow {
  windowCount += 1
  const label = windowCount === 1 ? 'main' : `window-${windowCount}`
  return windows.register(label, createAppWindow(page))
}

/**
 * Create an app window. `hash` deep-links it: the renderer receives it as `location.hash`, so a
 * window can open straight onto a given route/view instead of the app's default.
 */
export function createAppWindow(hash?: string): BrowserWindow {
  const isWindows = process.platform === 'win32'
  const isMac = process.platform === 'darwin'

  // Create the main window.
  const mainWindow = new BrowserWindow({
    width: 1100,
    height: 768,
    minWidth: 720,
    minHeight: 520,
    show: false,
    // Transparency breaks native Aero Snap / Win+Arrow tiling on Windows frameless windows.
    // Keep transparency on macOS for the hiddenInset rounded look; use opaque window on Windows.
    transparent: !isWindows,
    backgroundColor: isWindows ? '#08090a' : '#00000000',
    icon: appIcon,
    ...(isWindows
      ? {
          // Windows: native caption buttons + Snap Layouts via titleBarOverlay (no custom buttons).
          titleBarStyle: 'hidden' as const,
          titleBarOverlay: {
            // Matches the default dark titlebar; kept in sync at runtime by the renderer/theme.
            color: '#0e1011',
            symbolColor: '#f2f3f3',
            height: 40,
          },
        }
      : isMac
        ? { frame: false, titleBarStyle: 'hiddenInset' as const }
        : { frame: false }),
    title: 'Electron React App',
    maximizable: true,
    minimizable: true,
    resizable: true,
    webPreferences: {
      preload: join(__dirname, '../preload/preload.js'),
      // The conveyor preload is sandbox-compatible (contextBridge + ipcRenderer only), so the
      // renderer runs fully sandboxed — keep it that way.
      sandbox: true,
    },
  })

  // Wire per-window push events. Procedure handlers are registered once, globally, via the
  // `@/conveyor/router` import side-effect and resolve the calling window from each invoke.
  setupEvents(mainWindow)

  // Fechamento com processo em andamento: não exibe o modal nativo do Windows. Sinaliza o renderer
  // para exibir o modal de confirmação (shadcn). O renderer, ao confirmar a saída, chama
  // `confirmClose` que define closeConfirmed e fecha a janela sem loop.
  mainWindow.on('close', (e) => {
    if (processingActive && !closeConfirmed) {
      e.preventDefault()
      mainWindow.webContents.send('close-pending')
      return
    }
    closeConfirmed = false
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
    if (!app.isPackaged) {
      mainWindow.webContents.openDevTools()
    }
  })

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    // Only hand http(s) URLs to the OS — never arbitrary protocol handlers.
    try {
      const { protocol } = new URL(url)
      if (protocol === 'https:' || protocol === 'http:') shell.openExternal(url)
    } catch {
      // malformed URL — ignore
    }
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (!app.isPackaged && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(`${process.env['ELECTRON_RENDERER_URL']}${hash ? `#${hash}` : ''}`)
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'), hash ? { hash } : undefined)
  }

  return mainWindow
}
