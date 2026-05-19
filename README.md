# zhitong_mobile_controller

智通边缘服务 **移动端配置工具**。通过 Android / iOS 手机连接后端，配置 Agent 参数、语音合成、模型 API 等，并将配置保存到本地与后端。

仓库地址：[https://github.com/king0715c/zhitong_mobile_controller](https://github.com/king0715c/zhitong_mobile_controller)

---

## 项目结构

```
zhitong_mobile_controller/
├── App.tsx           # 应用界面与业务逻辑
├── app.json          # Expo / Android 配置
├── index.ts          # 入口
├── assets/           # 图标、启动图
├── .env.example      # 环境变量模板（复制为 .env）
├── eas.json          # EAS 云打包配置
└── package.json
```

克隆后直接在仓库根目录安装依赖、启动即可，无需进入子目录。

---

## 环境要求

| 工具 | 版本建议 | 用途 |
|------|----------|------|
| [Node.js](https://nodejs.org/) | 18 或 20 LTS | 运行 npm、Expo |
| [Git](https://git-scm.com/) | 最新版 | 克隆代码 |
| [Expo Go](https://expo.dev/go) | 最新版 | 手机扫码调试 |

**打正式安装包** 还需 [Expo 账号](https://expo.dev/signup)，并运行 `npm run eas:login`。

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

若下载很慢：

```bash
npm config set registry https://registry.npmmirror.com
```

### 3. 配置环境变量

```bash
# Windows PowerShell
copy .env.example .env

# macOS / Linux
cp .env.example .env
```

编辑 `.env`，填入智通边缘服务地址：

```env
EXPO_PUBLIC_EDGE_SERVER_BASE_URL=http://192.168.1.100:50053
```

- 将 IP 换成你电脑或服务器的局域网地址
- 端口默认 `50053`
- `.env` 不会提交到 Git

### 4. 启动开发

```bash
npm start
```

用手机 **Expo Go** 扫描终端二维码。常用快捷键：`a` Android 模拟器，`r` 重新加载，`Ctrl+C` 停止。

手机与电脑不在同一 WiFi 时：

```bash
npx expo start --tunnel
```

### 5. 在 App 里连接后端

1. 填写 **后端 IP** 和 **端口**（或使用 `.env` 默认值）
2. 点击连接
3. 配置模型、API、语音等参数后保存

> IP 框只填主机名或 IP，不要带 `http://`。

---

## 打包 Android

```bash
npm run eas:login   # 首次需登录 Expo
npm run apk         # 预览版 APK
npm run aab         # 正式版 AAB（应用商店）
```

---

## 常见问题

**连不上后端** — 确认边缘服务已启动、端口正确、手机与服务器同一网络；真机不要用 `localhost`。

**`npm install` 失败** — 确认 Node ≥ 18，可删除 `node_modules` 和 `package-lock.json` 后重装。

**Expo 白屏** — `npx expo start --clear`

**改 `.env` 不生效** — 重启 `npm start`

---

## 协作开发

```bash
git pull
# 修改代码...
git add .
git commit -m "描述本次修改"
git push
```

---

## 技术栈

React Native · Expo 54 · TypeScript · AsyncStorage · EAS Build
