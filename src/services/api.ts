// API服务 - 模拟数据
import type {
  KYCReviewItem,
  KYCReviewDetail,
  ListParams,
  ListResponse,
  ReviewHistory,
  RiskAuxiliaryInfo,
} from '../types/kyc'

// 存储账户审核状态（模拟数据库）
const accountOpeningReviewStatus: Record<string, {
  reviewResult?: 'passed' | 'rejected'
  reviewedAt?: string
  reviewedBy?: string
  reviewComment?: string
  reviewEvidence?: string[]
}> = {
  'U001': {
    reviewResult: 'passed',
    reviewedAt: '2024-11-22T10:00:00Z',
    reviewedBy: '审核员1',
  },
  // 两个进度都审核不通过
  'U005': {
    reviewResult: 'rejected',
    reviewedAt: '2024-11-22T14:00:00Z',
    reviewedBy: '审核员2',
    reviewComment: '问卷信息不完整',
  },
  // 账户通过、KYC不通过
  'U006': {
    reviewResult: 'passed',
    reviewedAt: '2024-11-22T15:00:00Z',
    reviewedBy: '审核员1',
  },
}

// 模拟数据
const mockUsers: KYCReviewItem[] = [
  {
    user: {
      userId: 'U001',
      userName: '张三',
      email: 'zhangsan@example.com',
      phone: '+86 138****8888',
      country: '中国',
      region: 'asia',
      idCard: '110101********1234',
      sales: '销售A',
    },
    kyc: {
      kycId: 'KYC001',
      kycStatus: 'pending',
      failedReason: '身份证照片不清晰',
      submittedAt: '2024-11-20T10:30:00Z',
    },
  },
  {
    user: {
      userId: 'U002',
      userName: 'John Smith',
      email: 'john.smith@example.com',
      phone: '+1 555****1234',
      country: '美国',
      region: 'america',
      idCard: 'US123456789',
      sales: '销售B',
    },
    kyc: {
      kycId: 'KYC002',
      kycStatus: 'pending',
      failedReason: '地址证明文件缺失',
      submittedAt: '2024-11-21T14:20:00Z',
    },
  },
  {
    user: {
      userId: 'U003',
      userName: '李四',
      email: 'lisi@example.com',
      phone: '+86 139****9999',
      country: '中国',
      region: 'asia',
      idCard: '110101********5678',
      sales: '销售A',
    },
    kyc: {
      kycId: 'KYC003',
      kycStatus: 'passed',
      failedReason: '身份证信息不一致',
      submittedAt: '2024-11-19T09:15:00Z',
      reviewedAt: '2024-11-22T11:00:00Z',
      reviewedBy: '审核员1',
      reviewResult: 'passed',
    },
  },
  {
    user: {
      userId: 'U004',
      userName: 'Emma Wilson',
      email: 'emma.wilson@example.com',
      phone: '+44 20****5678',
      country: '英国',
      region: 'europe',
      idCard: 'UK987654321',
      sales: '销售C',
    },
    kyc: {
      kycId: 'KYC004',
      kycStatus: 'rejected',
      failedReason: '手持身份证照片不符合要求',
      submittedAt: '2024-11-18T16:45:00Z',
      reviewedAt: '2024-11-21T10:30:00Z',
      reviewedBy: '审核员2',
      reviewResult: 'rejected',
      reviewComment: '手持身份证照片中面部不清晰，无法确认身份',
    },
  },
  {
    user: {
      userId: 'U005',
      userName: '王五',
      email: 'wangwu@example.com',
      phone: '+86 137****7777',
      country: '中国',
      region: 'asia',
      idCard: '110101********9999',
      sales: '销售B',
    },
    kyc: {
      kycId: 'KYC005',
      kycStatus: 'rejected',
      failedReason: '身份证照片模糊',
      submittedAt: '2024-11-21T09:00:00Z',
      reviewedAt: '2024-11-22T14:30:00Z',
      reviewedBy: '审核员2',
      reviewResult: 'rejected',
      reviewComment: '身份证照片不清晰，无法识别',
    },
  },
  {
    user: {
      userId: 'U006',
      userName: '赵六',
      email: 'zhaoliu@example.com',
      phone: '+86 136****6666',
      country: '中国',
      region: 'asia',
      idCard: '110101********8888',
      sales: '销售A',
    },
    kyc: {
      kycId: 'KYC006',
      kycStatus: 'rejected',
      failedReason: '地址证明文件缺失',
      submittedAt: '2024-11-21T11:00:00Z',
      reviewedAt: '2024-11-22T16:00:00Z',
      reviewedBy: '审核员3',
      reviewResult: 'rejected',
      reviewComment: '地址证明文件不符合要求',
    },
  },
]

