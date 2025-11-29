#!/usr/bin/env node
/**
 * 自动更新 PRD 文档脚本
 * 当菜单配置发生变化时，自动更新 Admin Portal_PRD.md 文档
 */

import { readFileSync, writeFileSync, watch } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const rootDir = join(__dirname, '..')

// 菜单配置文件路径
const menuConfigPath = join(rootDir, 'src/config/menu.ts')
// PRD文档路径
const prdPath = join(rootDir, 'docs/prd/Admin Portal_PRD.md')

interface MenuItem {
  key: string
  label: string
  children?: MenuItem[]
}

interface MenuItemRaw {
  key: string
  label: string
  lineIndex: number
  indent: number
  hasChildren: boolean
}

/**
 * 解析菜单配置文件，提取菜单结构
 */
function parseMenuConfig(): { items: MenuItem[], statusMap: Record<string, string> } {
  const content = readFileSync(menuConfigPath, 'utf-8')
  const lines = content.split('\n')
  
  const statusMap: Record<string, string> = {}
  
  // 解析 statusMap
  const statusMapMatch = content.match(/export const menuStatusMap[^]*?=\s*\{([\s\S]*?)\}/m)
  if (statusMapMatch) {
    const statusMapContent = statusMapMatch[1]
    const statusMatches = statusMapContent.matchAll(/'([^']+)':\s*'([^']+)'/g)
    for (const match of statusMatches) {
      statusMap[match[1]] = match[2]
    }
  }
  
  // 找到 menuConfig 的开始和结束位置
  let configStart = -1
  let configEnd = -1
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('export const menuConfig')) {
      configStart = i
    }
    if (configStart >= 0 && lines[i].trim() === ']' && configEnd === -1) {
      configEnd = i
      break
    }
  }
  
  if (configStart === -1 || configEnd === -1) {
    throw new Error('无法找到 menuConfig 配置')
  }
  
  // 提取所有 key 和 label（它们可能不在同一行）
  const rawItems: MenuItemRaw[] = []
  let currentKey: string | null = null
  let currentKeyLine = -1
  let currentKeyIndent = -1
  
  for (let i = configStart; i <= configEnd; i++) {
    const line = lines[i]
    const trimmed = line.trim()
    const indent = line.match(/^(\s*)/)?.[1].length || 0
    
    // 检测 key
    const keyMatch = line.match(/key:\s*'([^']+)'/)
    if (keyMatch) {
      currentKey = keyMatch[1]
      currentKeyLine = i
      currentKeyIndent = indent
      continue
    }
    
    // 检测 label（可能在 key 的下一行或几行内）
    const labelMatch = line.match(/label:\s*'([^']+)'/)
    if (labelMatch && currentKey) {
      // 检查是否有 children（在当前行或后续几行）
      let hasChildren = false
      for (let j = i; j < Math.min(i + 10, lines.length); j++) {
        if (lines[j].includes('children:')) {
          hasChildren = true
          break
        }
        if (lines[j].trim() === '}' || lines[j].trim().startsWith('},')) {
          break
        }
      }
      
      rawItems.push({
        key: currentKey,
        label: labelMatch[1],
        lineIndex: currentKeyLine,
        indent: currentKeyIndent,
        hasChildren,
      })
      
      currentKey = null
      currentKeyLine = -1
      currentKeyIndent = -1
    }
    
    // 如果遇到新的对象开始，重置 currentKey
    if (trimmed === '{' && currentKey) {
      currentKey = null
    }
  }
  
  // 根据缩进构建树结构
  const items: MenuItem[] = []
  const stack: Array<{ item: MenuItem, indent: number }> = []
  
  for (const raw of rawItems) {
    const item: MenuItem = {
      key: raw.key,
      label: raw.label,
    }
    
    // 清理栈中比当前缩进更深的项
    while (stack.length > 0 && stack[stack.length - 1].indent >= raw.indent) {
      stack.pop()
    }
    
    if (stack.length === 0) {
      // 顶级菜单项
      items.push(item)
      if (raw.hasChildren) {
        stack.push({ item, indent: raw.indent })
      }
    } else {
      // 子菜单项
      const parent = stack[stack.length - 1].item
      if (!parent.children) {
        parent.children = []
      }
      parent.children.push(item)
      if (raw.hasChildren) {
        stack.push({ item, indent: raw.indent })
      }
    }
  }
  
  return { items, statusMap }
}

