import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import {
  Card,
  Button,
  Space,
  Input,
  Select,
  message,
  Spin,
  Typography,
} from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import type { StepKey, Language, PageConfig } from '../types/accountOpening'
import {
  getPageConfig,
  savePageConfig,
} from '../services/accountOpeningApi'
import ProtocolModuleConfig from '../components/ProtocolModuleConfig'
import FormFieldsConfig from '../components/FormFieldsConfig'
import QuestionnaireConfig from '../components/QuestionnaireConfig'
import './AccountOpeningDetailSettings.css'

const { Title } = Typography

const STEP_OPTIONS: Array<{ key: StepKey; label: string }> = [
  { key: 'create-account', label: '创建member账户' },
  { key: 'personal-info', label: '个人信息' },
  { key: 'trading-preference', label: '交易偏好' },
  { key: 'risk-assessment', label: '风险评估' },
  { key: 'success', label: '真实账户创建成功' },
  { key: 'kyc', label: 'KYC' },
]

const LANGUAGE_OPTIONS: Array<{ value: Language; label: string }> = [
  { value: 'zh-CN', label: '中文' },
  { value: 'en-US', label: 'English' },
  { value: 'th-TH', label: 'ภาษาไทย' },
  { value: 'vi-VN', label: 'Tiếng Việt' },
  { value: 'ms-MY', label: 'Bahasa Melayu' },
]

