const { app, BrowserWindow, Menu, session, Tray, nativeImage, ipcMain } = require('electron')
const path = require('path')

let tray = null
let mainWindow = null

// 添加应用退出标志
app.isQuiting = false

// 配置选项
const config = {
  minimizeToTray: true // 是否最小化到托盘
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1080,
    height: 720,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false
    },
    show: false, // 初始不显示窗口
    icon: path.join(__dirname, 'netease-player.png') // 设置窗口图标
  })
  
  mainWindow = win
  
  // 设置中文菜单
  createChineseMenu()
  
  // 加载网易云音乐
  win.loadURL('https://music.163.com/st/webplayer')
  
  // 创建系统托盘
  createTray()
  
  // 窗口准备就绪时显示
  win.once('ready-to-show', () => {
    win.show()
  })
  
  // 监听窗口关闭事件，最小化到托盘
  win.on('close', (event) => {
    if (!app.isQuiting) {
      event.preventDefault()
      win.hide()
      updateTrayMenu() // 更新托盘菜单
    }
  })
  
  // 监听窗口显示事件
  win.on('show', () => {
    updateTrayMenu() // 更新托盘菜单
  })
  
  // 监听窗口隐藏事件
  win.on('hide', () => {
    updateTrayMenu() // 更新托盘菜单
  })
  
  // 监听窗口最小化事件
  win.on('minimize', () => {
    if (config.minimizeToTray) {
      win.hide() // 最小化到托盘
    }
    updateTrayMenu() // 更新托盘菜单
  })
  
  return win
}

// 请求单实例锁
const gotTheLock = app.requestSingleInstanceLock()

if (!gotTheLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    // 当第二个实例被启动时，聚焦到主窗口
    if (mainWindow) {
      if (mainWindow.isMinimized()) {
        mainWindow.restore()
      }
      mainWindow.focus()
      mainWindow.show()
    }
  })

  app.whenReady().then(() => {
    // 配置会话以支持cookies持久化
    const ses = session.defaultSession
    
    // 设置cookies持久化
    ses.cookies.set({
      url: 'https://music.163.com',
      name: 'electron_app',
      value: 'netease_music'
    })
    
    createWindow()
    
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow()
      }
    })
  })
}

// 创建中文菜单
function createChineseMenu() {
  const template = [
    {
      label: '视图',
      submenu: [
        {
          label: '重新加载',
          accelerator: 'CmdOrCtrl+R',
          click: (item, focusedWindow) => {
            if (focusedWindow) {
              focusedWindow.reload()
            }
          }
        },
        {
          label: '强制重新加载',
          accelerator: 'CmdOrCtrl+Shift+R',
          click: (item, focusedWindow) => {
            if (focusedWindow) {
              focusedWindow.webContents.reloadIgnoringCache()
            }
          }
        },
        {
          type: 'separator'
        },
        {
          label: '全屏',
          accelerator: 'F11',
          role: 'togglefullscreen'
        }
      ]
    },
    {
      label: '窗口',
      submenu: [
        {
          label: '最小化',
          accelerator: 'CmdOrCtrl+M',
          role: 'minimize'
        },
        {
          label: '关闭',
          accelerator: 'CmdOrCtrl+W',
          role: 'close'
        }
      ]
    },
    {
      label: '帮助',
      submenu: [
        {
          label: '关于',
          click: () => {
            require('electron').dialog.showMessageBox({
              type: 'info',
              title: '关于',
              message: '网易云音乐 Electron 版',
              detail: '基于 Electron 构建的网易云音乐客户端\n由 muzihuaner 开发\n项目地址：https://github.com/muzihuaner/netease-music-electron',
              buttons: ['确定']
            })
          }
        }
      ]
    }
  ]

  const menu = Menu.buildFromTemplate(template)
  Menu.setApplicationMenu(menu)
}

// 创建系统托盘
function createTray() {
  // 创建托盘图标
  const iconPath = path.join(__dirname, 'netease-player.png')
  const trayIcon = nativeImage.createFromPath(iconPath)
  
  // 创建托盘实例
  tray = new Tray(trayIcon.resize({ width: 16, height: 16 }))
  
  // 设置托盘提示文本
  tray.setToolTip('网易云音乐')
  
  // 更新托盘菜单
  updateTrayMenu()
  
  // 点击托盘图标时显示/隐藏窗口
  tray.on('click', () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) {
        mainWindow.hide()
      } else {
        mainWindow.show()
        mainWindow.focus()
        // 可选：从托盘恢复时播放系统提示音
        if (process.platform === 'win32') {
          require('child_process').exec('powershell -c "[System.Media.SystemSounds]::Asterisk.Play()"')
        }
      }
    }
  })
  
  // 双击托盘图标显示窗口
  tray.on('double-click', () => {
    if (mainWindow) {
      mainWindow.show()
      mainWindow.focus()
    }
  })
}

// 更新托盘菜单
function updateTrayMenu() {
  if (!tray) return
  
  const isVisible = mainWindow && mainWindow.isVisible()
  
  // 创建托盘右键菜单
  const contextMenu = Menu.buildFromTemplate([
    {
      label: isVisible ? '隐藏窗口' : '显示窗口',
      click: () => {
        if (mainWindow) {
          if (isVisible) {
            mainWindow.hide()
          } else {
            mainWindow.show()
            mainWindow.focus()
          }
        }
      }
    },
    {
      type: 'separator'
    },
    {
      label: '退出',
      click: () => {
        app.isQuiting = true
        app.quit()
      }
    }
  ])
  
  // 设置托盘菜单
  tray.setContextMenu(contextMenu)
}

// 确保在应用退出时清理托盘
app.on('before-quit', () => {
  app.isQuiting = true
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})