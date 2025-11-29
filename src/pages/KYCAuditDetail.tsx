import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Button,
  Card,
  Descriptions,
  Image,
  Table,
  message,
  Spin,
  Empty,
  Tabs,
  Collapse,
  Tag,
  Space,
} from 'antd'
import {
  ArrowLeftOutlined,
  CheckOutlined,
  CloseOutlined,
  ExclamationCircleOutlined,
  WarningOutlined,
  GlobalOutlined,
  SafetyOutlined,
  UserOutlined,
  TagOutlined,
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { getKYCReviewDetail, submitReview } from '../services/api'
import type { KYCReviewDetail, ReviewHistory, RiskAuxiliaryInfo } from '../types/kyc'
import ReviewModal from '../components/ReviewModal'
import './KYCAuditDetail.css'

const { Panel } = Collapse

function KYCAuditDetail() {
  const { userId } = useParams<{ userId: string }>()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [detail, setDetail] = useState<KYCReviewDetail | null>(null)
  const [reviewModalVisible, setReviewModalVisible] = useState(false)
  const [reviewResult, setReviewResult] = useState<'passed' | 'rejected' | null>(null)
  const [activeTab, setActiveTab] = useState<string>('account-opening')
  const [accountOpeningReviewResult, setAccountOpeningReviewResult] = useState<'passed' | 'rejected' | null>(null)
  const [reviewModalType, setReviewModalType] = useState<'kyc' | 'account-opening'>('kyc')

  useEffect(() => {
    if (userId) {
      loadDetail()
    }
  }, [userId])

  const loadDetail = async () => {
    if (!userId) return
    setLoading(true)
    try {
      const data = await getKYCReviewDetail(userId)
      setDetail(data)
      // 从详情数据中恢复账户审核状态
      if (data.accountOpening?.reviewResult) {
        setAccountOpeningReviewResult(data.accountOpening.reviewResult)
      }
      // 从详情数据中恢复KYC审核状态
      if (data.kyc.reviewResult) {
        setReviewResult(data.kyc.reviewResult)
      }
      
      // 优先展示未审核的tab
      const isKYCReviewed = data.kyc.reviewResult === 'passed' || data.kyc.reviewResult === 'rejected'
      const isAccountOpeningReviewed = 
        data.accountOpening?.reviewResult === 'passed' || 
        data.accountOpening?.reviewResult === 'rejected'
      
      // 如果两个进度都没有审核，优先显示账户审核tab
      if (!isKYCReviewed && !isAccountOpeningReviewed) {
        setActiveTab('account-opening')
      }
      // 如果KYC未审核，优先显示KYC审核tab
      else if (!isKYCReviewed) {
        setActiveTab('kyc-audit')
      } 
      // 如果账户审核未审核，优先显示账户审核tab
      else if (!isAccountOpeningReviewed) {
        setActiveTab('account-opening')
      }
      // 如果都审核了，默认显示账户审核tab
      else {
        setActiveTab('account-opening')
      }
    } catch (error) {
      message.error('加载用户详情失败')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (type: 'kyc' | 'account-opening' = 'kyc') => {
    if (!userId) return
    setSubmitting(true)
    try {
      await submitReview(userId, 'passed', undefined, undefined, type)
      message.success('审核通过')
      if (type === 'kyc') {
        setReviewResult('passed')
        // 更新详情数据中的KYC审核状态
        if (detail) {
          detail.kyc.reviewResult = 'passed'
          detail.kyc.reviewedAt = new Date().toISOString()
          detail.kyc.reviewedBy = '当前审核员'
        }
      } else {
        setAccountOpeningReviewResult('passed')
        // 更新详情数据中的账户审核状态
        if (detail?.accountOpening) {
          detail.accountOpening.reviewResult = 'passed'
          detail.accountOpening.reviewedAt = new Date().toISOString()
          detail.accountOpening.reviewedBy = '当前审核员'
        }
      }
      await loadDetail()
      // 滚动到结果区域
      setTimeout(() => {
        const resultElement = document.getElementById(
          type === 'kyc' ? 'review-result' : 'account-opening-review-result'
        )
        if (resultElement) {
          resultElement.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }
      }, 100)
      // 不再自动返回列表，允许继续审核另一个类型
      // setTimeout(() => {
      //   navigate('/kyc-audit')
      // }, 3000)
    } catch (error) {
      message.error('审核失败，请重试')
      console.error(error)
    } finally {
      setSubmitting(false)
    }
  }

  const handleReject = (type: 'kyc' | 'account-opening' = 'kyc') => {
    setReviewModalType(type)
    setReviewModalVisible(true)
  }

  const handleReviewSubmit = async (comment: string, evidence?: File[]) => {
    if (!userId) return
    setSubmitting(true)
    setReviewModalVisible(false)
    try {
      await submitReview(userId, 'rejected', comment, evidence, reviewModalType)
      message.success('审核不通过已提交')
      if (reviewModalType === 'kyc') {
        setReviewResult('rejected')
        // 更新详情数据中的KYC审核状态
        if (detail) {
          detail.kyc.reviewResult = 'rejected'
          detail.kyc.reviewComment = comment
          detail.kyc.reviewedAt = new Date().toISOString()
          detail.kyc.reviewedBy = '当前审核员'
          if (evidence && evidence.length > 0) {
            detail.kyc.reviewEvidence = evidence.map((_, index) => `evidence_${index}.jpg`)
          }
        }
      } else {
        setAccountOpeningReviewResult('rejected')
        // 更新详情数据中的账户审核状态
        if (detail?.accountOpening) {
          detail.accountOpening.reviewResult = 'rejected'
          detail.accountOpening.reviewComment = comment
          detail.accountOpening.reviewedAt = new Date().toISOString()
          detail.accountOpening.reviewedBy = '当前审核员'
          if (evidence && evidence.length > 0) {
            detail.accountOpening.reviewEvidence = evidence.map((_, index) => `evidence_${index}.jpg`)
          }
        }
      }
      await loadDetail()
      // 滚动到结果区域
      setTimeout(() => {
        const resultElement = document.getElementById(
          reviewModalType === 'kyc' ? 'review-result' : 'account-opening-review-result'
        )
        if (resultElement) {
          resultElement.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }
      }, 100)
      // 不再自动返回列表，允许继续审核另一个类型
      // setTimeout(() => {
      //   navigate('/kyc-audit')
      // }, 3000)
    } catch (error) {
      message.error('审核失败，请重试')
      console.error(error)
    } finally {
      setSubmitting(false)
    }
  }

  // KYC审核是否已审核（独立判断）
  const isKYCReviewed = detail?.kyc.reviewResult === 'passed' || detail?.kyc.reviewResult === 'rejected'
  // 账户审核是否已审核（独立判断，不依赖KYC状态）
  const isAccountOpeningReviewed = 
    detail?.accountOpening?.reviewResult === 'passed' || 
    detail?.accountOpening?.reviewResult === 'rejected' ||
    accountOpeningReviewResult !== null

  if (loading) {
    return (
      <div className="detail-loading">
        <Spin size="large" />
      </div>
    )
  }

  if (!detail) {
    return (
      <div className="detail-empty">
        <Empty description="用户不存在" />
      </div>
    )
  }

  return (
    <div className="kyc-detail-page">
      <div className="detail-header">
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/kyc-audit')}>
          返回列表
        </Button>
      </div>

      <div className="detail-content-wrapper">
        <div className="detail-main-content">
          <div className="detail-content">
            <Card title="用户基本信息" className="info-card">
              <Descriptions column={2} bordered>
                <Descriptions.Item label="用户姓名">{detail.user.userName}</Descriptions.Item>
                <Descriptions.Item label="用户ID">{detail.user.userId}</Descriptions.Item>
                <Descriptions.Item label="邮箱">{detail.user.email}</Descriptions.Item>
                <Descriptions.Item label="手机号">{detail.user.phone}</Descriptions.Item>
                <Descriptions.Item label="国家/区域">{detail.user.country}</Descriptions.Item>
                <Descriptions.Item label="身份证号">{detail.user.idCard}</Descriptions.Item>
                <Descriptions.Item label="自动认证时间" span={2}>
                  {new Date(detail.kyc.submittedAt).toLocaleString('zh-CN')}
                </Descriptions.Item>
              </Descriptions>
            </Card>

            <Card className="tabs-card">
              <Tabs
                activeKey={activeTab}
                onChange={setActiveTab}
                items={[
                  {
                    key: 'account-opening',
                    label: '开户审核',
                    children: (
                      <AccountOpeningTab
                        accountOpening={detail.accountOpening}
                        isReviewed={isAccountOpeningReviewed}
                        submitting={submitting}
                        reviewResult={accountOpeningReviewResult}
                        onApprove={() => handleApprove('account-opening')}
                        onReject={() => handleReject('account-opening')}
                        history={detail.history}
                      />
                    ),
                  },
                  {
                    key: 'kyc-audit',
                    label: 'KYC审核',
                    children: (
                      <KYCAuditTabContent
                        detail={detail}
                        isReviewed={isKYCReviewed}
                        submitting={submitting}
                        reviewResult={reviewResult}
                        onApprove={() => handleApprove('kyc')}
                        onReject={() => handleReject('kyc')}
                      />
                    ),
                  },
                ]}
              />
            </Card>

            {/* 固定在详情页底部的审核按钮栏（只在主内容区域内） */}
        {(() => {
          const isCurrentTabReviewed = activeTab === 'account-opening' 
            ? isAccountOpeningReviewed 
            : isKYCReviewed
          
          if (isCurrentTabReviewed) {
            return null
          }

          return (
            <div className="fixed-review-bar">
              <div className="fixed-review-bar-content">
                <Space size="large">
                  <Button
                    type="primary"
                    size="large"
                    icon={<CheckOutlined />}
                    onClick={() => {
                      if (activeTab === 'account-opening') {
                        handleApprove('account-opening')
                      } else {
                        handleApprove('kyc')
                      }
                    }}
                    loading={submitting}
                    style={{ backgroundColor: '#52c41a', borderColor: '#52c41a', minWidth: 120 }}
                  >
                    审核通过
                  </Button>
                  <Button
                    type="primary"
                    danger
                    size="large"
                    icon={<CloseOutlined />}
                    onClick={() => {
                      if (activeTab === 'account-opening') {
                        handleReject('account-opening')
                      } else {
                        handleReject('kyc')
                      }
                    }}
                    loading={submitting}
                    style={{ minWidth: 120 }}
                  >
                    审核不通过
                  </Button>
                </Space>
              </div>
            </div>
          )
        })()}
          </div>

          {/* 右侧辅助信息面板 */}
          <div className="auxiliary-info-panel">
            <AuxiliaryInfoPanel auxiliaryInfo={detail.auxiliaryInfo} />
          </div>
        </div>
      </div>

      <ReviewModal
        visible={reviewModalVisible}
        onCancel={() => setReviewModalVisible(false)}
        onSubmit={handleReviewSubmit}
        loading={submitting}
      />
    </div>
  )
}

// function _getStatusColor(status: string) {
//   switch (status) {
//     case 'passed':
//       return 'green'
//     case 'rejected':
//       return 'red'
//     case 'auto-failed':
//       return 'orange'
//     default:
//       return 'blue'
//   }
// }

function getStatusText(status: string) {
  switch (status) {
    case 'passed':
      return '审核通过'
    case 'rejected':
      return '审核不通过'
    case 'auto-failed':
      return '自动审核失败'
    default:
      return '待审核'
  }
}

function getStatusIcon(status: string) {
  switch (status) {
    case 'passed':
      return <CheckOutlined style={{ color: '#52c41a' }} />
    case 'rejected':
      return <CloseOutlined style={{ color: '#ff4d4f' }} />
    case 'auto-failed':
      return <ExclamationCircleOutlined style={{ color: '#d46b08' }} />
    default:
      return null
  }
}

// 开户审核Tab内容
interface AccountOpeningTabProps {
  accountOpening?: KYCReviewDetail['accountOpening']
  isReviewed: boolean
  submitting: boolean
  reviewResult: 'passed' | 'rejected' | null
  onApprove: () => void
  onReject: () => void
  history: ReviewHistory[]
}

function AccountOpeningTab({
  accountOpening,
  isReviewed: _isReviewed,
  submitting: _submitting,
  reviewResult,
  onApprove: _onApprove,
  onReject: _onReject,
  history,
}: AccountOpeningTabProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="account-opening-tab">
      {accountOpening ? (
        <>
          <Card title="问卷信息" className="questionnaire-card">
            <div className="questionnaire-header">
              <Space size="large">
                <div>
                  <span className="label">审核结果：</span>
                  <Tag color={accountOpening.questionnaireResult === 'passed' ? 'green' : 'red'}>
                    {accountOpening.questionnaireResult === 'passed' ? '通过' : '未通过'}
                  </Tag>
                </div>
                {accountOpening.questionnaireScore !== undefined && (
                  <div>
                    <span className="label">分值：</span>
                    <span className="score">{accountOpening.questionnaireScore}</span>
                  </div>
                )}
                <div>
                  <span className="label">提交时间：</span>
                  <span>{formatDate(accountOpening.submittedAt)}</span>
                </div>
              </Space>
            </div>

            <Collapse defaultActiveKey={[]} className="questionnaire-modules">
              {accountOpening.modules.map((module, index) => (
                <Panel header={module.moduleName} key={index}>
                  <div className="questionnaire-questions">
                    {module.questions.map((q, qIndex) => (
                      <div key={qIndex} className="question-item">
                        <div className="question-title">{q.question}</div>
                        <div className="question-answer">
                          <span className="answer-label">用户答案：</span>
                          <span className="answer-value">{q.answer || '-'}</span>
                        </div>
                        {q.standardAnswer && (
                          <div className="question-standard">
                            <span className="standard-label">标准答案：</span>
                            <span>{q.standardAnswer}</span>
                          </div>
                        )}
                        {q.reference && (
                          <div className="question-reference">
                            <span className="reference-label">参考说明：</span>
                            <span>{q.reference}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </Panel>
              ))}
            </Collapse>
          </Card>

          <Card title="真实账户设置信息" className="account-info-card">
            <Descriptions column={2} bordered>
              <Descriptions.Item label="账户类型">
                {accountOpening.accountInfo.accountType || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="杠杆倍数">
                {accountOpening.accountInfo.leverage
                  ? `${accountOpening.accountInfo.leverage}:1`
                  : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="账户创建时间">
                {accountOpening.accountInfo.createdAt
                  ? formatDate(accountOpening.accountInfo.createdAt)
                  : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="账户名称">
                {accountOpening.accountInfo.accountName || '-'}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </>
      ) : (
        <Card>
          <Empty description="暂无开户审核信息" />
        </Card>
      )}

      {reviewResult && (
        <Card className="review-result-card" id="account-opening-review-result">
          <div className={`review-result ${reviewResult}`}>
            {reviewResult === 'passed' ? (
              <>
                <CheckOutlined className="result-icon" />
                <div className="result-text">审核通过</div>
              </>
            ) : (
              <>
                <CloseOutlined className="result-icon" />
                <div className="result-text">审核不通过</div>
              </>
            )}
          </div>
        </Card>
      )}

      <ReviewHistoryTable history={history} title="开户审核历史记录" />
    </div>
  )
}

// KYC审核Tab内容
interface KYCAuditTabContentProps {
  detail: KYCReviewDetail
  isReviewed: boolean
  submitting: boolean
  reviewResult: 'passed' | 'rejected' | null
  onApprove: () => void
  onReject: () => void
}

function KYCAuditTabContent({
  detail,
  isReviewed: _isReviewed,
  submitting: _submitting,
  reviewResult,
  onApprove: _onApprove,
  onReject: _onReject,
}: KYCAuditTabContentProps) {
  return (
    <div className="kyc-audit-tab">
      <Card title="KYC审核材料" className="materials-card">
        <div className="materials-grid">
          <div className="material-item">
            <div className="material-label">身份证正面</div>
            <Image
              width={200}
              src={detail.materials.idCardFront}
              alt="身份证正面"
              preview={{ mask: '查看大图' }}
            />
          </div>
          <div className="material-item">
            <div className="material-label">身份证反面</div>
            <Image
              width={200}
              src={detail.materials.idCardBack}
              alt="身份证反面"
              preview={{ mask: '查看大图' }}
            />
          </div>
          <div className="material-item">
            <div className="material-label">手持身份证照片</div>
            <Image
              width={200}
              src={detail.materials.selfie}
              alt="手持身份证"
              preview={{ mask: '查看大图' }}
            />
          </div>
          <div className="material-item">
            <div className="material-label">地址证明文件</div>
            <Image
              width={200}
              src={detail.materials.addressProof}
              alt="地址证明"
              preview={{ mask: '查看大图' }}
            />
          </div>
        </div>
      </Card>

      {reviewResult && (
        <Card className="review-result-card" id="review-result">
          <div className={`review-result ${reviewResult}`}>
            {reviewResult === 'passed' ? (
              <>
                <CheckOutlined className="result-icon" />
                <div className="result-text">审核通过</div>
              </>
            ) : (
              <>
                <CloseOutlined className="result-icon" />
                <div className="result-text">审核不通过</div>
                {detail.kyc.reviewComment && (
                  <div className="result-comment">理由：{detail.kyc.reviewComment}</div>
                )}
              </>
            )}
          </div>
        </Card>
      )}

      <ReviewHistoryTable history={detail.history} title="KYC审核历史记录" />
    </div>
  )
}

// 审核历史表格组件
interface ReviewHistoryTableProps {
  history: ReviewHistory[]
  title?: string
}

function ReviewHistoryTable({ history, title = '审核历史记录' }: ReviewHistoryTableProps) {
  const [showAll, setShowAll] = useState(false)
  
  // 按时间倒序排列（最新在最上方）
  const sortedHistory = [...history].sort((a, b) => {
    const timeA = a.reviewedAt ? new Date(a.reviewedAt).getTime() : 0
    const timeB = b.reviewedAt ? new Date(b.reviewedAt).getTime() : 0
    return timeB - timeA
  })
  
  const displayHistory = showAll ? sortedHistory : sortedHistory.slice(0, 3)

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const columns: ColumnsType<ReviewHistory> = [
    {
      title: '审核时间',
      dataIndex: 'reviewedAt',
      key: 'reviewedAt',
      width: 180,
      render: (text) => (text ? formatDate(text) : '-'),
    },
    {
      title: '审核类型',
      dataIndex: 'reviewType',
      key: 'reviewType',
      width: 120,
      render: (type) => (type === 'manual' ? '人工审核' : '自动审核'),
    },
    {
      title: '审核人',
      dataIndex: 'reviewedBy',
      key: 'reviewedBy',
      width: 120,
      render: (text) => text || '-',
    },
    {
      title: '审核状态',
      dataIndex: 'status',
      key: 'status',
      width: 150,
      render: (status) => (
        <Space>
          {getStatusIcon(status)}
          <span>{getStatusText(status)}</span>
        </Space>
      ),
    },
    {
      title: '审核意见/失败原因',
      key: 'comment',
      width: 250,
      render: (_, record) => {
        const comment = record.reviewComment || record.reason || record.autoReviewResult
        return <span>{comment || '-'}</span>
      },
    },
    {
      title: '佐证材料',
      dataIndex: 'evidence',
      key: 'evidence',
      width: 150,
      render: (evidence) => {
        if (!evidence || evidence.length === 0) {
          return '-'
        }
        return (
          <Space>
            {evidence.slice(0, 3).map((url: string, index: number) => (
              <Image
                key={index}
                width={40}
                height={40}
                src={url}
                preview={{ mask: '预览' }}
                style={{ objectFit: 'cover', borderRadius: 4 }}
              />
            ))}
            {evidence.length > 3 && <span>+{evidence.length - 3}</span>}
          </Space>
        )
      },
    },
  ]

  return (
    <Card
      title={title}
      className="history-card"
      extra={
        history.length > 3 && (
          <Button type="link" onClick={() => setShowAll(!showAll)}>
            {showAll ? '收起' : '展开更多'}
          </Button>
        )
      }
    >
      <Table
        columns={columns}
        dataSource={displayHistory}
        rowKey="historyId"
        pagination={false}
        size="small"
      />
      {!showAll && history.length > 3 && (
        <div className="history-more-hint">
          共 {history.length} 条记录，显示最近 3 条
        </div>
      )}
    </Card>
  )
}

// 辅助信息面板组件
interface AuxiliaryInfoPanelProps {
  auxiliaryInfo?: RiskAuxiliaryInfo
}

function AuxiliaryInfoPanel({ auxiliaryInfo }: AuxiliaryInfoPanelProps) {
  if (!auxiliaryInfo) {
    return (
      <Card title="辅助信息" className="auxiliary-info-card">
        <Empty description="暂无辅助信息" />
      </Card>
    )
  }

  return (
    <div className="auxiliary-info-panel-content">
      {/* 风控评分 */}
      {auxiliaryInfo.riskScore && (
        <Card title="风控评分" className="auxiliary-card" size="small">
          <div className="risk-score">
            <div className="score-value">{auxiliaryInfo.riskScore.score}</div>
            <Tag
              color={
                auxiliaryInfo.riskScore.level === 'low'
                  ? 'green'
                  : auxiliaryInfo.riskScore.level === 'medium'
                  ? 'orange'
                  : auxiliaryInfo.riskScore.level === 'high'
                  ? 'red'
                  : 'purple'
              }
            >
              {auxiliaryInfo.riskScore.level === 'low'
                ? '低风险'
                : auxiliaryInfo.riskScore.level === 'medium'
                ? '中风险'
                : auxiliaryInfo.riskScore.level === 'high'
                ? '高风险'
                : '极高风险'}
            </Tag>
          </div>
          <div className="score-update-time">
            更新时间：{new Date(auxiliaryInfo.riskScore.updatedAt).toLocaleString('zh-CN')}
          </div>
        </Card>
      )}

      {/* 历史登录IP */}
      {auxiliaryInfo.loginIPs && auxiliaryInfo.loginIPs.length > 0 && (
        <Card
          title={
            <span>
              <GlobalOutlined /> 历史登录IP
            </span>
          }
          className="auxiliary-card"
          size="small"
        >
          <div className="login-ips">
            {auxiliaryInfo.loginIPs.slice(0, 5).map((item, index) => (
              <div key={index} className="login-ip-item">
                <div className="ip-info">
                  <span className="ip-address">{item.ip}</span>
                  <span className="ip-location">{item.country}</span>
                </div>
                <div className="ip-time">
                  {new Date(item.loginTime).toLocaleString('zh-CN', {
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
              </div>
            ))}
            {auxiliaryInfo.loginIPs.length > 5 && (
              <div className="more-hint">还有 {auxiliaryInfo.loginIPs.length - 5} 条记录</div>
            )}
          </div>
        </Card>
      )}

      {/* 近期异常行为 */}
      {auxiliaryInfo.abnormalBehaviors && auxiliaryInfo.abnormalBehaviors.length > 0 && (
        <Card
          title={
            <span>
              <WarningOutlined /> 近期异常行为
            </span>
          }
          className="auxiliary-card"
          size="small"
        >
          <div className="abnormal-behaviors">
            {auxiliaryInfo.abnormalBehaviors.map((item, index) => (
              <div key={index} className="behavior-item">
                <Tag
                  color={
                    item.severity === 'low'
                      ? 'default'
                      : item.severity === 'medium'
                      ? 'orange'
                      : 'red'
                  }
                >
                  {item.type}
                </Tag>
                <div className="behavior-desc">{item.description}</div>
                <div className="behavior-time">
                  {new Date(item.occurredAt).toLocaleString('zh-CN', {
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 同设备账户 */}
      {auxiliaryInfo.sameDeviceAccounts && auxiliaryInfo.sameDeviceAccounts.length > 0 && (
        <Card
          title={
            <span>
              <UserOutlined /> 同设备账户
            </span>
          }
          className="auxiliary-card"
          size="small"
        >
          <div className="same-device-accounts">
            {auxiliaryInfo.sameDeviceAccounts.map((item, index) => (
              <div key={index} className="account-item">
                <span className="account-id">{item.userId}</span>
                <span className="account-name">{item.userName}</span>
                <Tag>{item.accountStatus}</Tag>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 黑灰名单命中 */}
      {auxiliaryInfo.blacklistHits && auxiliaryInfo.blacklistHits.length > 0 && (
        <Card
          title={
            <span>
              <SafetyOutlined /> 黑灰名单命中
            </span>
          }
          className="auxiliary-card"
          size="small"
        >
          <div className="blacklist-hits">
            {auxiliaryInfo.blacklistHits.map((item, index) => (
              <div key={index} className="hit-item">
                <Tag color={item.listType === 'blacklist' ? 'red' : 'orange'}>
                  {item.listType === 'blacklist' ? '黑名单' : '灰名单'}
                </Tag>
                <div className="hit-reason">{item.reason}</div>
                <div className="hit-time">
                  {new Date(item.matchedAt).toLocaleString('zh-CN', {
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 标签信息 */}
      {auxiliaryInfo.tags && auxiliaryInfo.tags.length > 0 && (
        <Card
          title={
            <span>
              <TagOutlined /> 标签信息
            </span>
          }
          className="auxiliary-card"
          size="small"
        >
          <div className="tags-list">
            {auxiliaryInfo.tags.map((tag, index) => (
              <Tag key={index} color={tag.color}>
                {tag.name}
              </Tag>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}

export default KYCAuditDetail

