# zhitong_mobile_controller

智通边缘服务 **移动端配置工具**。通过 Android / iOS 手机连接后端，配置 Agent 参数、语音合成、模型 API 等，并将配置保存到本地与后端。

仓库地址：[https://github.com/king0715c/zhitong_mobile_controller](https://github.com/king0715c/zhitong_mobile_controller)

---

## 项目结构

```
zhitong_mobile_controller/
├── MyExpoApp/          # 主项目：Expo 手机 App（重点）
│   ├── App.tsx         # 应用界面与业务逻辑
│   ├── app.json        # Expo / Android 配置
│   ├── .env.example    # 环境变量模板
│   └── eas.json        # EAS 云打包配置
├── src/                # Vite 网站示例（可选）
├── index.html
└── package.json        # 根目录 Web 项目
```

| 目录 | 说明 |
|------|------|
| `MyExpoApp/` | **手机 App**，连接智通边缘服务（默认端口 `50053`） |
| 根目录 | Vite + TypeScript 示例网页，与 App 独立，可忽略 |

---

## 环境要求

开始之前请安装：

| 工具 | 版本建议 | 用途 |
|------|----------|------|
| [Node.js](https://nodejs.org/) | 18 或 20 LTS | 运行 npm、Expo |
| [Git](https://git-scm.com/) | 最新版 | 克隆代码 |
| [Expo Go](https://expo.dev/go) | 最新版 | 手机扫码调试（推荐新手） |

**打正式安装包** 还需：

- [Expo 账号](https://expo.dev/signup)（免费）
- 运行 `npm run eas:login` 登录

---

## 快速开始（从零到跑起来）

### 1. 克隆仓库

```bash
git clone https://github.com/king0715c/zhitong_mobile_controller.git
cd zhitong_mobile_controller
```

### 2. 安装 App 依赖

```bash
cd MyExpoApp
npm install
```

若下载很慢，可临时使用国内镜像：

```bash
npm config set registry https://registry.npmmirror.com
```

### 3. 配置环境变量

复制示例文件并编辑：

```bash
# Windows PowerShell
copy .env.example .env

# macOS / Linux
cp .env.example .env
```

编辑 `MyExpoApp/.env`，填入你局域网内 **智通边缘服务** 的地址：

```env
EXPO_PUBLIC_EDGE_SERVER_BASE_URL=http://192.168.1.100:50053
```

说明：

- 将 `192.168.1.100` 换成你电脑或服务器的实际 IP
- 端口默认 `50053`，若后端不同请一并修改
- `.env` 不会提交到 Git，每人按自己环境单独配置
- 手机和运行后端的服务器需在同一局域网，或填可公网访问的地址

### 4. 启动开发服务

```bash
npm start
```

终端会出现二维码。用手机 **Expo Go** 扫描即可在真机上预览。

常用快捷键：

| 按键 | 作用 |
|------|------|
| `a` | 在 Android 模拟器打开 |
| `i` | 在 iOS 模拟器打开（仅 macOS） |
| `r` | 重新加载 App |
| `Ctrl+C` | 停止服务 |

若手机与电脑不在同一 WiFi，可尝试隧道模式：

```bash
npx expo start --tunnel
```

### 5. 在 App 里连接后端

1. 打开 App 后，填写 **后端 IP** 和 **端口**（也可使用 `.env` 中的默认值）
2. 点击连接，确认显示已连接
3. 配置模型名称、API 地址、API Key、语音参数等
4. 点击保存，配置会写入本地缓存并同步到后端

> **注意**：IP 输入框只填主机名或 IP，不要带 `http://`。例如填 `192.168.1.100`，端口填 `50053`。

---

## 可选：运行根目录 Web 示例

若需要查看 Vite 示例页面：

```bash
# 在仓库根目录
npm install
npm run dev
```

浏览器访问终端提示的地址（一般为 `http://localhost:5173`）。

```bash
npm run build    # 构建静态文件到 dist/
npm run preview  # 预览构建结果
```

---

## 打包 Android 安装包

在 `MyExpoApp` 目录下：

```bash
# 首次使用需登录 Expo
npm run eas:login

# 预览版 APK（内部分发）
npm run apk

# 正式版 AAB（应用商店上架）
npm run aab
```

打包在 Expo 云端进行，完成后终端会给出下载链接。  
需要项目所有者将你加入 Expo 团队，或自行 fork 后修改 `app.json` 中的 `extra.eas.projectId`。

---

## 常见问题

### 连不上后端 / 一直显示未连接

1. 确认智通边缘服务已启动，且端口正确（默认 `50053`）
2. 确认手机与服务器在同一网络
3. 检查防火墙是否放行该端口
4. Android 真机调试时，`.env` 里不要用 `localhost`（应填电脑的局域网 IP）

### `npm install` 报错

- 确认 Node.js 版本 ≥ 18：`node -v`
- 删除后重装：

  ```bash
  rm -rf node_modules package-lock.json
  npm install
  ```

### Expo 扫码后白屏或加载失败

```bash
npx expo start --clear
```

### 修改 `.env` 后不生效

需重启 Expo 开发服务（`Ctrl+C` 后重新 `npm start`）。

### Git 克隆很慢

```bash
git config --global url."https://ghproxy.com/https://github.com".insteadOf https://github.com
```

或使用 VPN / 代理后再克隆。

---

## 协作开发

```bash
git pull                              # 拉取最新代码
# 修改代码...
git add .
git commit -m "描述本次修改"
git push
```

首次参与需仓库所有者将你添加为 GitHub 协作者。

---

## 技术栈

- **App**：React Native、Expo 54、TypeScript
- **Web 示例**：Vite 8、TypeScript
- **本地存储**：`@react-native-async-storage/async-storage`
- **打包**：EAS Build

---

## 许可证

私有项目，未经授权请勿对外分发。
