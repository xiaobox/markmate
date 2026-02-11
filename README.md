# MarkMate Chrome 插件模板（React + TypeScript）

MarkMate 中文名称：书签伴侣。

这是一个基于 **Manifest V3 + Vite + React + TypeScript** 的完整开发模板，包含：

- Popup 页面（React）
- Options 页面（React）
- Background Service Worker
- Content Script
- `chrome.storage` 持久化配置
- Popup/Options -> Background -> Content 的消息通信链路

## 目录结构

```text
.
├── public/
│   └── manifest.json
├── src/
│   ├── background.ts
│   ├── content.ts
│   ├── options/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── styles.css
│   ├── popup/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── styles.css
│   └── shared/
│       ├── runtime.ts
│       ├── storage.ts
│       └── types.ts
├── popup.html
├── options.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 安装与构建

```bash
npm install
npm run build
npm run typecheck
```

构建后加载 `dist/` 目录。

## 开发模式（推荐）

```bash
npm run dev
```

`npm run dev` 会持续监听并重建 `dist/`，你只需要在 `chrome://extensions/` 点击扩展卡片上的「刷新」。

## Chrome 加载步骤

1. 打开 `chrome://extensions/`
2. 开启右上角「开发者模式」
3. 点击「加载已解压的扩展程序」
4. 选择 `/Users/helong/Desktop/markmate/dist`
5. 打开任意 `http/https` 网页后，点击插件图标进行测试

## 功能验证

1. Popup 中切换「启用插件」，并点击「向当前页面发送 Hello」
2. 当前网页右下角出现 content script toast
3. 在 Options 页面修改问候语并保存
4. 回到 Popup 再次发送消息，网页收到新问候语
