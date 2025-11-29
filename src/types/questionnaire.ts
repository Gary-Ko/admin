// 问卷管理相关类型定义

export interface Region {
  code: string
  name: string
}

export interface GlobalSettings {
  blacklistRegions: string[] // 区域代码列表，如：['AU', 'CY', 'MU', 'SC', 'SVG']
  softWarningThreshold: number // 软提示阈值
  decisionLogic: {
    requiredModules: string[] // 必须通过的模块ID列表
    logicOperator: 'AND' | 'OR' // 逻辑运算符
  }
}

// 通过规则类型
export type PassRuleType = 'unlimited' | 'minCorrect' | 'minScore'

export interface PassRule {
  type: PassRuleType
  minCorrectCount?: number // 最少答对题数（type为minCorrect时必填）
  minScore?: number // 最低及格分数（type为minScore时必填）
}

// 重试规则类型
export type RetryRuleType = 'unlimited' | 'maxAttempts'

export interface CoolingRule {
  attemptNumber: number // 尝试次数
  waitDays: number // 等待天数
}

export interface RetryRule {
  type: RetryRuleType
  maxAttempts?: number // 最大尝试次数（type为maxAttempts时必填）
  enableCustomerService?: boolean // 最大尝试次数失败后联系客服解锁
  enableCoolingRule?: boolean // 冷却规则
  coolingRules?: CoolingRule[] // 冷却规则列表
}

// 用户确认告知配置
export interface HardBlockConfig {
  enabled: boolean
  promptMessage?: string // 阻断提示语
}

export interface SoftPromptConfig {
  enabled: boolean
  blockAfterExceed: boolean // 超过次数直接阻断
  softPromptText?: string // 软提示文案
  blockPromptText?: string // 阻断提示文案
}

export interface ComplianceCheckConfig {
  logicOperator: 'AND' | 'OR'
  hardBlock?: HardBlockConfig
  softPrompt?: SoftPromptConfig
}

export interface UserConfirmation {
  enabled: boolean
}

// 合规校验条件
export interface ComplianceCondition {
  questionId: string
  optionIds?: string[]
}

// 合规校验规则
export interface ComplianceRule {
  ruleId: string
  conditionLogicOperator: 'AND' | 'OR' // 条件和条件之间的逻辑运算符
  conditions: ComplianceCondition[] // 条件列表
}

// 模块级合规校验配置
export interface ModuleComplianceCheck {
  hardBlock?: {
    enabled: boolean
    ruleLogicOperator: 'AND' | 'OR' // 规则和规则之间的逻辑运算符
    rules: ComplianceRule[] // 规则列表
    promptMessage: string // 失败提示词
  }
  softBlock?: {
    enabled: boolean
    ruleLogicOperator: 'AND' | 'OR' // 规则和规则之间的逻辑运算符
    rules: ComplianceRule[] // 规则列表
    softPromptText: string // 软阻断提示语
    exceedCount: number // 超过x次
    enableHardBlock: boolean // 超过x次后直接硬阻断
    hardBlockPromptText?: string // 硬阻断提示语
  }
}

// 题目选项
export interface QuestionOption {
  optionId: string
  optionText: string
  isCorrect?: boolean // 是否为正确答案（通过规则为minCorrect时）
  score?: number // 分值（通过规则为minScore时）
  remark?: string // 备注（通过规则为unlimited时）
}

// 跳题逻辑
export interface SkipLogic {
  optionId: string // 选择的选项ID
  targetQuestionIds: string[] // 跳转至的题目ID列表
}

// 题目合规校验
export interface QuestionComplianceCheck {
  logicOperator: 'AND' | 'OR' // 条件和条件之间的逻辑运算符
  hardBlock?: {
    enabled: boolean
    conditions: ComplianceCondition[] // 条件列表
    promptMessage: string // 阻断提示语
  }
  softPrompt?: {
    enabled: boolean
    conditions: ComplianceCondition[] // 条件列表
    exceedCount?: number // 超过软提示次数
    blockAfterExceed: boolean // 超过次数直接阻断
    softPromptText: string // 软提示文案
    blockPromptText?: string // 阻断提示文案
  }
}

export interface Question {
  questionId: string
  questionText: string
  questionType: 'single_choice' | 'multiple_choice' | 'short_answer'
  options?: QuestionOption[] // 选项列表（单选/多选时必填）
  skipLogic?: SkipLogic[] // 跳题逻辑列表
  complianceCheck?: QuestionComplianceCheck // 合规校验配置
  order: number // 题目顺序
  createdAt?: string
  updatedAt?: string
}

export interface LogicRule {
  visibility?: VisibilityRule
  routing?: RoutingRule
  branching?: BranchingRule
  validation?: ValidationRule
}

export interface VisibilityRule {
  condition: string // 条件表达式
  show: boolean
}

export interface RoutingRule {
  condition?: string
  target: string // 目标题目ID或模块ID
  default?: boolean // 是否为默认跳转
}

export interface BranchingRule {
  paths: Array<{
    condition: string
    target: string
  }>
  mergeAt: string // 归拢点
}

export interface ValidationRule {
  type: 'hard_stop' | 'soft_warning'
  condition: string
  message?: string
}

export interface QuestionPool {
  poolId: string
  poolName: string
  description?: string
  questions: Array<{
    questionId: string
    questionText: string
    questionType: 'single_choice' | 'multiple_choice' | 'short_answer'
    options?: QuestionOption[]
    [key: string]: any
  }>
  createdAt: string
  updatedAt: string
}

export interface Module {
  moduleId: string
  moduleName: string
  strategy: 'static' | 'random_pool'
  poolConfig?: {
    poolId: string
    drawCount: number
    avoidRepeats: boolean
  }
  questions?: Question[] // 固定题目时使用
  passRule: PassRule // 通过规则
  retryRule: RetryRule // 重试规则
  userConfirmation: UserConfirmation // 用户确认告知
  complianceCheck?: ModuleComplianceCheck // 合规校验
  status: 'active' | 'inactive'
  createdAt: string
  updatedAt: string
}

export interface Questionnaire {
  questionnaireId: string
  questionnaireName: string
  regions: string[] // 归属区域列表
  language: Language[] // 语言列表
  remark?: string // 备注
  userVisible: boolean // 用户是否可见
  moduleName: string // 问卷模块名称
  status: 'draft' | 'enabled' | 'disabled' // 草稿/启用/停用
  version?: string // 版本号
  createdBy?: string // 创建人
  latestOperator?: string // 最新操作人
  latestOperationTime?: string // 最新操作时间
  createdAt: string
  updatedAt: string
  modules: Module[]
  languages: Language[] // 支持的语言列表（兼容字段）
  description?: string // 兼容字段
}

export type Language = 'zh-CN' | 'en-US' | 'th-TH' | 'vi-VN' | 'ms-MY'

export interface QuestionnaireListParams {
  page: number
  pageSize: number
  search?: string // 问卷名称搜索
  region?: string // 归属区域筛选
  status?: 'draft' | 'enabled' | 'disabled' | 'all' // 状态筛选
  createdBy?: string // 创建人筛选
  sortBy?: 'time' | 'name' // 排序字段
  sortOrder?: 'asc' | 'desc' // 排序方向
}

export interface QuestionnaireListResponse {
  list: Questionnaire[]
  total: number
}

