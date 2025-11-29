// 问卷管理 API 服务 - 模拟数据

import type {
  GlobalSettings,
  QuestionPool,
  Question,
  Module,
  Questionnaire,
  QuestionnaireListParams,
  QuestionnaireListResponse,
} from '../types/questionnaire'

// 模拟延迟
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// 模拟区域数据
export const mockRegions: Array<{ code: string; name: string }> = [
  { code: 'AU', name: '澳大利亚' },
  { code: 'CY', name: '塞浦路斯' },
  { code: 'MU', name: '毛里求斯' },
  { code: 'SC', name: '塞舌尔' },
  { code: 'SVG', name: '圣文森特和格林纳丁斯' },
  { code: 'US', name: '美国' },
  { code: 'IR', name: '伊朗' },
]

// 获取全局配置
export async function getGlobalSettings(): Promise<GlobalSettings> {
  await delay(300)
  return {
    blacklistRegions: ['AU', 'CY'],
    softWarningThreshold: 3,
    decisionLogic: {
      requiredModules: ['module-1', 'module-2'],
      logicOperator: 'AND',
    },
  }
}

// 保存全局配置
export async function saveGlobalSettings(settings: GlobalSettings): Promise<void> {
  await delay(500)
  console.log('保存全局配置:', settings)
}

// 获取题库列表
export async function getQuestionPools(): Promise<QuestionPool[]> {
  await delay(300)
  return [
    {
      poolId: 'pool-1',
      poolName: '期权知识库',
      description: '期权交易相关知识题库',
      questions: [
        {
          questionId: 'q-1',
          questionText: '什么是看涨期权？',
          questionType: 'single_choice',
          options: [
            { optionId: 'opt-1', optionText: 'A. 买入权', isCorrect: true },
            { optionId: 'opt-2', optionText: 'B. 卖出权', isCorrect: false },
            { optionId: 'opt-3', optionText: 'C. 双向权', isCorrect: false },
          ],
        },
      ],
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    },
    {
      poolId: 'pool-2',
      poolName: '防洗钱题库',
      description: '反洗钱相关知识题库',
      questions: [],
      createdAt: '2024-01-02T00:00:00Z',
      updatedAt: '2024-01-02T00:00:00Z',
    },
  ]
}

