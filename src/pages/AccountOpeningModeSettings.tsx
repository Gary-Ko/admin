import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Card,
  Select,
  Button,
  message,
  Space,
  Typography,
  Spin,
} from 'antd'
import {
  SettingOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
} from '@ant-design/icons'
import type { Region, Mode } from '../types/accountOpening'
import {
  getRegions,
  getModes,
  updateMode,
} from '../services/accountOpeningApi'
import './AccountOpeningModeSettings.css'

const { Title } = Typography

function AccountOpeningModeSettings() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [regions, setRegions] = useState<Region[]>([])
  const [selectedRegion, setSelectedRegion] = useState<string>('Global')
  const [modes, setModes] = useState<Mode[]>([])
  const [currentModeId, setCurrentModeId] = useState<string | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    if (selectedRegion) {
      loadModes()
    }
  }, [selectedRegion])

  const loadData = async () => {
    setLoading(true)
    try {
      const regionsData = await getRegions()
      setRegions(regionsData)
      if (regionsData.length > 0) {
        setSelectedRegion(regionsData[0].code)
      }
    } catch (error) {
      message.error('加载区域数据失败')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const loadModes = async () => {
    setLoading(true)
    try {
      const modesData = await getModes(selectedRegion)
      setModes(modesData)
      const activeMode = modesData.find(m => m.isActive)
      if (activeMode) {
        setCurrentModeId(activeMode.id)
      }
    } catch (error) {
      message.error('加载模式数据失败')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleRegionChange = (regionCode: string) => {
    setSelectedRegion(regionCode)
    message.success(`已切换到 ${regions.find(r => r.code === regionCode)?.name || regionCode}`)
  }

  const handleActivateMode = async (modeId: string) => {
    try {
      await updateMode(selectedRegion, modeId, { isActive: true })
      await loadModes()
      message.success('模式已激活')
    } catch (error) {
      message.error('激活模式失败')
      console.error(error)
    }
  }

  const handleMoveStep = async (modeId: string, stepId: string, direction: 'up' | 'down') => {
    const mode = modes.find(m => m.id === modeId)
    if (!mode) return

    const steps = [...mode.authSteps]
    const stepIndex = steps.findIndex(s => s.id === stepId)

    if (direction === 'up' && stepIndex > 0) {
      ;[steps[stepIndex], steps[stepIndex - 1]] = [steps[stepIndex - 1], steps[stepIndex]]
      steps[stepIndex].order = stepIndex + 1
      steps[stepIndex - 1].order = stepIndex
    } else if (direction === 'down' && stepIndex < steps.length - 1) {
      ;[steps[stepIndex], steps[stepIndex + 1]] = [steps[stepIndex + 1], steps[stepIndex]]
      steps[stepIndex].order = stepIndex + 1
      steps[stepIndex + 1].order = stepIndex + 2
    }

    try {
      await updateMode(selectedRegion, modeId, { authSteps: steps })
      await loadModes()
      message.success('步骤顺序已更新')
    } catch (error) {
      message.error('更新步骤顺序失败')
      console.error(error)
    }
  }

  const handleSaveMode = async (modeId: string) => {
    try {
      await updateMode(selectedRegion, modeId, {})
      message.success('模式配置已保存')
    } catch (error) {
      message.error('保存模式配置失败')
      console.error(error)
    }
  }

  const handlePageConfig = (modeId: string) => {
    navigate(`/platform/open-account/detail?region=${selectedRegion}&mode=${modeId}`)
  }

  // const selectedRegionName = regions.find(r => r.code === selectedRegion)?.name || selectedRegion
  const currentMode = modes.find(m => m.id === currentModeId)

  return (
    <div className="account-opening-mode-settings">
      <div className="page-header">
        <Title level={2}>开户模式设置</Title>
      </div>

      <div className="region-selector">
        <Space>
          <span>当前区域：</span>
          <Select
            value={selectedRegion}
            onChange={handleRegionChange}
            style={{ width: 200 }}
            loading={loading}
          >
            {regions.map(region => (
              <Select.Option key={region.code} value={region.code}>
                {region.name} ({region.code})
              </Select.Option>
            ))}
          </Select>
        </Space>
      </div>

      {loading && modes.length === 0 ? (
        <div className="loading-container">
          <Spin size="large" />
        </div>
      ) : (
        <>
          <div className="modes-container">
            {modes.map(mode => (
              <Card
                key={mode.id}
                className={`mode-card ${mode.isActive ? 'active' : ''}`}
                title={mode.name}
                extra={
                  <Space>
                    {!mode.isActive && (
                      <Button
                        type="primary"
                        onClick={() => handleActivateMode(mode.id)}
                      >
                        选择当前模式
                      </Button>
                    )}
                    <Button
                      icon={<SettingOutlined />}
                      onClick={() => handlePageConfig(mode.id)}
                    >
                      页面配置
                    </Button>
                    {!mode.isActive && (
                      <Button onClick={() => handleSaveMode(mode.id)}>保存</Button>
                    )}
                  </Space>
                }
              >
                <div className="auth-steps-section">
                  <div className="steps-header">
                    <span>认证步骤配置</span>
                    <span className="steps-hint">（可调整步骤顺序）</span>
                  </div>
                  <div className="steps-list">
                    {mode.authSteps
                      .sort((a, b) => a.order - b.order)
                      .map((step, index) => (
                        <div key={step.id} className="step-item">
                          <span className="step-order">{step.order}</span>
                          <span className="step-name">{step.name}</span>
                          <Space className="step-actions">
                            <Button
                              type="text"
                              size="small"
                              icon={<ArrowUpOutlined />}
                              disabled={index === 0}
                              onClick={() => handleMoveStep(mode.id, step.id, 'up')}
                            />
                            <Button
                              type="text"
                              size="small"
                              icon={<ArrowDownOutlined />}
                              disabled={index === mode.authSteps.length - 1}
                              onClick={() => handleMoveStep(mode.id, step.id, 'down')}
                            />
                          </Space>
                        </div>
                      ))}
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <div className="current-mode-display">
            <Card>
              <Space>
                <span>当前激活模式：</span>
                <strong>{currentMode?.name || '未选择'}</strong>
              </Space>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}

export default AccountOpeningModeSettings

