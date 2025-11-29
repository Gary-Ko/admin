import { useState, useEffect } from 'react'
import { Card, Input, Button, Space, Select, message, List, Popconfirm } from 'antd'
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons'
import type { Protocol, ProtocolModule } from '../types/accountOpening'
import { getProtocolLibrary } from '../services/accountOpeningApi'
import './ProtocolModuleConfig.css'

interface ProtocolModuleConfigProps {
  value?: ProtocolModule
  onChange?: (value: ProtocolModule) => void
}

function ProtocolModuleConfig({ value, onChange }: ProtocolModuleConfigProps) {
  const [protocolLibrary, setProtocolLibrary] = useState<Protocol[]>([])
  const [selectedProtocolId, setSelectedProtocolId] = useState<string>('')
  const [protocolName, setProtocolName] = useState('')
  const [protocolUrl, setProtocolUrl] = useState('')
  // const [useLibrary, setUseLibrary] = useState(true)

  const currentValue = value || {
    prefixText: '我同意',
    protocols: [],
  }

  const loadProtocolLibrary = async () => {
    try {
      const library = await getProtocolLibrary()
      setProtocolLibrary(library)
    } catch (error) {
      console.error('加载协议库失败', error)
    }
  }

  useEffect(() => {
    loadProtocolLibrary()
  }, [])

  const handleProtocolSelect = (protocolId: string) => {
    const protocol = protocolLibrary.find(p => p.id === protocolId)
    if (protocol) {
      setProtocolName(protocol.name)
      setProtocolUrl(protocol.url)
    }
  }

  const handleAddProtocol = () => {
    if (!protocolName || !protocolUrl) {
      message.warning('请填写协议名称和链接')
      return
    }

    const newProtocol: Protocol = {
      id: `protocol-${Date.now()}`,
      name: protocolName,
      url: protocolUrl,
    }

    const updatedProtocols = [...currentValue.protocols, newProtocol]
    onChange?.({
      ...currentValue,
      protocols: updatedProtocols,
    })

    // 清空输入
    setProtocolName('')
    setProtocolUrl('')
    setSelectedProtocolId('')
  }

  const handleDeleteProtocol = (protocolId: string) => {
    const updatedProtocols = currentValue.protocols.filter(p => p.id !== protocolId)
    onChange?.({
      ...currentValue,
      protocols: updatedProtocols,
    })
  }

  const handlePrefixTextChange = (text: string) => {
    onChange?.({
      ...currentValue,
      prefixText: text,
    })
  }

  return (
    <Card title="协议同意模块配置" className="protocol-module-config">
      <div className="prefix-text-config">
        <span className="label">前缀文案：</span>
        <Input
          value={currentValue.prefixText}
          onChange={e => handlePrefixTextChange(e.target.value)}
          placeholder="我同意"
          style={{ width: 200 }}
        />
      </div>

      <div className="add-protocol-section">
        <div className="add-protocol-header">添加新协议</div>
        <Space direction="vertical" style={{ width: '100%' }} size="middle">
          <Space>
            <span>从协议库选择：</span>
            <Select
              value={selectedProtocolId}
              onChange={handleProtocolSelect}
              style={{ width: 200 }}
              placeholder="选择协议"
              allowClear
            >
              {protocolLibrary.map(protocol => (
                <Select.Option key={protocol.id} value={protocol.id}>
                  {protocol.name}
                </Select.Option>
              ))}
            </Select>
          </Space>
          <Space>
            <span>协议名称：</span>
            <Input
              value={protocolName}
              onChange={e => setProtocolName(e.target.value)}
              placeholder="用户协议"
              style={{ width: 200 }}
            />
          </Space>
          <Space>
            <span>跳转链接(URL)：</span>
            <Input
              value={protocolUrl}
              onChange={e => setProtocolUrl(e.target.value)}
              placeholder="https://example.com/user-agreement"
              style={{ width: 400 }}
            />
          </Space>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAddProtocol}
          >
            添加到列表
          </Button>
        </Space>
      </div>

      <div className="protocol-list-section">
        <div className="protocol-list-header">
          <span>已添加协议列表</span>
          <span className="protocol-count">（共 {currentValue.protocols.length} 条）</span>
        </div>
        <List
          dataSource={currentValue.protocols}
          renderItem={(protocol, _index) => (
            <List.Item className="protocol-item">
              <Space style={{ width: '100%' }}>
                <span className="drag-handle">⋮⋮</span>
                <span className="protocol-name">{protocol.name}</span>
                <span className="protocol-url">{protocol.url}</span>
                <Popconfirm
                  title="确定要删除这个协议吗？"
                  onConfirm={() => handleDeleteProtocol(protocol.id)}
                  okText="确定"
                  cancelText="取消"
                >
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    className="delete-btn"
                  />
                </Popconfirm>
              </Space>
            </List.Item>
          )}
        />
      </div>
    </Card>
  )
}

export default ProtocolModuleConfig