const regionMap: Record<string, string> = {
  all: '全部区域',
  asia: '亚洲',
  europe: '欧洲',
  america: '美洲',
  oceania: '大洋洲',
}

const statusMap: Record<string, string> = {
  all: '全部状态',
  pending: '待审核',
  passed: '审核通过',
  rejected: '审核不通过',
}

// 模拟API延迟
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// 获取KYC审核列表
export async function getKYCReviewList(params: ListParams): Promise<ListResponse> {
  await delay(500) // 模拟网络延迟

  let filtered = [...mockUsers]

  // 搜索过滤
  if (params.search) {
    const searchLower = params.search.toLowerCase()
    filtered = filtered.filter(
      item =>
        item.user.userId.toLowerCase().includes(searchLower) ||
        item.user.userName.toLowerCase().includes(searchLower) ||
        item.user.email.toLowerCase().includes(searchLower) ||
        item.user.phone.includes(searchLower)
    )
  }

  // 状态过滤 - 需要先添加账户审核状态，然后根据综合状态筛选
  if (params.status && params.status !== 'all') {
    filtered = filtered.map(item => {
      const accountOpeningStatus = accountOpeningReviewStatus[item.user.userId]
      // 业务规则：如果KYC审核不通过，账户审核也应该不通过
      let finalAccountOpeningStatus = accountOpeningStatus?.reviewResult
      if (!finalAccountOpeningStatus && item.kyc.reviewResult === 'rejected') {
        finalAccountOpeningStatus = 'rejected'
      }
      return {
        ...item,
        accountOpening: finalAccountOpeningStatus ? {
          reviewResult: finalAccountOpeningStatus,
        } : undefined,
      }
    }).filter(item => {
      const kycStatus = item.kyc.reviewResult
      const accountOpeningStatus = item.accountOpening?.reviewResult
      
      // 判断是否已审核（有明确的审核结果）
      const isKYCReviewed = kycStatus === 'passed' || kycStatus === 'rejected'
      const isAccountOpeningReviewed = accountOpeningStatus === 'passed' || accountOpeningStatus === 'rejected'
      
      if (params.status === 'pending') {
        // 待审核：有一个未审核就是待审核状态
        return !isKYCReviewed || !isAccountOpeningReviewed
      } else if (params.status === 'passed') {
        // 审核通过：两个都审核通过
        return kycStatus === 'passed' && accountOpeningStatus === 'passed'
      } else if (params.status === 'rejected') {
        // 审核不通过：任何一个审核不通过
        return kycStatus === 'rejected' || accountOpeningStatus === 'rejected'
      }
      return true
    })
  }

  // 区域过滤
  if (params.region && params.region !== 'all') {
    filtered = filtered.filter(item => item.user.region === params.region)
  }

  // 销售过滤
  if (params.sales && params.sales !== 'all') {
    filtered = filtered.filter(item => item.user.sales === params.sales)
  }

  // 排序：待审核 > 审核不通过 > 审核通过，同状态按时间倒序
  filtered.sort((a, b) => {
    const getStatusOrder = (item: KYCReviewItem) => {
      if (item.kyc.kycStatus === 'pending') return 1
      if (item.kyc.reviewResult === 'rejected') return 2
      if (item.kyc.reviewResult === 'passed') return 3
      return 4
    }
    const orderA = getStatusOrder(a)
    const orderB = getStatusOrder(b)
    if (orderA !== orderB) {
      return orderA - orderB
    }
    return new Date(b.kyc.submittedAt).getTime() - new Date(a.kyc.submittedAt).getTime()
  })

  // 分页
  const start = (params.page - 1) * params.pageSize
  const end = start + params.pageSize
  const paginated = filtered.slice(start, end)

  // 为列表项添加账户审核状态（如果还没有添加）
  const listWithAccountOpening = paginated.map(item => {
    // 如果已经在状态过滤中添加了账户审核状态，直接返回
    if (item.accountOpening !== undefined) {
      return item
    }
    
    const accountOpeningStatus = accountOpeningReviewStatus[item.user.userId]
    
    // 业务规则：如果KYC审核不通过，账户审核也应该不通过
    // 如果账户审核还是待审核状态，但KYC已不通过，则账户审核自动不通过
    let finalAccountOpeningStatus = accountOpeningStatus?.reviewResult
    if (!finalAccountOpeningStatus && item.kyc.reviewResult === 'rejected') {
      finalAccountOpeningStatus = 'rejected'
    }
    
    return {
      ...item,
      accountOpening: finalAccountOpeningStatus ? {
        reviewResult: finalAccountOpeningStatus,
      } : undefined,
    }
  })

  return {
    list: listWithAccountOpening,
    total: filtered.length,
    page: params.page,
    pageSize: params.pageSize,
  }
}

