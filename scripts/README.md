# 自动更新 PRD 文档脚本

## 功能说明

`update-prd.ts` 脚本用于自动更新 `Admin Portal_PRD.md` 文档。当菜单配置（`src/config/menu.ts`）发生变化时，脚本会自动：

1. 解析菜单配置和状态映射
2. 更新 PRD 文档中的功能模块总览表格
3. 更新 PRD 文档中的菜单结构
4. 更新变更记录

## 使用方法

### 手动运行

```bash
npm run update-prd
```

### 监听模式（自动更新）

```bash
npm run update-prd:watch
```

在监听模式下，脚本会监控 `src/config/menu.ts` 文件的变化，一旦检测到变化，会自动更新 PRD 文档。

## 菜单配置

菜单配置位于 `src/config/menu.ts`，包含两个导出：

1. **menuConfig**: 菜单结构配置
2. **menuStatusMap**: 菜单项状态映射（已实现/待开发）

### 添加新菜单项

1. 在 `menuConfig` 中添加新的菜单项
2. 在 `menuStatusMap` 中添加对应的状态
3. 运行 `npm run update-prd` 更新文档

### 更新菜单状态

修改 `menuStatusMap` 中对应菜单项的值为 `'已实现'` 或 `'待开发'`，然后运行更新脚本。

## 注意事项

- 脚本使用正则表达式解析 TypeScript 文件，请保持菜单配置的格式规范
- 菜单项的 `key` 和 `label` 必须使用单引号
- 修改菜单配置后，建议运行一次更新脚本确保文档同步

