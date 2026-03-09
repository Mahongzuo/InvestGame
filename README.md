# InvestGame / 财富浪潮

一款基于 React + TypeScript + Vite 构建的投资模拟游戏，模拟 2020-2026 年间的财富增长历程。

## 技术栈

- **React 19** + **TypeScript**
- **Vite 7** - 快速构建工具
- **Tailwind CSS** - 样式框架
- **Zustand** - 状态管理
- **Framer Motion** - 动画效果
- **date-fns** - 日期处理

## 快速开始

### 方式一：使用启动脚本（推荐）

双击运行 `StartGame.bat`，脚本会自动：
1. 安装依赖（如未安装）
2. 构建项目（如未构建）
3. 启动本地服务器并打开浏览器

**注意：** 游戏运行时请保持命令行窗口开启。

### 方式二：手动运行

```bash
# 安装依赖
npm install

# 开发模式（热更新）
npm run dev

# 构建生产版本
npm run build

# 预览构建结果
npm run preview
```

## 项目结构

```
InvestGame/
├── src/
│   ├── App.tsx          # 主应用组件
│   ├── store/           # Zustand 状态管理
│   ├── utils/           # 工具函数（时间、引擎逻辑）
│   ├── data/            # 资产与新闻数据
│   ├── hooks/           # 自定义 Hooks
│   └── types/           # TypeScript 类型定义
├── StartGame.bat        # Windows 一键启动脚本
└── package.json
```

## 开发说明

### React Compiler

本模板默认未启用 React Compiler，因其可能影响开发与构建性能。如需启用，请参阅 [官方文档](https://react.dev/learn/react-compiler/installation)。

### ESLint 配置

如需为生产环境启用更严格的类型感知 lint 规则，可参考以下配置：

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      tseslint.configs.recommendedTypeChecked,
      // 或使用更严格的规则
      tseslint.configs.strictTypeChecked,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
])
```

## 许可证

MIT
