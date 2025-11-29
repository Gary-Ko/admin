// 开户设置相关类型定义

export interface Region {
  code: string
  name: string
}

export interface AuthStep {
  id: string
  name: string
  order: number
  icon?: string
}

export interface Mode {
  id: string
  name: string
  isActive: boolean
  authSteps: AuthStep[]
  modeStepUrl: string
}

export interface FormField {
  id: string
  index: number
  fieldName: string
  displayName: string
  defaultValue: string
  required: boolean
}

export interface Protocol {
  id: string
  name: string
  url: string
}

export interface ProtocolModule {
  prefixText: string
  protocols: Protocol[]
}

export interface PageTitle {
  mainTitle: string
  subTitle?: string
}

export interface LoginForm {
  pageTitle: string
  loginText: string
  loginRedirectText: string
}

export interface Questionnaire {
  id: string
  name: string
  description?: string
}

export interface PageConfig {
  // 页面标题配置
  pageTitle?: PageTitle
  // 左侧页面标题配置（部分步骤有）
  leftPageTitle?: PageTitle
  // 右侧页面标题配置
  rightPageTitle?: PageTitle
  // 登录表单配置（创建账户步骤）
  loginForm?: LoginForm
  // 表单字段配置
  formFields?: FormField[]
  // 协议同意模块配置
  protocolModule?: ProtocolModule
  // 问卷列表配置（风险评估步骤）
  questionnaires?: Questionnaire[]
}

export type StepKey =
  | 'create-account'
  | 'personal-info'
  | 'trading-preference'
  | 'risk-assessment'
  | 'success'
  | 'kyc'

export interface StepConfig {
  stepKey: StepKey
  stepName: string
  config: PageConfig
}

export type Language = 'zh-CN' | 'en-US' | 'th-TH' | 'vi-VN' | 'ms-MY'

export interface LanguageOption {
  value: Language
  label: string
  nativeLabel?: string
}

