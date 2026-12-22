import { conveyor } from '@/conveyor/client'

export interface MenuItem {
  label?: string
  shortcut?: string
  action?: () => void
  separator?: boolean
}

export interface Menu {
  label: string
  items: MenuItem[]
}

/** Titlebar menu, wired to the core `window` and `web` modules. Edit these to taste. Labels are i18n keys. */
export const MENUS: Menu[] = [
  {
    label: 'menu.file',
    items: [{ label: 'menu.closeWindow', shortcut: 'Ctrl+W', action: () => conveyor.window.close() }],
  },
  {
    label: 'menu.edit',
    items: [
      { label: 'menu.undo', shortcut: 'Ctrl+Z', action: () => conveyor.web.undo() },
      { label: 'menu.redo', shortcut: 'Ctrl+Y', action: () => conveyor.web.redo() },
      { separator: true },
      { label: 'menu.cut', shortcut: 'Ctrl+X', action: () => conveyor.web.cut() },
      { label: 'menu.copy', shortcut: 'Ctrl+C', action: () => conveyor.web.copy() },
      { label: 'menu.paste', shortcut: 'Ctrl+V', action: () => conveyor.web.paste() },
      { separator: true },
      { label: 'menu.selectAll', shortcut: 'Ctrl+A', action: () => conveyor.web.selectAll() },
    ],
  },
  {
    label: 'menu.view',
    items: [
      { label: 'menu.reload', shortcut: 'Ctrl+R', action: () => conveyor.web.reload() },
      { label: 'menu.toggleDevTools', shortcut: 'Ctrl+Shift+I', action: () => conveyor.web.toggleDevtools() },
      { separator: true },
      { label: 'menu.zoomIn', action: () => conveyor.web.zoomIn() },
      { label: 'menu.zoomOut', action: () => conveyor.web.zoomOut() },
      { label: 'menu.actualSize', action: () => conveyor.web.actualSize() },
      { separator: true },
      { label: 'menu.toggleFullscreen', shortcut: 'F11', action: () => conveyor.web.toggleFullscreen() },
    ],
  },
]
