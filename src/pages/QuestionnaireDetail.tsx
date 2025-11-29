import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Card,
  Button,
  Space,
  Descriptions,
  Tag,
  Typography,
  message,
  Spin,
  Divider,
} from 'antd'
import {
  ArrowLeftOutlined,
  EditOutlined,
} from '@ant-design/icons'
import type { Questionnaire } from '../types/questionnaire'
import { getQuestionnaire } from '../services/questionnaireApi'
import './QuestionnaireDetail.css'

const { Title } = Typography

function QuestionnaireDetail() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [loading, setLoading] = useState(false)
  const [questionnaire, setQuestionnaire] = useState<Questionnaire | null>(null)

  useEffect(() => {
    loadData()
  }, [id])

  const loadData = async () => {
    if (!id) return

    setLoading(true)
    try {
      const data = await getQuestionnaire(id)
      setQuestionnaire(data)
    } catch (error) {
      message.error('加载问卷详情失败')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusTag = (status: string) => {
    const statusMap: Record<string, { color: string; text: string }> = {
      draft: { color: 'default', text: '草稿' },
      enabled: { color: 'green', text: '启用' },
      disabled: { color: 'red', text: '停用' },
    }
    const config = statusMap[status] || { color: 'default', text: status }
    return <Tag color={config.color}>{config.text}</Tag>
  }

  const handleEdit = () => {
    if (questionnaire) {
      navigate(`/platform/questionnaire/edit/${questionnaire.questionnaireId}`)
    }
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    )
  }

  if (!questionnaire) {
    return <div>问卷不存在</div>
  }

  const module = questionnaire.modules && questionnaire.modules.length > 0 
    ? questionnaire.modules[0] 
    : null

  return (
    <div className="questionnaire-detail-page">
      <div className="page-header">
        <Space>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/platform/questionnaire/list')}>
            返回
          </Button>
          <Title level={2}>问卷详情</Title>
          {questionnaire.status === 'draft' && (
            <Button type="primary" icon={<EditOutlined />} onClick={handleEdit}>
              编辑
            </Button>
          )}
        </Space>
      </div>

      <Card title="基础信息" className="detail-card">
        <Descriptions column={2}>
          <Descriptions.Item label="问卷名称">{questionnaire.questionnaireName}</Descriptions.Item>
          <Descriptions.Item label="状态">{getStatusTag(questionnaire.status)}</Descriptions.Item>
          <Descriptions.Item label="归属区域">
            {(questionnaire.regions || []).join(', ')}
          </Descriptions.Item>
          <Descriptions.Item label="语言">
            {(questionnaire.language || questionnaire.languages || []).join(', ')}
          </Descriptions.Item>
          <Descriptions.Item label="问卷模块名称">{questionnaire.moduleName || '-'}</Descriptions.Item>
          <Descriptions.Item label="用户可见">
            {questionnaire.userVisible ? '是' : '否'}
          </Descriptions.Item>
          {questionnaire.remark && (
            <Descriptions.Item label="备注" span={2}>
              {questionnaire.remark}
            </Descriptions.Item>
          )}
          {questionnaire.latestOperator && (
            <Descriptions.Item label="最新操作人">
              {questionnaire.latestOperator}
            </Descriptions.Item>
          )}
          {questionnaire.latestOperationTime && (
            <Descriptions.Item label="最新操作时间">
              {new Date(questionnaire.latestOperationTime).toLocaleString('zh-CN')}
            </Descriptions.Item>
          )}
        </Descriptions>
      </Card>

      {module && (
        <>
          <Card title="模块规则配置" className="detail-card">
            <Descriptions column={1}>
              <Descriptions.Item label="模块名称">{module.moduleName}</Descriptions.Item>
              <Descriptions.Item label="通过规则">
                {module.passRule?.type === 'unlimited' && '无限制'}
                {module.passRule?.type === 'minCorrect' && 
                  `最少答对 ${module.passRule.minCorrectCount} 题`}
                {module.passRule?.type === 'minScore' && 
                  `最低及格分数 ${module.passRule.minScore}`}
              </Descriptions.Item>
              <Descriptions.Item label="重试规则">
                {module.retryRule?.type === 'unlimited' && '无限制'}
                {module.retryRule?.type === 'maxAttempts' && 
                  `最大尝试次数 ${module.retryRule.maxAttempts}`}
              </Descriptions.Item>
              <Descriptions.Item label="用户确认告知">
                {module.userConfirmation?.enabled ? '已启用' : '未启用'}
              </Descriptions.Item>
            </Descriptions>
          </Card>

          {module.questions && module.questions.length > 0 && (
            <Card title="题目列表" className="detail-card">
              {module.questions.map((question, index) => (
                <div key={question.questionId} style={{ marginBottom: 24 }}>
                  <div style={{ marginBottom: 8 }}>
                    <Tag color="blue">题目 {index + 1}</Tag>
                    <strong>{question.questionText}</strong>
                  </div>
                  <div style={{ marginLeft: 24, color: '#8c8c8c', marginBottom: 8 }}>
                    题型: {getQuestionTypeText(question.questionType)}
                  </div>
                  {question.options && question.options.length > 0 && (
                    <div style={{ marginLeft: 24 }}>
                      {question.options.map((option, optIndex) => (
                        <div key={option.optionId} style={{ marginBottom: 4 }}>
                          {optIndex + 1}. {option.optionText}
                          {option.isCorrect && <Tag color="green" style={{ marginLeft: 8 }}>正确答案</Tag>}
                          {option.score !== undefined && (
                            <Tag style={{ marginLeft: 8 }}>分值: {option.score}</Tag>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  {index < (module.questions?.length || 0) - 1 && <Divider />}
                </div>
              ))}
            </Card>
          )}
        </>
      )}
    </div>
  )
}

function getQuestionTypeText(type: string): string {
  const typeMap: Record<string, string> = {
    single_choice: '单选',
    multiple_choice: '多选',
    short_answer: '简答',
  }
  return typeMap[type] || type
}

export default QuestionnaireDetail

