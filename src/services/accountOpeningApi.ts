// 开户设置 API 服务 - 模拟数据

import type {
  Region,
  Mode,
  PageConfig,
  StepKey,
  Language,
  Protocol,
  Questionnaire,
} from '../types/accountOpening'

// 模拟延迟
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// 模拟区域数据
export const mockRegions: Region[] = [
  { code: 'Global', name: '全球' },
  { code: 'CN', name: '中国' },
  { code: 'US', name: '美国' },
  { code: 'EU', name: '欧洲' },
  { code: 'ASIA', name: '亚洲' },
]

// 模拟模式数据
export const mockModes: Record<string, Mode[]> = {
  Global: [
    {
      id: 'mode-1',
      name: '模式1',
      isActive: true,
      authSteps: [
        { id: 'step-1', name: '个人资料', order: 1 },
        { id: 'step-2', name: '交易偏好', order: 2 },
        { id: 'step-3', name: '风险评估', order: 3 },
      ],
      modeStepUrl: '/images/mode-1-preview.png',
    },
    {
      id: 'mode-2',
      name: '模式2',
      isActive: false,
      authSteps: [
        { id: 'step-1', name: '个人资料', order: 1 },
        { id: 'step-2', name: '交易偏好', order: 2 },
        { id: 'step-3', name: '风险评估', order: 3 },
      ],
      modeStepUrl: '/images/mode-2-preview.png',
    },
  ],
}

// 默认协议库
export const mockProtocolLibrary: Protocol[] = [
  { id: 'protocol-1', name: '用户协议', url: 'https://example.com/user-agreement' },
  { id: 'protocol-2', name: '隐私政策', url: 'https://example.com/privacy' },
  { id: 'protocol-3', name: '风险披露声明', url: '/docs/risk.pdf' },
  { id: 'protocol-4', name: '服务条款', url: 'https://example.com/terms' },
]

// 默认页面配置
const defaultConfigs: Record<StepKey, PageConfig> = {
  'create-account': {
    loginForm: {
      pageTitle: '创建账号',
      loginText: '已有账号？',
      loginRedirectText: '去登录',
    },
    formFields: [],
    protocolModule: {
      prefixText: '我同意',
      protocols: [
        { id: 'protocol-1', name: '用户协议', url: 'https://example.com/user-agreement' },
        { id: 'protocol-2', name: '隐私政策', url: 'https://example.com/privacy' },
        { id: 'protocol-3', name: '风险披露声明', url: '/docs/risk.pdf' },
      ],
    },
  },
  'personal-info': {
    leftPageTitle: {
      mainTitle: '身份验证',
      subTitle: '完成身体认证，创建交易账号',
    },
    rightPageTitle: {
      mainTitle: '个人信息',
      subTitle: '请填写您的基本个人信息',
    },
    formFields: [
      {
        id: 'field-1',
        index: 1,
        fieldName: '国家',
        displayName: '选择国家',
        defaultValue: '',
        required: true,
      },
      {
        id: 'field-2',
        index: 2,
        fieldName: '性别',
        displayName: '性别',
        defaultValue: '',
        required: true,
      },
      {
        id: 'field-3',
        index: 3,
        fieldName: '名字',
        displayName: '请输入名字',
        defaultValue: '',
        required: true,
      },
      {
        id: 'field-4',
        index: 4,
        fieldName: '姓氏',
        displayName: '请输入姓氏',
        defaultValue: '',
        required: true,
      },
    ],
    protocolModule: {
      prefixText: '我同意',
      protocols: [
        { id: 'protocol-1', name: '用户协议', url: 'https://example.com/user-agreement' },
        { id: 'protocol-2', name: '隐私政策', url: 'https://example.com/privacy' },
      ],
    },
  },
  'trading-preference': {
    rightPageTitle: {
      mainTitle: '交易偏好',
      subTitle: '设置您的交易账户偏好',
    },
    formFields: [],
    protocolModule: {
      prefixText: '我同意',
      protocols: [
        { id: 'protocol-1', name: '用户协议', url: 'https://example.com/user-agreement' },
      ],
    },
  },
  'risk-assessment': {
    pageTitle: {
      mainTitle: '风险评估',
      subTitle: '请完成下列问卷以帮助我们评估您的风险偏好',
    },
    questionnaires: [
      { id: 'q-1', name: '风险承受能力评估问卷', description: '评估用户的风险承受能力' },
    ],
  },
  success: {
    rightPageTitle: {
      mainTitle: '恭喜，您的账户已创建成功',
      subTitle: '继续完成身份认证可以体验完整的交易功能',
    },
  },
  kyc: {
    pageTitle: {
      mainTitle: '需要进一步补充资料',
      subTitle: '为了加快审核，您还需要进一步补充身份证证件资料',
    },
  },
}

// 存储配置数据（模拟数据库）
const configStore: Record<string, Record<StepKey, Record<Language, PageConfig>>> = {}

// 获取区域列表
export async function getRegions(): Promise<Region[]> {
  await delay(300)
  return mockRegions
}

// 获取模式列表
export async function getModes(regionCode: string): Promise<Mode[]> {
  await delay(500)
  return mockModes[regionCode] || mockModes.Global
}

// 更新模式（激活、保存步骤顺序等）
export async function updateMode(regionCode: string, modeId: string, updates: Partial<Mode>): Promise<void> {
  await delay(800)
  const modes = mockModes[regionCode] || mockModes.Global
  const mode = modes.find(m => m.id === modeId)
  if (mode) {
    Object.assign(mode, updates)
    // 如果激活了某个模式，取消其他模式的激活状态
    if (updates.isActive === true) {
      modes.forEach(m => {
        if (m.id !== modeId) {
          m.isActive = false
        }
      })
    }
  }
}

