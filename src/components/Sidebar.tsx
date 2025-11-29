import { Layout, Menu } from 'antd'
import type { MenuProps } from 'antd'
import { useLocation } from 'react-router-dom'
import './Sidebar.css'

const { Sider } = Layout

interface SidebarProps {
  collapsed: boolean
  menuItems: MenuProps['items']
  onMenuClick: MenuProps['onClick']
}

function Sidebar({ collapsed, menuItems, onMenuClick }: SidebarProps) {
  const location = useLocation()

  const getSelectedKeys = () => {
    if (location.pathname.includes('kyc-audit')) {
      return ['kyc-audit']
    }
    if (location.pathname.includes('platform/open-account')) {
      return ['account-opening-settings']
    }
    return []
  }

  const getOpenKeys = () => {
    if (location.pathname.includes('kyc-audit')) {
      return ['audit-tasks', 'customer-audit']
    }
    if (location.pathname.includes('platform/open-account')) {
      return ['platform-management']
    }
    return []
  }

  return (
    <Sider
      trigger={null}
      collapsible
      collapsed={collapsed}
      className="app-sidebar"
      width={240}
    >
      <Menu
        mode="inline"
        theme="light"
        items={menuItems}
        selectedKeys={getSelectedKeys()}
        defaultOpenKeys={getOpenKeys()}
        onClick={onMenuClick}
        className="sidebar-menu"
      />
      <div className="sidebar-footer">
        <div className="sidebar-controls">
          <span className="control-icon">⇄</span>
          <span className="control-icon">□</span>
        </div>
      </div>
    </Sider>
  )
}

export default Sidebar

