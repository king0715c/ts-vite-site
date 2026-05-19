# zhitong_mobile_controller

智通边缘服务 **移动端配置工具**。通过 Android / iOS 手机连接电脑上的 Edge 后端，配置 Agent 参数、大模型 API、语音合成等，并同步保存到本地与服务器。

仓库地址：[https://github.com/king0715c/zhitong_mobile_controller](https://github.com/king0715c/zhitong_mobile_controller)

---

## 功能概览

- **后端连接**：手填电脑 IP + 端口，连接成功后再编辑下方配置
- **大模型配置**：模型名、baseURL、apiKey、React 轮次、上下文裁剪参数
- **语音配置**：男/女音色（`x6_lingfeiyi_pro` / `x6_lingxiaoxuan_pro`）、语速、音量、语调
- **开关**：语音识别、Agent 模式
- **本地缓存**：配置写入 AsyncStorage，下次打开自动回填

---

## 项目结构

```
zhitong_mobile_controller/
├── App.tsx           # 界面与业务逻辑
├── app.json          # Expo / Android 配置
├── index.ts          # 入口
├── assets/           # 图标、启动图
├── eas.json          # EAS 云打包
├── .env.example      # 环境变量模板
├── package.json
└── tsconfig.json
```

克隆后在**仓库根目录**安装依赖、启动即可（无需子目录）。

---

## 环境要求

| 工具 | 版本建议 | 用途 |
|------|----------|------|
| [Node.js](https://nodejs.org/) | 18 或 20 LTS | 运行 npm、Expo |
| [Git](https://git-scm.com/) | 最新版 | 克隆代码 |
| [Expo Go](https://expo.dev/go) | 最新版（支持 SDK 54） | 手机扫码调试 |

打 Android 安装包需 [Expo 账号](https://expo.dev/signup)，并执行 `npm run eas:login`。

---

## 快速开始

### 1. 克隆仓库

```bash
git clone https://github.com/king0715c/zhitong_mobile_controller.git
cd zhitong_mobile_controller
```

### 2. 安装依赖

```bash
npm install
```

国内网络较慢时可使用镜像：

```bash
npm config set registry https://registry.npmmirror.com
npm install
```

### 3. 环境变量（可选）

```bash
# Windows PowerShell
copy .env.example .env

# macOS / Linux
cp .env.example .env
```

编辑 `.env`（可选，用于 App 默认后端地址）：

```env
EXPO_PUBLIC_EDGE_SERVER_BASE_URL=http://192.168.1.100:50053
```

将 IP 改为你电脑的局域网地址，端口默认 `50053`。`.env` 已加入 `.gitignore`，不会提交。

### 4. 启动开发服务器

```bash
npm start
```

或清缓存启动：

```bash
npm run start:clear
```

用手机 **Expo Go** 扫描终端二维码。

| 快捷键 | 说明 |
|--------|------|
| `a` | 打开 Android 模拟器 |
| `r` | 重新加载 |
| `Ctrl+C` | 停止服务 |

### 5. 在 App 内连接后端

1. 电脑运行智通 Edge 后端（默认端口 `50053`）
2. 手机与电脑连接**同一 Wi-Fi**，关闭手机流量
3. 在 App 顶部填写电脑 **IP** 和 **端口**（`ipconfig` 查看 WLAN 的 IPv4）
4. 点击 **连接后端**，成功后再配置并 **保存**

> IP 输入框只填 `192.168.x.x`，不要带 `http://`。

---

## 常用命令

| 命令 | 说明 |
|------|------|
| `npm start` | 启动 Expo（局域网） |
| `npm run start:clear` | 清缓存后启动 |
| `npm run start:tunnel` | 隧道模式（跨网段，需安装 `@expo/ngrok`） |
| `npm run apk` | EAS 云构建预览版 APK |
| `npm run aab` | EAS 云构建正式版 AAB |
| `npm run eas:login` | 登录 Expo 账号 |

**注意**：隧道模式请使用：

```bash
npx expo start --tunnel --clear
```

不要使用 `npm expo start` 或 `npm run start --tunnel`（参数不会传给 Expo）。

---

## 打包 Android APK

```bash
npm run eas:login   # 首次需登录
npm run apk         # 生成 APK，终端会给出下载链接
```

安装 APK 后，在 App 内填写后端 IP 即可使用（与 Expo Go 相同逻辑）。

`app.json` 已配置 `usesCleartextTraffic: true`，支持局域网 HTTP 访问后端。

---

## 常见问题

### 找不到 expo / 请在 MyExpoApp 目录运行？

本项目已合并到**仓库根目录**。请在克隆后的根目录执行 `npm install` 和 `npm start`，不要进入已删除的 `MyExpoApp` 子目录。

### 扫码后一直蓝屏 / 加载不出

1. 手机与电脑 **同一 Wi-Fi**，关闭 5G 流量  
2. Windows 防火墙 **允许 Node.js**（专用网络）  
3. 手机浏览器访问 `http://电脑IP:8081`，能打开再扫码  
4. 仍失败时使用：`npm run start:tunnel`（需先 `npm install -g @expo/ngrok` 或以管理员安装）

### tunnel 报错 Failed to install @expo/ngrok

以**管理员**打开 PowerShell：

```bash
npm install -g @expo/ngrok@^4.1.0
```

或改用局域网模式 + 防火墙放行，不必使用 tunnel。

### 连不上后端（App 内连接失败）

1. 后端已启动，且监听 `0.0.0.0`（非仅 `127.0.0.1`）  
2. 手机浏览器访问 `http://电脑IP:50053` 有响应（404 也算网络通）  
3. 防火墙放行后端端口 `50053`  
4. APK 需为最新构建（含 HTTP 明文配置）

### 换电脑后配置不对

后端 IP 在 App 内手填，不随 Git 迁移。换电脑后重新填写新电脑的局域网 IP 即可。

---

## 后端 API（/api/v1）

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/v1` | GET | 连接探测 |
| `/api/v1/model/config` | POST | 大模型配置 |
| `/api/v1/voice/config` | POST | 语音参数 |
| `/api/v1/microphone` | POST | 语音识别开关 |
| `/api/v1/agent-mode` | POST | Agent 模式开关 |

---

## 技术栈

React Native · Expo SDK 54 · TypeScript · AsyncStorage · EAS Build

---

## 协作开发

```bash
git pull
# 修改代码...
git add .
git commit -m "描述本次修改"
git push
```