function AccountOpeningDetailSettings() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const regionCode = searchParams.get('region') || 'Global'
  const modeId = searchParams.get('mode') || 'mode-1'

  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [activeStep, setActiveStep] = useState<StepKey>('create-account')
  const [language, setLanguage] = useState<Language>('zh-CN')
  const [config, setConfig] = useState<PageConfig>({})

  useEffect(() => {
    loadConfig()
  }, [regionCode, modeId, activeStep, language])

  const loadConfig = async () => {
    setLoading(true)
    try {
      const data = await getPageConfig(regionCode, modeId, activeStep, language)
      setConfig(data)
    } catch (error) {
      message.error('加载配置失败')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await savePageConfig(regionCode, modeId, activeStep, language, config)
      message.success('配置已保存')
    } catch (error) {
      message.error('保存配置失败')
      console.error(error)
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    navigate('/platform/open-account/mode')
  }

  const renderConfigContent = () => {
    if (loading) {
      return (
        <div className="loading-container">
          <Spin size="large" />
        </div>
      )
    }

    switch (activeStep) {
      case 'create-account':
        return (
          <div className="config-content">
            <Card title="右侧页面标题展示配置" className="config-section">
              <Space direction="vertical" style={{ width: '100%' }} size="middle">
                <div>
                  <span>页面主标题：</span>
                  <Input
                    value={config.loginForm?.pageTitle}
                    onChange={e =>
                      setConfig({
                        ...config,
                        loginForm: {
                          ...config.loginForm!,
                          pageTitle: e.target.value,
                        },
                      })
                    }
                    placeholder="创建账号"
                    style={{ width: 300 }}
                  />
                </div>
                <div>
                  <span>登录文本：</span>
                  <Input
                    value={config.loginForm?.loginText}
                    onChange={e =>
                      setConfig({
                        ...config,
                        loginForm: {
                          ...config.loginForm!,
                          loginText: e.target.value,
                        },
                      })
                    }
                    placeholder="已有账号？"
                    style={{ width: 300 }}
                  />
                </div>
                <div>
                  <span>登录跳转文本：</span>
                  <Input
                    value={config.loginForm?.loginRedirectText}
                    onChange={e =>
                      setConfig({
                        ...config,
                        loginForm: {
                          ...config.loginForm!,
                          loginRedirectText: e.target.value,
                        },
                      })
                    }
                    placeholder="去登录"
                    style={{ width: 300 }}
                  />
                </div>
              </Space>
            </Card>

            <Card title="右侧页面字段表单配置" className="config-section">
              <FormFieldsConfig
                value={config.formFields}
                onChange={fields => setConfig({ ...config, formFields: fields })}
              />
            </Card>

            <ProtocolModuleConfig
              value={config.protocolModule}
              onChange={protocolModule => setConfig({ ...config, protocolModule })}
            />

            <div className="step-action-buttons">
              <Button type="primary" loading={saving} onClick={handleSave}>
                保存
              </Button>
            </div>
          </div>
        )

      case 'personal-info':
        return (
          <div className="config-content">
            <Card title="左侧页面标题展示配置" className="config-section">
              <Space direction="vertical" style={{ width: '100%' }} size="middle">
                <div>
                  <span>页面主标题：</span>
                  <Input
                    value={config.leftPageTitle?.mainTitle}
                    onChange={e =>
                      setConfig({
                        ...config,
                        leftPageTitle: {
                          ...config.leftPageTitle!,
                          mainTitle: e.target.value,
                        },
                      })
                    }
                    placeholder="身份验证"
                    style={{ width: 300 }}
                  />
                </div>
                <div>
                  <span>页面副标题：</span>
                  <Input
                    value={config.leftPageTitle?.subTitle}
                    onChange={e =>
                      setConfig({
                        ...config,
                        leftPageTitle: {
                          ...config.leftPageTitle!,
                          subTitle: e.target.value,
                        },
                      })
                    }
                    placeholder="完成身体认证，创建交易账号"
                    style={{ width: 400 }}
                  />
                </div>
              </Space>
            </Card>

            <Card title="右侧页面标题展示配置" className="config-section">
              <Space direction="vertical" style={{ width: '100%' }} size="middle">
                <div>
                  <span>页面主标题：</span>
                  <Input
                    value={config.rightPageTitle?.mainTitle}
                    onChange={e =>
                      setConfig({
                        ...config,
                        rightPageTitle: {
                          ...config.rightPageTitle!,
                          mainTitle: e.target.value,
                        },
                      })
                    }
                    placeholder="个人信息"
                    style={{ width: 300 }}
                  />
                </div>
                <div>
                  <span>页面副标题：</span>
                  <Input
                    value={config.rightPageTitle?.subTitle}
                    onChange={e =>
                      setConfig({
                        ...config,
                        rightPageTitle: {
                          ...config.rightPageTitle!,
                          subTitle: e.target.value,
                        },
                      })
                    }
                    placeholder="请填写您的基本个人信息"
                    style={{ width: 400 }}
                  />
                </div>
              </Space>
            </Card>

            <Card title="右侧页面字段表单配置" className="config-section">
              <FormFieldsConfig
                value={config.formFields}
                onChange={fields => setConfig({ ...config, formFields: fields })}
              />
            </Card>

            <ProtocolModuleConfig
              value={config.protocolModule}
              onChange={protocolModule => setConfig({ ...config, protocolModule })}
            />

            <div className="step-action-buttons">
              <Button type="primary" loading={saving} onClick={handleSave}>
                保存
              </Button>
            </div>
          </div>
        )

      case 'trading-preference':
        return (
          <div className="config-content">
            <Card title="右侧页面标题展示配置" className="config-section">
              <Space direction="vertical" style={{ width: '100%' }} size="middle">
                <div>
                  <span>页面主标题：</span>
                  <Input
                    value={config.rightPageTitle?.mainTitle}
                    onChange={e =>
                      setConfig({
                        ...config,
                        rightPageTitle: {
                          ...config.rightPageTitle!,
                          mainTitle: e.target.value,
                        },
                      })
                    }
                    placeholder="交易偏好"
                    style={{ width: 300 }}
                  />
                </div>
                <div>
                  <span>页面副标题：</span>
                  <Input
                    value={config.rightPageTitle?.subTitle}
                    onChange={e =>
                      setConfig({
                        ...config,
                        rightPageTitle: {
                          ...config.rightPageTitle!,
                          subTitle: e.target.value,
                        },
                      })
                    }
                    placeholder="设置您的交易账户偏好"
                    style={{ width: 400 }}
                  />
                </div>
              </Space>
            </Card>

            <Card title="右侧页面字段表单配置" className="config-section">
              <FormFieldsConfig
                value={config.formFields}
                onChange={fields => setConfig({ ...config, formFields: fields })}
              />
            </Card>

            <ProtocolModuleConfig
              value={config.protocolModule}
              onChange={protocolModule => setConfig({ ...config, protocolModule })}
            />

            <div className="step-action-buttons">
              <Button type="primary" loading={saving} onClick={handleSave}>
                保存
              </Button>
            </div>
          </div>
        )

      case 'risk-assessment':
        return (
          <div className="config-content">
            <Card title="页面信息配置" className="config-section">
              <Space direction="vertical" style={{ width: '100%' }} size="middle">
                <div>
                  <span>页面主标题：</span>
                  <Input
                    value={config.pageTitle?.mainTitle}
                    onChange={e =>
                      setConfig({
                        ...config,
                        pageTitle: {
                          ...config.pageTitle!,
                          mainTitle: e.target.value,
                        },
                      })
                    }
                    placeholder="风险评估"
                    style={{ width: 300 }}
                  />
                </div>
                <div>
                  <span>页面副标题：</span>
                  <Input
                    value={config.pageTitle?.subTitle}
                    onChange={e =>
                      setConfig({
                        ...config,
                        pageTitle: {
                          ...config.pageTitle!,
                          subTitle: e.target.value,
                        },
                      })
                    }
                    placeholder="请完成下列问卷以帮助我们评估您的风险偏好"
                    style={{ width: 500 }}
                  />
                </div>
              </Space>
            </Card>

            <QuestionnaireConfig
              value={config.questionnaires}
              onChange={questionnaires => setConfig({ ...config, questionnaires })}
              language={language}
            />

            <div className="step-action-buttons">
              <Button type="primary" loading={saving} onClick={handleSave}>
                保存
              </Button>
            </div>
          </div>
        )

      case 'success':
        return (
          <div className="config-content">
            <Card title="右侧页面标题展示配置" className="config-section">
              <Space direction="vertical" style={{ width: '100%' }} size="middle">
                <div>
                  <span>页面主标题：</span>
                  <Input
                    value={config.rightPageTitle?.mainTitle}
                    onChange={e =>
                      setConfig({
                        ...config,
                        rightPageTitle: {
                          ...config.rightPageTitle!,
                          mainTitle: e.target.value,
                        },
                      })
                    }
                    placeholder="恭喜，您的账户已创建成功"
                    style={{ width: 400 }}
                  />
                </div>
                <div>
                  <span>页面副标题：</span>
                  <Input
                    value={config.rightPageTitle?.subTitle}
                    onChange={e =>
                      setConfig({
                        ...config,
                        rightPageTitle: {
                          ...config.rightPageTitle!,
                          subTitle: e.target.value,
                        },
                      })
                    }
                    placeholder="继续完成身份认证可以体验完整的交易功能"
                    style={{ width: 500 }}
                  />
                </div>
              </Space>
            </Card>

            <div className="step-action-buttons">
              <Button type="primary" loading={saving} onClick={handleSave}>
                保存
              </Button>
            </div>
          </div>
        )

      case 'kyc':
        return (
          <div className="config-content">
            <Card title="需要进一步补充资料配置" className="config-section">
              <Space direction="vertical" style={{ width: '100%' }} size="middle">
                <div>
                  <span>页面主标题：</span>
                  <Input
                    value={config.pageTitle?.mainTitle}
                    onChange={e =>
                      setConfig({
                        ...config,
                        pageTitle: {
                          ...config.pageTitle!,
                          mainTitle: e.target.value,
                        },
                      })
                    }
                    placeholder="需要进一步补充资料"
                    style={{ width: 300 }}
                  />
                </div>
                <div>
                  <span>页面副标题：</span>
                  <Input
                    value={config.pageTitle?.subTitle}
                    onChange={e =>
                      setConfig({
                        ...config,
                        pageTitle: {
                          ...config.pageTitle!,
                          subTitle: e.target.value,
                        },
                      })
                    }
                    placeholder="为了加快审核，您还需要进一步补充身份证证件资料"
                    style={{ width: 500 }}
                  />
                </div>
              </Space>
            </Card>

            <Card title="上传证件配置" className="config-section">
              <Space direction="vertical" style={{ width: '100%' }} size="middle">
                <div>
                  <span>页面主标题：</span>
                  <Input
                    value={config.rightPageTitle?.mainTitle}
                    onChange={e =>
                      setConfig({
                        ...config,
                        rightPageTitle: {
                          ...config.rightPageTitle!,
                          mainTitle: e.target.value,
                        },
                      })
                    }
                    placeholder="上传证件"
                    style={{ width: 300 }}
                  />
                </div>
                <div>
                  <span>页面副标题：</span>
                  <Input
                    value={config.rightPageTitle?.subTitle}
                    onChange={e =>
                      setConfig({
                        ...config,
                        rightPageTitle: {
                          ...config.rightPageTitle!,
                          subTitle: e.target.value,
                        },
                      })
                    }
                    placeholder="请上传您的身份证正反面照片"
                    style={{ width: 400 }}
                  />
                </div>
              </Space>
            </Card>

            <div className="step-action-buttons">
              <Button type="primary" loading={saving} onClick={handleSave}>
                保存
              </Button>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="account-opening-detail-settings">
      <div className="page-header">
        <Button icon={<ArrowLeftOutlined />} onClick={handleCancel}>
          返回
        </Button>
        <Title level={2}>页面配置</Title>
      </div>

      <div className="step-tabs">
        <Space wrap>
          {STEP_OPTIONS.map(option => (
            <Button
              key={option.key}
              type={activeStep === option.key ? 'primary' : 'default'}
              onClick={() => setActiveStep(option.key)}
            >
              {option.label}
            </Button>
          ))}
        </Space>
      </div>

      <div className="language-selector">
        <Space>
          <span>语言：</span>
          <Select
            value={language}
            onChange={setLanguage}
            style={{ width: 150 }}
          >
            {LANGUAGE_OPTIONS.map(option => (
              <Select.Option key={option.value} value={option.value}>
                {option.label}
              </Select.Option>
            ))}
          </Select>
        </Space>
      </div>

      <div className="config-container">
        {renderConfigContent()}
      </div>
    </div>
  )
}

export default AccountOpeningDetailSettings

