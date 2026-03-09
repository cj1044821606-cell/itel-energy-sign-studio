# itel Energy Sign Studio

本项目用于生成 itel Energy 门头版式，支持英文与阿拉伯语排版、字体切换、PDF 导出，以及 Windows / macOS 桌面打包。

## 功能概览

- 门头尺寸配置
- logo 大小与白色文字条高度调整
- 英文店名自动换行
- 阿拉伯语自动识别、自动切换阿拉伯字体、RTL 排版
- 阿拉伯语模式专用电话号码大小控制
- PDF 导出
- Windows EXE 打包
- GitHub Actions 自动构建 macOS 应用

## 环境要求

- Node.js 20 或更高版本
- Windows PowerShell / CMD

## 安装依赖

```powershell
cd "E:\多控件门头生成"
cmd /c npm install
```

## 本地开发

```powershell
cd "E:\多控件门头生成"
cmd /c npm run dev
```

## 构建浏览器版本

```powershell
cd "E:\多控件门头生成"
cmd /c npm run build
```

产物目录：

- `dist/`

## 打包 Windows 版本

```powershell
cd "E:\多控件门头生成"
cmd /c npm run exe:pack
```

产物目录示例：

- `release-electron-packager/Itel Energy Sign Studio v1.0.0-win32-x64/`
- `release-electron-packager/Itel Energy Sign Studio v1.0.0-win32-x64/Itel Energy Sign Studio v1.0.0.exe`

## 没有 Mac，如何构建 macOS 版本

本项目已经提供 GitHub Actions 工作流：

- `.github/workflows/build-mac.yml`

你不需要本地 Mac，按下面步骤操作即可。

### 1. 把项目放到 GitHub 仓库

如果当前目录还不是 git 仓库，可以在项目根目录执行：

```powershell
cd "E:\多控件门头生成"
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin <你的GitHub仓库地址>
git push -u origin main
```

### 2. 在 GitHub 上触发 macOS 构建

方式一：

- 打开 GitHub 仓库
- 进入 `Actions`
- 找到 `Build macOS App`
- 点击 `Run workflow`

方式二：

- 直接推送到 `main` 或 `master`
- 工作流会自动执行

### 3. 下载 macOS 构建产物

工作流完成后：

- 打开对应的 workflow run
- 在 `Artifacts` 里下载 `macos-app`

下载后你会拿到一个 `.zip`，里面是 macOS 的 `.app` 包。

## 说明

### 英文模式

- 使用 Mark OT 系列字体
- 显示电话号码时，店名过长会自动换成两行
- 右侧店名、左侧电话按英文规则布局

### 阿拉伯语模式

- 自动检测阿拉伯语
- 自动切换到 DIN Next LT Arabic 系列字体
- 自动启用 RTL
- 店名过长时也会自动换行
- 阿拉伯语模式下会出现电话号码大小滑杆
- 店名与电话按阿拉伯语专用垂直补偿规则布局

## 常见问题

### 1. Windows EXE 双击后秒退

如果系统里存在 `ELECTRON_RUN_AS_NODE=1`，Electron 可能异常启动。

可先执行：

```powershell
Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue
```

然后再启动 exe。

### 2. PowerShell 里 `npm` 执行受限

统一改用：

```powershell
cmd /c npm run <script>
```

## 目录说明

- `App.tsx`：主界面与版式计算
- `components/`：界面组件
- `services/`：PDF、字体、阿拉伯语、logo 等逻辑
- `fornt/`：字体文件
- `electron/`：Electron 启动入口
- `scripts/`：打包与校验脚本
- `.github/workflows/`：GitHub Actions 工作流
- `dist/`：网页构建产物
- `release-electron-packager/`：桌面打包产物

## 当前版本

- `1.0.0`
