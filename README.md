# 网易云音乐 Electron 版

基于 Electron 构建的网易云音乐桌面客户端，支持系统托盘功能。

## 功能特性

- 🎵 完整的网易云音乐 Web 版功能
- 📱 系统托盘支持，可最小化到托盘
- 🎯 点击托盘图标显示/隐藏主窗口

## 安装和运行

### 开发环境运行
```bash
npm install
npm start
```

### 构建应用
```bash
# 构建所有平台
npm run build

# 构建特定平台
npm run build -- --win  # Windows
npm run build -- --mac  # macOS
npm run build -- --linux  # Linux
```


## 窗口行为

- 点击窗口关闭按钮时，应用会最小化到系统托盘而不是退出
- 通过托盘菜单或应用菜单可以彻底退出应用

## 开发说明

本项目使用 Electron 构建，主要文件：
- `main.js` - 主进程文件，包含系统托盘和窗口管理逻辑
- `netease-player.png` - 应用图标文件
- `package.json` - 项目配置和依赖

## 注意事项

- 播放控制功能通过模拟点击网页按钮实现，可能需要根据网易云音乐网页结构的变化进行调整
- 系统托盘图标会自动缩放为 16x16 像素以适应不同系统