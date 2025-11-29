import { useState, useEffect } from 'react'
import {
  Card,
  Button,
  Space,
  InputNumber,
  Select,
  Checkbox,
  message,
  Spin,
  Typography,
  Tag,
} from 'antd'
import { PlusOutlined, SaveOutlined } from '@ant-design/icons'
import type { GlobalSettings, Module } from '../types/questionnaire'
import {
  getGlobalSettings,
  saveGlobalSettings,
  getModules,
} from '../services/questionnaireApi'
import { mockRegions } from '../services/questionnaireApi'
import ModuleConfig from '../components/ModuleConfig'
import './QuestionnaireSettings.css'

const { Title } = Typography
// const { TextArea } = Input

function QuestionnaireSettings() {
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [settings, setSettings] = useState<GlobalSettings | null>(null)
  const [modules, setModules] = useState<Module[]>([])
  const [newRegionCode, setNewRegionCode] = useState<string>('')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [settingsData, modulesData] = await Promise.all([
        getGlobalSettings(),
        getModules(),
      ])
      setSettings(settingsData)
      setModules(modulesData)
    } catch (error) {
      message.error('加载配置失败')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!settings) return

    setSaving(true)
    try {
      await saveGlobalSettings(settings)
      message.success('配置已保存')
    } catch (error) {
      message.error('保存配置失败')
      console.error(error)
    } finally {
      setSaving(false)
    }
  }

  const handleAddRegion = () => {
    if (!newRegionCode.trim()) {
      message.warning('请输入区域代码')
      return
    }

    if (!settings) return

    const region = mockRegions.find(r => r.code === newRegionCode.trim().toUpperCase())
    if (!region) {
      message.warning('区域代码不存在')
      return
    }

    if (settings.blacklistRegions.includes(region.code)) {
      message.warning('该区域已在黑名单中')
      return
    }

    setSettings({
      ...settings,
      blacklistRegions: [...settings.blacklistRegions, region.code],
    })
    setNewRegionCode('')
    message.success('区域已添加')
  }

  const handleRemoveRegion = (code: string) => {
    if (!settings) return
    setSettings({
      ...settings,
      blacklistRegions: settings.blacklistRegions.filter(c => c !== code),
    })
    message.success('区域已移除')
  }

  const handleModuleToggle = (moduleId: string) => {
    if (!settings) return

    const currentModules = settings.decisionLogic.requiredModules
    const newModules = currentModules.includes(moduleId)
      ? currentModules.filter(id => id !== moduleId)
      : [...currentModules, moduleId]

    setSettings({
      ...settings,
      decisionLogic: {
        ...settings.decisionLogic,
        requiredModules: newModules,
      },
    })
  }

  if (loading) {
    return (
      <div className="loading-container">
        <Spin size="large" />
      </div>
    )
  }

  if (!settings) {
    return null
  }

  return (
    <div className="questionnaire-settings">
      <div className="page-header">
        <Title level={2}>问卷设置</Title>
      </div>

      <div className="settings-content">
        {/* 访问限制配置 */}
        <Card title="访问限制配置" className="settings-card">
          <Space direction="vertical" style={{ width: '100%' }} size="middle">
            <div>
              <span style={{ marginRight: 8 }}>黑名单区域：</span>
              <Space wrap>
                {settings.blacklistRegions.map(code => {
                  const region = mockRegions.find(r => r.code === code)
                  return (
                    <Tag
                      key={code}
                      closable
                      onClose={() => handleRemoveRegion(code)}
                      color="red"
                    >
                      {region ? `${region.name}(${code})` : code}
                    </Tag>
                  )
                })}
              </Space>
            </div>
            <div>
              <Space>
                <Select
                  value={newRegionCode}
                  onChange={setNewRegionCode}
                  placeholder="选择区域代码"
                  style={{ width: 200 }}
                  showSearch
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  options={mockRegions
                    .filter(r => !settings.blacklistRegions.includes(r.code))
                    .map(r => ({
                      value: r.code,
                      label: `${r.name}(${r.code})`,
                    }))}
                />
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAddRegion}>
                  添加
                </Button>
              </Space>
            </div>
            <div className="help-text">
              黑名单区域用户无法访问问卷。支持的区域代码：AU, CY, MU, SC, SVG
            </div>
          </Space>
        </Card>

        {/* 软提示阈值配置 */}
        <Card title="软提示阈值配置" className="settings-card">
          <Space direction="vertical" style={{ width: '100%' }} size="middle">
            <div>
              <span style={{ marginRight: 8 }}>全局限制警告次数：</span>
              <InputNumber
                value={settings.softWarningThreshold}
                onChange={value =>
                  setSettings({
                    ...settings,
                    softWarningThreshold: value || 0,
                  })
                }
                min={1}
                precision={0}
                style={{ width: 150 }}
              />
            </div>
            <div className="help-text">
              超过设置的警告次数后，系统将自动转为硬阻断
            </div>
          </Space>
        </Card>

        {/* 决策逻辑配置 */}
        <Card title="决策逻辑配置" className="settings-card">
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            <div>
              <span style={{ marginRight: 8 }}>逻辑运算符：</span>
              <Select
                value={settings.decisionLogic.logicOperator}
                onChange={value =>
                  setSettings({
                    ...settings,
                    decisionLogic: {
                      ...settings.decisionLogic,
                      logicOperator: value,
                    },
                  })
                }
                style={{ width: 150 }}
              >
                <Select.Option value="AND">AND（所有条件满足）</Select.Option>
                <Select.Option value="OR">OR（任一条件满足）</Select.Option>
              </Select>
            </div>
            <div>
              <div style={{ marginBottom: 8 }}>必须通过的模块：</div>
              <Space direction="vertical" style={{ width: '100%' }}>
                {modules.map(module => (
                  <Checkbox
                    key={module.moduleId}
                    checked={settings.decisionLogic.requiredModules.includes(module.moduleId)}
                    onChange={() => handleModuleToggle(module.moduleId)}
                  >
                    {module.moduleName} ({module.strategy === 'static' ? '固定题目' : '随机抽题'})
                  </Checkbox>
                ))}
              </Space>
            </div>
            <div className="help-text">
              定义哪些模块必须"通过"才能算作整体通过。至少选择一个模块。
            </div>
          </Space>
        </Card>

        <div className="action-buttons">
          <Button
            type="primary"
            icon={<SaveOutlined />}
            loading={saving}
            onClick={handleSave}
            size="large"
          >
            保存配置
          </Button>
        </div>

        {/* 模块配置 */}
        <ModuleConfig onModuleChange={setModules} />
      </div>
    </div>
  )
}

export default QuestionnaireSettings

