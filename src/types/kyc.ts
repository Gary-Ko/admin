// KYC审核相关类型定义

export type KYCStatus = 'failed' | 'pending' | 'reviewing' | 'passed' | 'rejected'

export type ReviewStatus = 'pending' | 'passed' | 'rejected' | 'auto-failed'

export type Region = 'all' | 'asia' | 'europe' | 'america' | 'oceania'

export interface UserInfo {
  userId: string
  userName: string
  email: string
  phone: string
  country: string
  region: Region
  idCard: string
  sales?: string
}

export interface KYCInfo {
  kycId: string
  kycStatus: KYCStatus
  failedReason?: string
  submittedAt: string
  reviewedAt?: string
  reviewedBy?: string
  reviewResult?: 'passed' | 'rejected'
  reviewComment?: string
  reviewEvidence?: string[]
}

export interface KYCMaterials {
  idCardFront: string
  idCardBack: string
  selfie: string
  addressProof: string
}

export interface ReviewHistory {
  historyId: string
  status: ReviewStatus | 'auto-failed'
  reviewType: 'manual' | 'auto'
  autoReviewResult?: string
  reason?: string
  reviewedBy?: string
  reviewedAt?: string
  reviewComment?: string
  evidence?: string[]
}

export interface QuestionnaireModule {
  moduleName: string
  questions: Array<{
    question: string
    answer?: string
    standardAnswer?: string
    reference?: string
  }>
}

export interface AccountOpeningInfo {
  questionnaireResult: 'passed' | 'failed' | 'pending'
  questionnaireScore?: number
  submittedAt: string
  modules: QuestionnaireModule[]
  accountInfo: {
    accountType?: string
    leverage?: number
    createdAt?: string
    accountName?: string
  }
  // 账户审核独立状态
  reviewResult?: 'passed' | 'rejected'
  reviewedAt?: string
  reviewedBy?: string
  reviewComment?: string
  reviewEvidence?: string[]
}

export interface KYCReviewItem {
  user: UserInfo
  kyc: KYCInfo
  accountOpening?: {
    reviewResult?: 'passed' | 'rejected'
  }
}

export interface RiskAuxiliaryInfo {
  // 历史登录IP
  loginIPs: Array<{
    ip: string
    country: string
    city?: string
    loginTime: string
    device?: string
  }>
  // 风控评分
  riskScore?: {
    score: number
    level: 'low' | 'medium' | 'high' | 'critical'
    updatedAt: string
  }
  // 近期异常行为
  abnormalBehaviors?: Array<{
    type: string
    description: string
    occurredAt: string
    severity: 'low' | 'medium' | 'high'
  }>
  // 同设备账户
  sameDeviceAccounts?: Array<{
    userId: string
    userName: string
    accountStatus: string
  }>
  // 黑灰名单命中
  blacklistHits?: Array<{
    listType: 'blacklist' | 'greylist'
    reason: string
    matchedAt: string
  }>
  // 标签信息
  tags?: Array<{
    name: string
    color?: string
    category?: string
  }>
}

export interface KYCReviewDetail {
  user: UserInfo
  kyc: KYCInfo
  materials: KYCMaterials
  history: ReviewHistory[]
  accountOpening?: AccountOpeningInfo
  auxiliaryInfo?: RiskAuxiliaryInfo
}

export interface ListParams {
  page: number
  pageSize: number
  search?: string
  status?: ReviewStatus | 'all'
  region?: Region
  sales?: string
}

export interface ListResponse {
  list: KYCReviewItem[]
  total: number
  page: number
  pageSize: number
}