/**
 * 生成菜单结构文本（用于PRD文档）
 */
function generateMenuStructure(items: MenuItem[], statusMap: Record<string, string>, indent = 0): string {
  let result = ''
  const prefix = '  '.repeat(indent)
  
  for (const item of items) {
    const status = statusMap[item.key] || '待开发'
    const statusIcon = status === '已实现' ? '✅' : '⏳'
    result += `${prefix}- **${item.label}**（${statusIcon} ${status}）\n`
    
    if (item.children && item.children.length > 0) {
      result += generateMenuStructure(item.children, statusMap, indent + 1)
    }
  }
  
  return result
}

/**
 * 生成功能模块表格
 */
function generateFunctionTable(items: MenuItem[], statusMap: Record<string, string>): string {
  const flatItems: Array<{ key: string, label: string, path: string[] }> = []
  
  function flatten(items: MenuItem[], path: string[] = []) {
    for (const item of items) {
      const currentPath = [...path, item.label]
      flatItems.push({
        key: item.key,
        label: item.label,
        path: currentPath,
      })
      if (item.children) {
        flatten(item.children, currentPath)
      }
    }
  }
  
  flatten(items)
  
  let table = '| 功能模块 | 功能描述 | 优先级 | 状态 |\n'
  table += '|---------|---------|--------|------|\n'
  
  // 系统框架
  table += '| 系统框架 | 整体布局、导航系统、路由管理 | P0 | 已实现 |\n'
  
  // 菜单项
  for (const item of flatItems) {
    const status = statusMap[item.key] || '待开发'
    const priority = status === '已实现' ? 'P0' : item.key.includes('audit') ? 'P1' : 'P2'
    const fullPath = item.path.join(' > ')
    table += `| ${fullPath} | ${getModuleDescription(item.key)} | ${priority} | ${status} |\n`
  }
  
  return table
}

/**
 * 获取模块描述
 */
function getModuleDescription(key: string): string {
  const descriptions: Record<string, string> = {
    'overview': '数据概览和统计仪表盘',
    'kyc-audit': '账户审核列表、用户详情、审核操作',
    'binding-audit': '绑定操作审核功能',
    'leverage-audit': '杠杆申请审核功能',
    'agent-audit': '代理申请审核功能',
    'customer-management': '客户信息管理、客户查询',
    'fund-management': '资金流水、资金操作',
    'ib-management': 'IB信息管理、IB业绩统计',
    'notification-center': '系统通知、消息管理',
    'report-management': '业务报表、数据统计',
    'system-users': '用户管理、权限配置',
    'activity-log': '操作日志查询、审计',
    'platform-management': '系统配置、参数管理',
    'general-settings': '通用系统设置和基础配置',
    'trading-server-settings': '交易服务器配置和管理',
    'region-list': '区域信息列表管理',
    'license-list': '牌照信息列表管理',
    'region-basic-settings': '区域基础设置配置',
    'notification-templates': '通知模板配置和管理',
    'account-opening-settings': '开户相关设置配置',
    'approval-settings': '审批流程设置配置',
    'fund-settings': '资金相关设置配置',
    'commission-settings': '佣金相关设置配置',
    'customization-config': '定制化配置管理',
  }
  return descriptions[key] || '待补充功能描述'
}

/**
 * 更新PRD文档
 */