// 创建题库
export async function createQuestionPool(pool: Omit<QuestionPool, 'poolId' | 'createdAt' | 'updatedAt'>): Promise<QuestionPool> {
  await delay(500)
  const newPool: QuestionPool = {
    ...pool,
    poolId: `pool-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  return newPool
}

// 更新题库
export async function updateQuestionPool(poolId: string, pool: Partial<QuestionPool>): Promise<void> {
  await delay(500)
  console.log('更新题库:', poolId, pool)
}

// 删除题库
export async function deleteQuestionPool(poolId: string): Promise<void> {
  await delay(500)
  console.log('删除题库:', poolId)
}

// 获取题库详情
export async function getQuestionPool(poolId: string): Promise<QuestionPool> {
  await delay(300)
  const pools = await getQuestionPools()
  const pool = pools.find(p => p.poolId === poolId)
  if (!pool) {
    throw new Error('题库不存在')
  }
  return pool
}

// 添加题目到题库
export async function addQuestionToPool(_poolId: string, question: Omit<Question, 'questionId' | 'createdAt' | 'updatedAt'>): Promise<Question> {
  await delay(500)
  const newQuestion: Question = {
    ...question,
    questionId: `q-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  return newQuestion
}

// 更新题目
export async function updateQuestion(poolId: string, questionId: string, question: Partial<Question>): Promise<void> {
  await delay(500)
  console.log('更新题目:', poolId, questionId, question)
}

// 删除题目
export async function deleteQuestion(poolId: string, questionId: string): Promise<void> {
  await delay(500)
  console.log('删除题目:', poolId, questionId)
}

// 获取模块列表
export async function getModules(): Promise<Module[]> {
  await delay(300)
  return [
    {
      moduleId: 'module-1',
      moduleName: '基础信息',
      strategy: 'static',
      questions: [],
      passRule: {
        type: 'minScore',
        minScore: 60,
      },
      retryRule: {
        type: 'maxAttempts',
        maxAttempts: 3,
        enableCustomerService: false,
        enableCoolingRule: true,
        coolingRules: [
          { attemptNumber: 2, waitDays: 1 },
          { attemptNumber: 3, waitDays: 7 },
        ],
      },
      userConfirmation: {
        enabled: false,
      },
      status: 'active',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    },
    {
      moduleId: 'module-2',
      moduleName: '风险测评',
      strategy: 'random_pool',
      poolConfig: {
        poolId: 'pool-1',
        drawCount: 5,
        avoidRepeats: true,
      },
      passRule: {
        type: 'minScore',
        minScore: 80,
      },
      retryRule: {
        type: 'maxAttempts',
        maxAttempts: 3,
        enableCustomerService: false,
        enableCoolingRule: true,
        coolingRules: [
          { attemptNumber: 2, waitDays: 1 },
          { attemptNumber: 3, waitDays: 7 },
        ],
      },
      userConfirmation: {
        enabled: false,
      },
      status: 'active',
      createdAt: '2024-01-02T00:00:00Z',
      updatedAt: '2024-01-02T00:00:00Z',
    },
  ]
}

// 创建模块
export async function createModule(module: Omit<Module, 'moduleId' | 'createdAt' | 'updatedAt'>): Promise<Module> {
  await delay(500)
  const newModule: Module = {
    ...module,
    moduleId: `module-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  return newModule
}

// 更新模块
export async function updateModule(moduleId: string, module: Partial<Module>): Promise<void> {
  await delay(500)
  console.log('更新模块:', moduleId, module)
}

// 删除模块
export async function deleteModule(moduleId: string): Promise<void> {
  await delay(500)
  console.log('删除模块:', moduleId)
}

// 模拟问卷数据
const mockQuestionnaires: Questionnaire[] = [
  {
    questionnaireId: 'q-1',
    questionnaireName: 'KYC合规问卷',
    regions: ['大中华区', 'SEA'],
    description: '用于KYC合规审核的问卷',
    status: 'enabled',
    version: 'v1.0',
    createdBy: '张三',
    latestOperator: '张三',
    latestOperationTime: '2024-01-15T00:00:00Z',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
    modules: [
      {
        moduleId: 'module-1',
        moduleName: '身份验证模块',
        strategy: 'static',
        questions: [
          {
            questionId: 'q1-1',
            questionText: '您的身份证号码是什么？',
            questionType: 'short_answer',
            order: 1,
          },
          {
            questionId: 'q1-2',
            questionText: '您的出生日期是？',
            questionType: 'short_answer',
            order: 2,
          },
        ],
        passRule: { type: 'unlimited' },
        retryRule: { type: 'unlimited' },
        userConfirmation: { enabled: false },
        status: 'active',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-15T00:00:00Z',
      },
      {
        moduleId: 'module-2',
        moduleName: '风险评估模块',
        strategy: 'static',
        questions: [
          {
            questionId: 'q2-1',
            questionText: '您的风险承受能力如何？',
            questionType: 'single_choice',
            options: [
              { optionId: 'opt-1', optionText: '保守型', isCorrect: false },
              { optionId: 'opt-2', optionText: '稳健型', isCorrect: false },
              { optionId: 'opt-3', optionText: '积极型', isCorrect: false },
            ],
            order: 1,
          },
        ],
        passRule: { type: 'unlimited' },
        retryRule: { type: 'unlimited' },
        userConfirmation: { enabled: false },
        status: 'active',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-15T00:00:00Z',
      },
    ],
    languages: ['zh-CN', 'en-US'],
    language: ['zh-CN', 'en-US'],
    userVisible: true,
    moduleName: 'KYC合规模块',
  },
  {
    questionnaireId: 'q-2',
    questionnaireName: '风险评估问卷',
    regions: ['全球'],
    description: '用户风险评估问卷',
    status: 'draft',
    version: 'v0.1',
    createdBy: '李四',
    latestOperator: '李四',
    latestOperationTime: '2024-01-20T00:00:00Z',
    createdAt: '2024-01-10T00:00:00Z',
    updatedAt: '2024-01-20T00:00:00Z',
    modules: [
      {
        moduleId: 'module-3',
        moduleName: '投资经验评估',
        strategy: 'static',
        questions: [
          {
            questionId: 'q3-1',
            questionText: '您有多少年投资经验？',
            questionType: 'single_choice',
            options: [
              { optionId: 'opt-4', optionText: '少于1年', isCorrect: false },
              { optionId: 'opt-5', optionText: '1-3年', isCorrect: false },
              { optionId: 'opt-6', optionText: '3-5年', isCorrect: false },
              { optionId: 'opt-7', optionText: '5年以上', isCorrect: false },
            ],
            order: 1,
          },
          {
            questionId: 'q3-2',
            questionText: '您主要投资哪些产品？',
            questionType: 'multiple_choice',
            options: [
              { optionId: 'opt-8', optionText: '股票', isCorrect: false },
              { optionId: 'opt-9', optionText: '债券', isCorrect: false },
              { optionId: 'opt-10', optionText: '期货', isCorrect: false },
              { optionId: 'opt-11', optionText: '期权', isCorrect: false },
            ],
            order: 2,
          },
        ],
        passRule: { type: 'minScore', minScore: 60 },
        retryRule: { type: 'unlimited' },
        userConfirmation: { enabled: true },
        status: 'active',
        createdAt: '2024-01-10T00:00:00Z',
        updatedAt: '2024-01-20T00:00:00Z',
      },
      {
        moduleId: 'module-4',
        moduleName: '财务状况评估',
        strategy: 'static',
        questions: [
          {
            questionId: 'q4-1',
            questionText: '您的年收入范围是？',
            questionType: 'single_choice',
            options: [
              { optionId: 'opt-12', optionText: '10万以下', isCorrect: false },
              { optionId: 'opt-13', optionText: '10-50万', isCorrect: false },
              { optionId: 'opt-14', optionText: '50-100万', isCorrect: false },
              { optionId: 'opt-15', optionText: '100万以上', isCorrect: false },
            ],
            order: 1,
          },
        ],
        passRule: { type: 'unlimited' },
        retryRule: { type: 'unlimited' },
        userConfirmation: { enabled: false },
        status: 'active',
        createdAt: '2024-01-10T00:00:00Z',
        updatedAt: '2024-01-20T00:00:00Z',
      },
    ],
    languages: ['zh-CN'],
    language: ['zh-CN'],
    userVisible: false,
    moduleName: '风险评估模块',
  },
  {
    questionnaireId: 'q-3',
    questionnaireName: '知识测试问卷',
    regions: ['大中华区'],
    description: '期权交易知识测试',
    status: 'disabled',
    version: 'v2.0',
    createdBy: '王五',
    latestOperator: '王五',
    latestOperationTime: '2024-01-18T00:00:00Z',
    createdAt: '2024-01-05T00:00:00Z',
    updatedAt: '2024-01-18T00:00:00Z',
    modules: [
      {
        moduleId: 'module-5',
        moduleName: '期权基础知识',
        strategy: 'static',
        questions: [
          {
            questionId: 'q5-1',
            questionText: '什么是看涨期权？',
            questionType: 'single_choice',
            options: [
              { optionId: 'opt-16', optionText: '买入权', isCorrect: true, score: 10 },
              { optionId: 'opt-17', optionText: '卖出权', isCorrect: false, score: 0 },
              { optionId: 'opt-18', optionText: '双向权', isCorrect: false, score: 0 },
            ],
            order: 1,
          },
        ],
        passRule: { type: 'minScore', minScore: 60 },
        retryRule: { type: 'maxAttempts', maxAttempts: 3 },
        userConfirmation: { enabled: false },
        status: 'active',
        createdAt: '2024-01-05T00:00:00Z',
        updatedAt: '2024-01-18T00:00:00Z',
      },
    ],
    languages: ['zh-CN', 'en-US', 'th-TH'],
    language: ['zh-CN', 'en-US', 'th-TH'],
    userVisible: true,
    moduleName: '知识测试模块',
  },
]

// 获取问卷列表
export async function getQuestionnaireList(
  params: QuestionnaireListParams
): Promise<QuestionnaireListResponse> {
  await delay(300)
  
  let filtered = [...mockQuestionnaires]
  
  // 搜索过滤
  if (params.search) {
    const searchLower = params.search.toLowerCase()
    filtered = filtered.filter(
      q =>
        q.questionnaireName.toLowerCase().includes(searchLower) ||
        (q.createdBy && q.createdBy.toLowerCase().includes(searchLower))
    )
  }
  
  // 区域过滤
  if (params.region && params.region !== 'all') {
    filtered = filtered.filter(q => q.regions.includes(params.region!))
  }
  
  // 状态过滤
  if (params.status && params.status !== 'all') {
    filtered = filtered.filter(q => q.status === params.status)
  }
  
  // 创建人过滤
  if (params.createdBy) {
    filtered = filtered.filter(q => q.createdBy === params.createdBy)
  }
  
  // 排序
  if (params.sortBy === 'time') {
    filtered.sort((a, b) => {
      const timeA = new Date(a.updatedAt).getTime()
      const timeB = new Date(b.updatedAt).getTime()
      return params.sortOrder === 'asc' ? timeA - timeB : timeB - timeA
    })
  } else if (params.sortBy === 'name') {
    filtered.sort((a, b) => {
      const nameA = a.questionnaireName
      const nameB = b.questionnaireName
      return params.sortOrder === 'asc'
        ? nameA.localeCompare(nameB)
        : nameB.localeCompare(nameA)
    })
  }
  
  // 分页
  const start = (params.page - 1) * params.pageSize
  const end = start + params.pageSize
  const paginated = filtered.slice(start, end)
  
  return {
    list: paginated,
    total: filtered.length,
  }
}

// 获取问卷详情
export async function getQuestionnaire(questionnaireId: string): Promise<Questionnaire> {
  await delay(300)
  const questionnaire = mockQuestionnaires.find(q => q.questionnaireId === questionnaireId)
  if (!questionnaire) {
    throw new Error('问卷不存在')
  }
  return questionnaire
}

// 创建问卷
export async function createQuestionnaire(
  questionnaire: Omit<Questionnaire, 'questionnaireId' | 'createdAt' | 'updatedAt' | 'version'>
): Promise<Questionnaire> {
  await delay(500)
  const newQuestionnaire: Questionnaire = {
    ...questionnaire,
    questionnaireId: `q-${Date.now()}`,
    version: 'v1.0',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  mockQuestionnaires.push(newQuestionnaire)
  return newQuestionnaire
}

// 更新问卷
export async function updateQuestionnaire(
  questionnaireId: string,
  questionnaire: Partial<Questionnaire>
): Promise<void> {
  await delay(500)
  console.log('更新问卷:', questionnaireId, questionnaire)
}

// 删除问卷
export async function deleteQuestionnaire(questionnaireId: string): Promise<void> {
  await delay(500)
  console.log('删除问卷:', questionnaireId)
}

// 复制问卷
export async function copyQuestionnaire(questionnaireId: string): Promise<Questionnaire> {
  await delay(500)
  const original = await getQuestionnaire(questionnaireId)
  const copied: Questionnaire = {
    ...original,
    questionnaireId: `q-${Date.now()}`,
    questionnaireName: `${original.questionnaireName} (副本)`,
    status: 'draft',
    version: 'v1.0',
    latestOperator: original.latestOperator,
    latestOperationTime: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  mockQuestionnaires.unshift(copied) // 插入到列表第一条
  return copied
}

// 启用/停用问卷
export async function toggleQuestionnaireStatus(
  questionnaireId: string,
  status: 'enabled' | 'disabled'
): Promise<void> {
  await delay(500)
  const questionnaire = mockQuestionnaires.find(q => q.questionnaireId === questionnaireId)
  if (questionnaire) {
    questionnaire.status = status
    questionnaire.updatedAt = new Date().toISOString()
  }
  console.log('切换问卷状态:', questionnaireId, status)
}

// 发布问卷
export async function publishQuestionnaire(questionnaireId: string): Promise<void> {
  await delay(500)
  console.log('发布问卷:', questionnaireId)
}

// 保存草稿
export async function saveDraft(questionnaireId: string, questionnaire: Partial<Questionnaire>): Promise<void> {
  await delay(500)
  console.log('保存草稿:', questionnaireId, questionnaire)
}