// 存储审核历史记录（模拟数据库）
const reviewHistoryStore: Record<string, ReviewHistory[]> = {}

// 获取用户详情
export async function getKYCReviewDetail(userId: string): Promise<KYCReviewDetail> {
  await delay(800) // 模拟网络延迟

  const item = mockUsers.find(u => u.user.userId === userId)
  if (!item) {
    throw new Error('用户不存在')
  }

  const accountOpeningStatus = accountOpeningReviewStatus[userId]
  
  // 优先使用存储的历史记录，如果没有则构建基础历史记录
  let history: ReviewHistory[] = reviewHistoryStore[userId] || []
  
  // 如果没有存储的历史记录，构建基础历史记录
  if (history.length === 0) {
    // KYC审核历史
    if (item.kyc.reviewResult) {
      history.push({
        historyId: `KYC-${userId}-${item.kyc.reviewedAt || Date.now()}`,
        status: item.kyc.reviewResult,
        reviewType: 'manual',
        reviewComment: item.kyc.reviewComment,
        reviewedBy: item.kyc.reviewedBy || '当前审核员',
        reviewedAt: item.kyc.reviewedAt || new Date().toISOString(),
        evidence: item.kyc.reviewEvidence,
      })
    }
    
    // 账户审核历史
    if (accountOpeningStatus?.reviewResult) {
      history.push({
        historyId: `AO-${userId}-${accountOpeningStatus.reviewedAt || Date.now()}`,
        status: accountOpeningStatus.reviewResult,
        reviewType: 'manual',
        reviewComment: accountOpeningStatus.reviewComment,
        reviewedBy: accountOpeningStatus.reviewedBy || '当前审核员',
        reviewedAt: accountOpeningStatus.reviewedAt || new Date().toISOString(),
        evidence: accountOpeningStatus.reviewEvidence,
      })
    }
    
    // 自动审核失败记录
    history.push({
      historyId: `AUTO-${userId}`,
      status: 'auto-failed',
      reviewType: 'auto',
      autoReviewResult: item.kyc.failedReason,
      reviewedBy: '系统',
      reviewedAt: item.kyc.submittedAt,
    })
  }
  
  // 按时间排序（最新的在前）
  const sortedHistory = [...history].sort((a, b) => {
    const timeA = a.reviewedAt ? new Date(a.reviewedAt).getTime() : 0
    const timeB = b.reviewedAt ? new Date(b.reviewedAt).getTime() : 0
    return timeB - timeA
  })

  return {
    ...item,
    materials: {
      idCardFront: 'https://via.placeholder.com/400x250?text=身份证正面',
      idCardBack: 'https://via.placeholder.com/400x250?text=身份证反面',
      selfie: 'https://via.placeholder.com/400x500?text=手持身份证',
      addressProof: 'https://via.placeholder.com/400x300?text=地址证明',
    },
    history: sortedHistory,
    accountOpening: {
      questionnaireResult: 'passed',
      questionnaireScore: 85,
      submittedAt: item.kyc.submittedAt,
      modules: [
        {
          moduleName: '财务状况',
          questions: [
            {
              question: '您的年收入范围是？',
              answer: '50万-100万',
              standardAnswer: '请如实填写年收入范围',
            },
            {
              question: '您的净资产范围是？',
              answer: '100万-500万',
            },
          ],
        },
        {
          moduleName: '投资经验',
          questions: [
            {
              question: '您有多少年投资经验？',
              answer: '3-5年',
            },
            {
              question: '您主要投资哪些产品？',
              answer: '股票、基金',
            },
          ],
        },
      ],
      accountInfo: {
        accountType: '标准账户',
        leverage: 100,
        createdAt: item.kyc.submittedAt,
        accountName: '主账户',
      },
      // 合并账户审核状态
      ...(accountOpeningReviewStatus[userId] || {}),
    },
    // 辅助信息
    auxiliaryInfo: generateAuxiliaryInfo(userId),
  }
}

