# Admin Portal - 管理后台

基于 React + TypeScript + Vite + Ant Design 构建的现代化管理后台系统。

## 功能特性

- 🎨 现代化的 UI 设计
- 📱 响应式布局
- 🎯 完整的路由系统
- 🎭 可折叠侧边栏
- 🍞 面包屑导航
- 📑 标签页管理

## 技术栈

- **React 18** - UI 框架
- **TypeScript** - 类型安全
- **Vite** - 构建工具
- **Ant Design 5** - UI 组件库
- **React Router** - 路由管理

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 预览生产构建

```bash
npm run preview
```

## 项目结构

```
admin-portal/
├── src/
│   ├── components/      # 组件
│   │   ├── Layout.tsx   # 主布局
│   │   ├── Header.tsx    # 顶部导航栏
│   │   └── Sidebar.tsx   # 侧边栏
│   ├── pages/           # 页面
│   │   └── KYCAudit.tsx # KYC审核页面
│   ├── App.tsx          # 应用入口
│   └── main.tsx         # 入口文件
├── index.html
└── package.json
```

## 开发说明

项目采用组件化开发，主要包含：

- **Layout**: 主布局组件，包含 Header、Sidebar 和 Content
- **Header**: 顶部导航栏，包含应用标题、面包屑、标签页和操作按钮
- **Sidebar**: 侧边栏导航菜单，支持折叠和展开
- **Pages**: 各个功能页面

## License

MIT