// 获取页面配置
export async function getPageConfig(
  regionCode: string,
  _modeId: string,
  stepKey: StepKey,
  language: Language = 'zh-CN'
): Promise<PageConfig> {
  await delay(500)
  // const key = `${regionCode}-${modeId}-${stepKey}-${language}`
  if (configStore[regionCode]?.[stepKey]?.[language]) {
    return configStore[regionCode][stepKey][language]
  }
  return defaultConfigs[stepKey] || {}
}

// 保存页面配置
export async function savePageConfig(
  regionCode: string,
  _modeId: string,
  stepKey: StepKey,
  language: Language,
  config: PageConfig
): Promise<void> {
  await delay(800)
  if (!configStore[regionCode]) {
    configStore[regionCode] = {} as Record<StepKey, Record<Language, PageConfig>>
  }
  if (!configStore[regionCode][stepKey]) {
    configStore[regionCode][stepKey] = {} as Record<Language, PageConfig>
  }
  configStore[regionCode][stepKey][language] = config
}

// 获取协议库
export async function getProtocolLibrary(): Promise<Protocol[]> {
  await delay(300)
  return mockProtocolLibrary
}

// 模拟问卷库数据（支持多语言）
const mockQuestionnaireLibraryByLanguage: Record<Language, Questionnaire[]> = {
  'zh-CN': [
    { id: 'q-1', name: '风险承受能力评估问卷', description: '评估用户的风险承受能力' },
    { id: 'q-2', name: '投资经验评估问卷', description: '评估用户的投资经验水平' },
    { id: 'q-3', name: '财务状况评估问卷', description: '评估用户的财务状况' },
    { id: 'q-4', name: '交易知识测试问卷', description: '测试用户的交易知识水平' },
    { id: 'q-5', name: '投资目标问卷', description: '了解用户的投资目标' },
  ],
  'en-US': [
    { id: 'q-1', name: 'Risk Tolerance Assessment', description: 'Assess user risk tolerance' },
    { id: 'q-2', name: 'Investment Experience Assessment', description: 'Assess user investment experience' },
    { id: 'q-3', name: 'Financial Status Assessment', description: 'Assess user financial status' },
    { id: 'q-4', name: 'Trading Knowledge Test', description: 'Test user trading knowledge' },
    { id: 'q-5', name: 'Investment Goals Questionnaire', description: 'Understand user investment goals' },
  ],
  'th-TH': [
    { id: 'q-1', name: 'แบบประเมินความสามารถในการรับความเสี่ยง', description: 'ประเมินความสามารถในการรับความเสี่ยงของผู้ใช้' },
    { id: 'q-2', name: 'แบบประเมินประสบการณ์การลงทุน', description: 'ประเมินระดับประสบการณ์การลงทุนของผู้ใช้' },
    { id: 'q-3', name: 'แบบประเมินสถานะทางการเงิน', description: 'ประเมินสถานะทางการเงินของผู้ใช้' },
    { id: 'q-4', name: 'แบบทดสอบความรู้การซื้อขาย', description: 'ทดสอบระดับความรู้การซื้อขายของผู้ใช้' },
    { id: 'q-5', name: 'แบบสอบถามเป้าหมายการลงทุน', description: 'ทำความเข้าใจเป้าหมายการลงทุนของผู้ใช้' },
  ],
  'vi-VN': [
    { id: 'q-1', name: 'Bảng đánh giá khả năng chấp nhận rủi ro', description: 'Đánh giá khả năng chấp nhận rủi ro của người dùng' },
    { id: 'q-2', name: 'Bảng đánh giá kinh nghiệm đầu tư', description: 'Đánh giá trình độ kinh nghiệm đầu tư của người dùng' },
    { id: 'q-3', name: 'Bảng đánh giá tình hình tài chính', description: 'Đánh giá tình hình tài chính của người dùng' },
    { id: 'q-4', name: 'Bài kiểm tra kiến thức giao dịch', description: 'Kiểm tra trình độ kiến thức giao dịch của người dùng' },
    { id: 'q-5', name: 'Bảng câu hỏi mục tiêu đầu tư', description: 'Tìm hiểu mục tiêu đầu tư của người dùng' },
  ],
  'ms-MY': [
    { id: 'q-1', name: 'Penilaian Toleransi Risiko', description: 'Menilai toleransi risiko pengguna' },
    { id: 'q-2', name: 'Penilaian Pengalaman Pelaburan', description: 'Menilai tahap pengalaman pelaburan pengguna' },
    { id: 'q-3', name: 'Penilaian Status Kewangan', description: 'Menilai status kewangan pengguna' },
    { id: 'q-4', name: 'Ujian Pengetahuan Dagangan', description: 'Menguji tahap pengetahuan dagangan pengguna' },
    { id: 'q-5', name: 'Soal Selidik Matlamat Pelaburan', description: 'Memahami matlamat pelaburan pengguna' },
  ],
}

// 获取问卷库（根据语言）
export async function getQuestionnaireLibrary(language: Language = 'zh-CN'): Promise<Questionnaire[]> {
  await delay(300)
  return mockQuestionnaireLibraryByLanguage[language] || mockQuestionnaireLibraryByLanguage['zh-CN']
}