// 生成辅助信息（模拟数据）
function generateAuxiliaryInfo(_userId: string): RiskAuxiliaryInfo {
  return {
    loginIPs: [
      {
        ip: '192.168.1.100',
        country: '中国',
        city: '北京',
        loginTime: '2024-11-22T10:30:00Z',
        device: 'Chrome on Windows',
      },
      {
        ip: '192.168.1.101',
        country: '中国',
        city: '上海',
        loginTime: '2024-11-21T14:20:00Z',
        device: 'Safari on iOS',
      },
      {
        ip: '103.45.67.89',
        country: '美国',
        loginTime: '2024-11-20T09:15:00Z',
        device: 'Chrome on Mac',
      },
    ],
    riskScore: {
      score: 65,
      level: 'medium',
      updatedAt: '2024-11-22T08:00:00Z',
    },
    abnormalBehaviors: [
      {
        type: '异地登录',
        description: '检测到异常IP登录，与常用登录地不一致',
        occurredAt: '2024-11-20T09:15:00Z',
        severity: 'medium',
      },
      {
        type: '频繁操作',
        description: '短时间内多次修改账户信息',
        occurredAt: '2024-11-19T16:30:00Z',
        severity: 'low',
      },
    ],
    sameDeviceAccounts: [
      {
        userId: 'U007',
        userName: '王七',
        accountStatus: '正常',
      },
      {
        userId: 'U008',
        userName: '赵八',
        accountStatus: '冻结',
      },
    ],
    blacklistHits: [
      {
        listType: 'greylist',
        reason: 'IP地址在灰名单中',
        matchedAt: '2024-11-20T09:15:00Z',
      },
    ],
    tags: [
      { name: 'VIP客户', color: 'gold' },
      { name: '高风险', color: 'red' },
      { name: '新用户', color: 'blue' },
    ],
  }
}

