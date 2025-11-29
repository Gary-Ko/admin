// 菜单配置 - 用于自动生成PRD文档
import type { MenuProps } from 'antd'

export const menuConfig: MenuProps['items'] = [
  {
    key: 'overview',
    label: '品概览',
  },
  {
    key: 'audit-tasks',
    label: '审核任务',
    children: [
      {
        key: 'customer-audit',
        label: '客户审核',
        children: [
          {
            key: 'kyc-audit',
            label: '账户审核',
          },
          {
            key: 'binding-audit',
            label: '绑定审核',
          },
          {
            key: 'leverage-audit',
            label: '杠杆审核',
          },
          {
            key: 'agent-audit',
            label: '代理审核',
          },
        ],
      },
    ],
  },
  {
    key: 'customer-management',
    label: '客户管理',
  },
  {
    key: 'fund-management',
    label: '资金管理',
  },
  {
    key: 'ib-management',
    label: 'IB管理',
  },
  {
    key: 'notification-center',
    label: '通知中心',
  },
  {
    key: 'report-management',
    label: '报表管理',
  },
  {
    key: 'system-users',
    label: '系统用户',
  },
  {
    key: 'activity-log',
    label: '行为日志',
  },
  {
    key: 'platform-management',
    label: '平台管理',
    children: [
      {
        key: 'general-settings',
        label: '通用设置',
      },
      {
        key: 'trading-server-settings',
        label: '交易服务器设置',
      },
      {
        key: 'region-list',
        label: '区域列表',
      },
      {
        key: 'license-list',
        label: '牌照列表',
      },
      {
        key: 'region-basic-settings',
        label: '区域基本设置',
      },
      {
        key: 'notification-templates',
        label: '通知模板',
      },
      {
        key: 'account-opening-settings',
        label: '开户设置',
      },
      {
        key: 'approval-settings',
        label: '审批设置',
      },
      {
        key: 'fund-settings',
        label: '资金设置',
      },
      {
        key: 'commission-settings',
        label: '佣金设置',
      },
      {
        key: 'customization-config',
        label: '定制化配置',
      },
      {
        key: 'questionnaire-management',
        label: '问卷管理',
        children: [
          {
            key: 'questionnaire-list',
            label: '问卷列表',
          },
          {
            key: 'question-bank-list',
            label: '题库列表',
          },
        ],
      },
    ],
  },
  {
    key: 'test-form',
    label: 'Test Form',
  },
  {
    key: 'demo',
    label: '演示',
  },
  {
    key: 'projects',
    label: '项目',
  },
  {
    key: 'about',
    label: '关于',
  },
]

// 菜单项状态映射（用于PRD文档）
export const menuStatusMap: Record<string, '已实现' | '待开发'> = {
  'kyc-audit': '已实现',
  'overview': '待开发',
  'binding-audit': '待开发',
  'leverage-audit': '待开发',
  'agent-audit': '待开发',
  'customer-management': '待开发',
  'fund-management': '待开发',
  'ib-management': '待开发',
  'notification-center': '待开发',
  'report-management': '待开发',
  'system-users': '待开发',
  'activity-log': '待开发',
  'platform-management': '待开发',
  'general-settings': '待开发',
  'trading-server-settings': '待开发',
  'region-list': '待开发',
  'license-list': '待开发',
  'region-basic-settings': '待开发',
  'notification-templates': '待开发',
  'account-opening-settings': '待开发',
  'approval-settings': '待开发',
  'fund-settings': '待开发',
  'commission-settings': '待开发',
  'customization-config': '待开发',
  'questionnaire-management': '已实现',
  'questionnaire-list': '已实现',
  'question-bank-list': '已实现',
  'test-form': '待开发',
  'demo': '待开发',
  'projects': '待开发',
  'about': '待开发',
}