function updatePRD() {
  try {
    console.log('📖 开始更新 PRD 文档...')
    
    // 解析菜单配置
    const { items, statusMap } = parseMenuConfig()
    console.log(`📋 解析到 ${items.length} 个顶级菜单项`)
    if (items.length > 0) {
      const countChildren = (item: MenuItem): number => {
        return 1 + (item.children?.reduce((sum, child) => sum + countChildren(child), 0) || 0)
      }
      const totalItems = items.reduce((count, item) => count + countChildren(item), 0)
      console.log(`📋 共 ${totalItems} 个菜单项（包含子项）`)
    }
    
    // 读取PRD文档
    let prdContent = readFileSync(prdPath, 'utf-8')
    
    // 更新功能模块总览表格 - 更精确的匹配，避免重复
    const functionTableRegex = /(\| 功能模块 \| 功能描述 \| 优先级 \| 状态 \|\n\|-+\|-+\|-+\|-+\|\n)([\s\S]*?)(?=\n\n### 3\.2|\n## |$)/m
    const newFunctionTable = generateFunctionTable(items, statusMap)
    if (functionTableRegex.test(prdContent)) {
      // 先清理所有重复的表格
      prdContent = prdContent.replace(/\| 功能模块 \| 功能描述 \| 优先级 \| 状态 \|\n\|-+\|-+\|-+\|-+\|\n[\s\S]*?(?=\n\n### 3\.2|\n## |$)/gm, '')
      // 然后在正确位置插入新表格
      prdContent = prdContent.replace(/(### 3\.1 功能模块总览\n\n)/, `$1| 功能模块 | 功能描述 | 优先级 | 状态 |\n|---------|---------|--------|------|\n${newFunctionTable}\n\n`)
      console.log('✅ 已更新功能模块总览表格')
    }
    
    // 更新菜单结构 - 更精确的匹配，避免重复
    const menuStructureRegex = /(\*\*菜单结构：\*\*\n)([\s\S]*?)(?=\n\n\*\*交互流程：\*\*|\*\*交互流程：\*\*|$)/m
    const newMenuStructure = generateMenuStructure(items, statusMap)
    if (menuStructureRegex.test(prdContent)) {
      // 先清理所有重复的菜单结构
      prdContent = prdContent.replace(/\*\*菜单结构：\*\*\n[\s\S]*?(?=\n\n\*\*交互流程：\*\*|\*\*交互流程：\*\*|$)/gm, '')
      // 然后在正确位置插入新菜单结构
      prdContent = prdContent.replace(/(\*\*菜单结构：\*\*\n)/, `$1${newMenuStructure}\n`)
      console.log('✅ 已更新菜单结构')
    }
    
    // 更新变更记录
    const now = new Date().toISOString().split('T')[0]
    const newChangeRecord = `| ${now} | v1.0 | 自动更新：菜单配置变更 | 自动脚本 |`
    
    // 查找变更记录表格
    const changeTableRegex = /(\| 日期 \| 版本 \| 变更内容 \| 变更人 \|\n\|-+\|-+\|-+\|-+\|\n)([\s\S]*?)(?=\n## |$)/m
    if (changeTableRegex.test(prdContent)) {
      const match = prdContent.match(changeTableRegex)
      if (match) {
        const existingRecords = match[2]
        // 检查是否已有今天的记录
        if (!existingRecords.includes(now)) {
          prdContent = prdContent.replace(changeTableRegex, (match, header, records) => {
            return header + newChangeRecord + '\n' + records
          })
          console.log('✅ 已更新变更记录')
        }
      }
    }
    
    // 写入文件
    writeFileSync(prdPath, prdContent, 'utf-8')
    console.log('✅ PRD 文档更新完成！')
    console.log(`📄 文档路径: ${prdPath}`)
    
  } catch (error) {
    console.error('❌ 更新 PRD 文档失败:', error)
    if (error instanceof Error) {
      console.error('错误详情:', error.message)
      console.error('堆栈:', error.stack)
    }
    process.exit(1)
  }
}

// 主函数
function main() {
  const args = process.argv.slice(2)
  const watchMode = args.includes('--watch') || args.includes('-w')
  
  if (watchMode) {
    console.log('👀 监听模式已启动，监控菜单配置文件变化...')
    console.log(`📁 监控文件: ${menuConfigPath}`)
    updatePRD()
    
    watch(menuConfigPath, { persistent: true }, (eventType) => {
      if (eventType === 'change') {
        console.log('\n📝 检测到菜单配置文件变化，正在更新 PRD...')
        setTimeout(updatePRD, 500) // 延迟500ms确保文件写入完成
      }
    })
    
    console.log('\n按 Ctrl+C 退出监听模式')
  } else {
    updatePRD()
  }
}

main()