// 提交审核
export async function submitReview(
  userId: string,
  result: 'passed' | 'rejected',
  comment?: string,
  evidence?: File[],
  reviewType: 'kyc' | 'account-opening' = 'kyc'
): Promise<void> {
  await delay(1000) // 模拟网络延迟

  const item = mockUsers.find(u => u.user.userId === userId)
  if (!item) {
    throw new Error('用户不存在')
  }

  const now = new Date().toISOString()
  const reviewer = '当前审核员' // 实际应该从登录信息获取

  if (reviewType === 'kyc') {
    // 更新KYC审核状态
    item.kyc.kycStatus = result === 'passed' ? 'passed' : 'rejected'
    item.kyc.reviewResult = result
    item.kyc.reviewComment = comment
    item.kyc.reviewedAt = now
    item.kyc.reviewedBy = reviewer

    if (evidence && evidence.length > 0) {
      item.kyc.reviewEvidence = evidence.map((_, index) => `evidence_${index}.jpg`)
    }
    
    // 如果KYC审核不通过，账户审核也应该不通过（业务规则）
    if (result === 'rejected') {
      // 如果账户审核还是待审核状态，则自动设置为不通过
      if (!accountOpeningReviewStatus[userId] || !accountOpeningReviewStatus[userId].reviewResult) {
        accountOpeningReviewStatus[userId] = {
          reviewResult: 'rejected',
          reviewedAt: now,
          reviewedBy: reviewer,
          reviewComment: '因KYC审核不通过，账户审核自动不通过',
        }
        
        // 添加账户审核历史记录
        if (!reviewHistoryStore[userId]) {
          reviewHistoryStore[userId] = []
        }
        reviewHistoryStore[userId].push({
          historyId: `AO-${userId}-${Date.now()}`,
          status: 'rejected',
          reviewType: 'manual',
          reviewComment: '因KYC审核不通过，账户审核自动不通过',
          reviewedBy: reviewer,
          reviewedAt: now,
        })
      }
    }
    
    // 添加KYC审核历史记录
    if (!reviewHistoryStore[userId]) {
      reviewHistoryStore[userId] = []
    }
    reviewHistoryStore[userId].push({
      historyId: `KYC-${userId}-${Date.now()}`,
      status: result,
      reviewType: 'manual',
      reviewComment: comment,
      reviewedBy: reviewer,
      reviewedAt: now,
      evidence: evidence && evidence.length > 0 
        ? evidence.map((_, index) => `evidence_${index}.jpg`)
        : undefined,
    })
  } else if (reviewType === 'account-opening') {
    // 更新账户审核状态（独立存储）
    accountOpeningReviewStatus[userId] = {
      reviewResult: result,
      reviewedAt: now,
      reviewedBy: reviewer,
      reviewComment: comment,
      reviewEvidence: evidence && evidence.length > 0 
        ? evidence.map((_, index) => `evidence_${index}.jpg`)
        : undefined,
    }
    
    // 添加账户审核历史记录
    if (!reviewHistoryStore[userId]) {
      reviewHistoryStore[userId] = []
    }
    reviewHistoryStore[userId].push({
      historyId: `AO-${userId}-${Date.now()}`,
      status: result,
      reviewType: 'manual',
      reviewComment: comment,
      reviewedBy: reviewer,
      reviewedAt: now,
      evidence: evidence && evidence.length > 0 
        ? evidence.map((_, index) => `evidence_${index}.jpg`)
        : undefined,
    })
  }
}

// 获取区域列表
export function getRegionList() {
  return [
    { value: 'all', label: '全部区域' },
    { value: 'asia', label: '亚洲' },
    { value: 'europe', label: '欧洲' },
    { value: 'america', label: '美洲' },
    { value: 'oceania', label: '大洋洲' },
  ]
}

// 获取状态列表
export function getStatusList() {
  return [
    { value: 'all', label: '全部状态' },
    { value: 'pending', label: '待审核' },
    { value: 'rejected', label: '审核不通过' },
    { value: 'passed', label: '审核通过' },
  ]
}

// 获取销售列表
export function getSalesList() {
  const salesSet = new Set<string>()
  mockUsers.forEach(item => {
    if (item.user.sales) {
      salesSet.add(item.user.sales)
    }
  })
  return [
    { value: 'all', label: '全部销售' },
    ...Array.from(salesSet).map(sales => ({ value: sales, label: sales })),
  ]
}

export { regionMap, statusMap }

