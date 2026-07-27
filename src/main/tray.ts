import { Tray, Menu, nativeImage, BrowserWindow, app } from 'electron'

let tray: Tray | null = null

function createTrayIcon(): Electron.NativeImage {
  // Create a 16x16 red circle icon programmatically
  const size = 16
  const buffer = Buffer.alloc(size * size * 4) // RGBA

  const cx = size / 2
  const cy = size / 2
  const r = size / 2 - 1

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4
      const dx = x - cx
      const dy = y - cy
      const dist = Math.sqrt(dx * dx + dy * dy)

      if (dist <= r) {
        // Warm rust orange circle matching the theme
        const edgeFactor = dist / r
        const red = Math.round(192 - edgeFactor * 30)
        const green = Math.round(96 - edgeFactor * 30)
        const blue = Math.round(40 - edgeFactor * 20)
        buffer[idx] = red     // R
        buffer[idx + 1] = green // G
        buffer[idx + 2] = blue  // B
        buffer[idx + 3] = 255   // A
      } else {
        buffer[idx] = 0
        buffer[idx + 1] = 0
        buffer[idx + 2] = 0
        buffer[idx + 3] = 0
      }
    }
  }

  return nativeImage.createFromBuffer(buffer, {
    width: size,
    height: size,
    scaleFactor: 1.0
  })
}

export function createTray(mainWindow: BrowserWindow): Tray {
  const icon = createTrayIcon()
  tray = new Tray(icon)
  tray.setToolTip('Pomodoro Timer - Ready')

  updateTrayMenu(tray, mainWindow, false, 'focus')

  tray.on('click', () => {
    mainWindow.show()
    mainWindow.focus()
  })

  return tray
}

export function updateTrayMenu(
  tray: Tray,
  mainWindow: BrowserWindow,
  isRunning: boolean,
  mode: string
): void {
  const modeLabels: Record<string, string> = {
    focus: '专注',
    shortBreak: '短休',
    longBreak: '长休'
  }

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '显示窗口',
      click: () => {
        mainWindow.show()
        mainWindow.focus()
      }
    },
    { type: 'separator' },
    {
      label: isRunning ? '暂停' : '开始',
      click: () => {
        mainWindow.webContents.send('tray:toggle-pause')
      }
    },
    {
      label: '跳过',
      click: () => {
        mainWindow.webContents.send('tray:skip')
      }
    },
    { type: 'separator' },
    {
      label: `模式: ${modeLabels[mode] || mode}`,
      enabled: false
    },
    { type: 'separator' },
    {
      label: '退出',
      click: () => {
        app.quit()
      }
    }
  ])

  tray.setContextMenu(contextMenu)
}

export function getTray(): Tray | null {
  return tray
}
