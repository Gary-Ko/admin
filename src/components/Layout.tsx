import { useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Layout as AntLayout } from 'antd'
import type { MenuProps } from 'antd'
import Header from './Header'
import Sidebar from './Sidebar'
import { menuConfig } from '../config/menu'
import './Layout.css'

const { Content } = AntLayout

function Layout() {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  const menuItems: MenuProps['items'] = menuConfig

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    if (key === 'kyc-audit') {
      navigate('/kyc-audit')
    } else if (key === 'account-opening-settings') {
      navigate('/platform/open-account/mode')
    } else if (key === 'questionnaire-list') {
      navigate('/platform/questionnaire/list')
    } else if (key === 'question-bank-list') {
      navigate('/platform/questionnaire/question-bank')
    } else if (key === 'questionnaire-settings') {
      navigate('/platform/questionnaire/settings')
    }
  }

  const getBreadcrumbItems = () => {
    // 详情页路径匹配
    if (location.pathname.startsWith('/kyc-audit/') && location.pathname !== '/kyc-audit') {
      return ['审核任务', '客户审核', '账户审核', '用户详情']
    }
    // 处理动态路由
    if (location.pathname.startsWith('/platform/questionnaire/detail/')) {
      return ['平台管理', '问卷管理', '问卷详情']
    }
    if (location.pathname.startsWith('/platform/questionnaire/edit/')) {
      return ['平台管理', '问卷管理', '编辑问卷']
    }

    const pathMap: Record<string, string[]> = {
      '/': ['审核任务', '客户审核', '账户审核'],
      '/kyc-audit': ['审核任务', '客户审核', '账户审核'],
      '/platform/open-account/mode': ['平台管理', '开户设置', '模式设置'],
      '/platform/open-account/detail': ['平台管理', '开户设置', '页面配置'],
      '/platform/questionnaire/list': ['平台管理', '问卷管理', '问卷列表'],
      '/platform/questionnaire/create': ['平台管理', '问卷管理', '新建问卷'],
      '/platform/questionnaire/question-bank': ['平台管理', '问卷管理', '题库列表'],
      '/platform/questionnaire/settings': ['平台管理', '问卷管理', '问卷设置'],
    }
    return pathMap[location.pathname] || []
  }

  return (
    <AntLayout className="app-layout">
      <Sidebar collapsed={collapsed} menuItems={menuItems} onMenuClick={handleMenuClick} />
      <AntLayout className="site-layout">
        <Header
          collapsed={collapsed}
          onToggle={() => setCollapsed(!collapsed)}
          breadcrumbItems={getBreadcrumbItems()}
        />
        <Content className="site-layout-content">
          <Outlet />
        </Content>
      </AntLayout>
    </AntLayout>
  )
}

export default Layout

