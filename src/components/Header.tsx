import React, { useState, useEffect } from 'react'
import { Layout, Breadcrumb, Tabs, Input, Avatar, Badge, Space, Button } from 'antd'
import type { TabsProps } from 'antd'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  SearchOutlined,
  SettingOutlined,
  MoonOutlined,
  BellOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons'
import './Header.css'

const { Header: AntHeader } = Layout

interface HeaderProps {
  collapsed: boolean
  onToggle: () => void
  breadcrumbItems: string[]
}

interface TabItem {
  key: string
  label: string
  closable?: boolean
}

function Header({ collapsed, onToggle, breadcrumbItems }: HeaderProps) {
  const location = useLocation()
  const navigate = useNavigate()

  // 管理打开的标签页列表
  const [openTabs, setOpenTabs] = useState<TabItem[]>([
    { key: 'analysis', label: '分析页', closable: false },
    { key: 'kyc-audit', label: '账户审核', closable: true },
  ])

  // 根据当前路由确定activeKey
  const getActiveKey = () => {
    if (location.pathname.startsWith('/platform/open-account')) {
      return 'account-opening-settings'
    }
    if (location.pathname.startsWith('/kyc-audit') || location.pathname === '/') {
      return 'kyc-audit'
    }
    return 'analysis'
  }

  // 当路由变化时，自动添加对应的标签页
  useEffect(() => {
    const activeKey = getActiveKey()
    
    // 根据路由添加新标签页
    if (activeKey !== 'analysis') {
      setOpenTabs(prev => {
        const exists = prev.some(tab => tab.key === activeKey)
        if (exists) {
          return prev
        }
        
        let newTab: TabItem | null = null
        if (activeKey === 'account-opening-settings') {
          newTab = { key: 'account-opening-settings', label: '开户设置', closable: true }
        } else if (activeKey === 'kyc-audit') {
          newTab = { key: 'kyc-audit', label: '账户审核', closable: true }
        }
        
        if (newTab) {
          return [...prev, newTab]
        }
        return prev
      })
    }
  }, [location.pathname])

  const handleTabChange = (key: string) => {
    if (key === 'kyc-audit') {
      navigate('/kyc-audit')
    } else if (key === 'account-opening-settings') {
      navigate('/platform/open-account/mode')
    } else if (key === 'analysis') {
      navigate('/')
    }
  }

  const handleTabEdit = (targetKey: string | React.MouseEvent | React.KeyboardEvent, action: 'add' | 'remove') => {
    if (action === 'remove') {
      const key = typeof targetKey === 'string' ? targetKey : (targetKey.currentTarget as HTMLElement).dataset.tabKey || ''
      // 计算关闭后的标签页列表
      const newTabs = openTabs.filter(tab => tab.key !== key)
      
      // 如果关闭的是当前激活的标签页，需要导航到其他标签页
      if (key === getActiveKey()) {
        // 找到关闭后应该激活的标签页
        const currentIndex = openTabs.findIndex(tab => tab.key === key)
        let nextActiveKey: string
        
        if (currentIndex > 0) {
          // 激活前一个标签页
          nextActiveKey = openTabs[currentIndex - 1].key
        } else if (newTabs.length > 0) {
          // 激活第一个标签页
          nextActiveKey = newTabs[0].key
        } else {
          // 如果没有其他标签页，导航到首页
          nextActiveKey = 'analysis'
        }
        
        // 导航到新标签页
        handleTabChange(nextActiveKey)
      }
      
      // 更新标签页列表
      setOpenTabs(newTabs)
    }
  }

  // 将TabItem转换为TabsProps的items格式
  const tabItems: TabsProps['items'] = openTabs.map(tab => ({
    key: tab.key,
    label: tab.label,
    closable: tab.closable,
  }))

  return (
    <AntHeader className="app-header">
      <div className="header-left">
        <Button
          type="text"
          icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={onToggle}
          className="collapse-btn"
        />
        <span className="app-title">Singularity Storm</span>
        {breadcrumbItems.length > 0 && (
          <Breadcrumb className="breadcrumb" separator=">">
            {breadcrumbItems.map((item, index) => (
              <Breadcrumb.Item key={index}>{item}</Breadcrumb.Item>
            ))}
          </Breadcrumb>
        )}
        <Tabs
          className="header-tabs"
          items={tabItems}
          size="small"
          activeKey={getActiveKey()}
          onChange={handleTabChange}
          onEdit={handleTabEdit}
          type="editable-card"
          hideAdd
        />
      </div>
      <div className="header-right">
        <Space size="middle">
          <Input
            prefix={<SearchOutlined />}
            placeholder="搜索 K"
            className="search-input"
            allowClear
          />
          <Button type="text" icon={<SettingOutlined />} />
          <Button type="text" icon={<MoonOutlined />} />
          <Badge count={0} showZero>
            <Button type="text" icon={<BellOutlined />} />
          </Badge>
          <Avatar size="small" style={{ backgroundColor: '#87d068' }}>
            U
          </Avatar>
        </Space>
      </div>
    </AntHeader>
  )
}

export default Header

