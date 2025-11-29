import { useState, useEffect } from 'react'
import {
  Card,
  Button,
  Space,
  Input,
  Select,
  Table,
  Modal,
  Form,
  InputNumber,
  message,
  Spin,
  Typography,
  Popconfirm,
  Tag,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
} from '@ant-design/icons'
import type { QuestionPool, Question } from '../types/questionnaire'
import {
  getQuestionPools,
  createQuestionPool,
  updateQuestionPool,
  deleteQuestionPool,
  addQuestionToPool,
  updateQuestion,
  deleteQuestion,
} from '../services/questionnaireApi'
import './QuestionBankSettings.css'

const { Title } = Typography
const { TextArea } = Input

function QuestionBankSettings() {
  const [loading, setLoading] = useState(false)
  const [pools, setPools] = useState<QuestionPool[]>([])
  const [selectedPoolId, setSelectedPoolId] = useState<string | null>(null)
  const [poolModalVisible, setPoolModalVisible] = useState(false)
  const [questionModalVisible, setQuestionModalVisible] = useState(false)
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null)
  const [poolForm] = Form.useForm()
  const [questionForm] = Form.useForm()

  useEffect(() => {
    loadPools()
  }, [])

  const loadPools = async () => {
    setLoading(true)
    try {
      const data = await getQuestionPools()
      setPools(data)
      if (data.length > 0 && !selectedPoolId) {
        setSelectedPoolId(data[0].poolId)
      }
    } catch (error) {
      message.error('加载题库失败')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const selectedPool = pools.find(p => p.poolId === selectedPoolId)

  const handleCreatePool = async () => {
    try {
      const values = await poolForm.validateFields()
      await createQuestionPool({
        poolName: values.poolName,
        description: values.description,
        questions: [],
      })
      message.success('题库创建成功')
      setPoolModalVisible(false)
      poolForm.resetFields()
      loadPools()
    } catch (error) {
      console.error(error)
    }
  }

  const handleUpdatePool = async () => {
    if (!selectedPoolId) return

    try {
      const values = await poolForm.validateFields()
      await updateQuestionPool(selectedPoolId, {
        poolName: values.poolName,
        description: values.description,
      })
      message.success('题库更新成功')
      setPoolModalVisible(false)
      poolForm.resetFields()
      loadPools()
    } catch (error) {
      console.error(error)
    }
  }

  const handleDeletePool = async (poolId: string) => {
    try {
      await deleteQuestionPool(poolId)
      message.success('题库删除成功')
      if (selectedPoolId === poolId) {
        setSelectedPoolId(null)
      }
      loadPools()
    } catch (error) {
      message.error('删除题库失败')
      console.error(error)
    }
  }

  const handleAddQuestion = () => {
    setEditingQuestion(null)
    questionForm.resetFields()
    setQuestionModalVisible(true)
  }

  const handleEditQuestion = (question: Question) => {
    setEditingQuestion(question)
    questionForm.setFieldsValue({
      questionText: question.questionText,
      questionType: question.questionType,
      options: question.options?.map(opt => opt.optionText).join('\n'),
      score: question.options?.find(opt => opt.score !== undefined)?.score,
      correctAnswer: question.options?.find(opt => opt.isCorrect)?.optionId,
    })
    setQuestionModalVisible(true)
  }

  const handleSaveQuestion = async () => {
    if (!selectedPoolId) return

    try {
      const values = await questionForm.validateFields()
      const options =
        values.questionType === 'single_choice' || values.questionType === 'multiple_choice'
          ? values.options
              .split('\n')
              .filter((opt: string) => opt.trim())
              .map((opt: string, index: number) => ({
                optionId: `opt-${index}`,
                optionText: opt.trim(),
                isCorrect: values.correctAnswer === `opt-${index}`,
                score: values.score,
              }))
          : undefined

      if (editingQuestion) {
        await updateQuestion(selectedPoolId, editingQuestion.questionId, {
          questionText: values.questionText,
          questionType: values.questionType,
          options,
          order: editingQuestion.order || 0,
        })
        message.success('题目更新成功')
      } else {
        await addQuestionToPool(selectedPoolId, {
          questionText: values.questionText,
          questionType: values.questionType,
          options,
          order: 0,
        })
        message.success('题目添加成功')
      }

      setQuestionModalVisible(false)
      questionForm.resetFields()
      setEditingQuestion(null)
      loadPools()
    } catch (error) {
      console.error(error)
    }
  }

  const handleDeleteQuestion = async (questionId: string) => {
    if (!selectedPoolId) return

    try {
      await deleteQuestion(selectedPoolId, questionId)
      message.success('题目删除成功')
      loadPools()
    } catch (error) {
      message.error('删除题目失败')
      console.error(error)
    }
  }

  const poolColumns = [
    {
      title: '题库名称',
      dataIndex: 'poolName',
      key: 'poolName',
    },
    {
      title: '题目数量',
      dataIndex: 'questions',
      key: 'questionCount',
      render: (questions: Question[]) => questions.length,
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (text: string) => new Date(text).toLocaleDateString(),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: QuestionPool) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => {
              poolForm.setFieldsValue({
                poolName: record.poolName,
                description: record.description,
              })
              setSelectedPoolId(record.poolId)
              setPoolModalVisible(true)
            }}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个题库吗？"
            onConfirm={() => handleDeletePool(record.poolId)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  const questionColumns = [
    {
      title: '题目内容',
      dataIndex: 'questionText',
      key: 'questionText',
      ellipsis: true,
    },
    {
      title: '题型',
      dataIndex: 'questionType',
      key: 'questionType',
      render: (type: string) => {
        const typeMap: Record<string, string> = {
          single_choice: '单选',
          multiple_choice: '多选',
          text: '文本',
          number: '数字',
        }
        return <Tag>{typeMap[type] || type}</Tag>
      },
    },
    {
      title: '分值',
      dataIndex: 'score',
      key: 'score',
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (text: string) => new Date(text).toLocaleDateString(),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Question) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEditQuestion(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这道题目吗？"
            onConfirm={() => handleDeleteQuestion(record.questionId)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  if (loading && pools.length === 0) {
    return (
      <div className="loading-container">
        <Spin size="large" />
      </div>
    )
  }

  return (
    <div className="question-bank-settings">
      <div className="page-header">
        <Title level={2}>题库列表</Title>
      </div>

      <div className="content-wrapper">
        {/* 左侧：题库列表 */}
        <Card
          title="题库列表"
          className="pool-list-card"
          extra={
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                poolForm.resetFields()
                setSelectedPoolId(null)
                setPoolModalVisible(true)
              }}
            >
              创建题库
            </Button>
          }
        >
          <Table
            dataSource={pools}
            columns={poolColumns}
            rowKey="poolId"
            pagination={false}
            rowSelection={{
              type: 'radio',
              selectedRowKeys: selectedPoolId ? [selectedPoolId] : [],
              onSelect: (record) => {
                setSelectedPoolId(record.poolId)
              },
            }}
            onRow={(record) => ({
              onClick: () => {
                setSelectedPoolId(record.poolId)
              },
            })}
          />
        </Card>

        {/* 右侧：题目管理 */}
        <Card
          title={selectedPool ? `题目管理 - ${selectedPool.poolName}` : '题目管理'}
          className="question-list-card"
          extra={
            selectedPool && (
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleAddQuestion}
              >
                添加题目
              </Button>
            )
          }
        >
          {selectedPool ? (
            <Table
              dataSource={selectedPool.questions.map(q => ({
                ...q,
                order: q.order || 0,
              }))}
              columns={questionColumns}
              rowKey="questionId"
              pagination={false}
              locale={{ emptyText: '暂无题目，请添加' }}
            />
          ) : (
            <div className="empty-state">请选择一个题库</div>
          )}
        </Card>
      </div>

      {/* 题库编辑弹窗 */}
      <Modal
        title={selectedPoolId ? '编辑题库' : '创建题库'}
        open={poolModalVisible}
        onOk={selectedPoolId ? handleUpdatePool : handleCreatePool}
        onCancel={() => {
          setPoolModalVisible(false)
          poolForm.resetFields()
        }}
        okText="保存"
        cancelText="取消"
      >
        <Form form={poolForm} layout="vertical">
          <Form.Item
            name="poolName"
            label="题库名称"
            rules={[{ required: true, message: '请输入题库名称' }]}
          >
            <Input placeholder="请输入题库名称" />
          </Form.Item>
          <Form.Item name="description" label="题库描述">
            <TextArea rows={3} placeholder="请输入题库描述（可选）" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 题目编辑弹窗 */}
      <Modal
        title={editingQuestion ? '编辑题目' : '添加题目'}
        open={questionModalVisible}
        onOk={handleSaveQuestion}
        onCancel={() => {
          setQuestionModalVisible(false)
          questionForm.resetFields()
          setEditingQuestion(null)
        }}
        okText="保存"
        cancelText="取消"
        width={600}
      >
        <Form form={questionForm} layout="vertical">
          <Form.Item
            name="questionText"
            label="题目内容"
            rules={[{ required: true, message: '请输入题目内容' }]}
          >
            <TextArea rows={3} placeholder="请输入题目内容" />
          </Form.Item>
          <Form.Item
            name="questionType"
            label="题型"
            rules={[{ required: true, message: '请选择题型' }]}
          >
            <Select placeholder="请选择题型">
              <Select.Option value="single_choice">单选</Select.Option>
              <Select.Option value="multiple_choice">多选</Select.Option>
              <Select.Option value="text">文本</Select.Option>
              <Select.Option value="number">数字</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item
            noStyle
            shouldUpdate={(prevValues, currentValues) =>
              prevValues.questionType !== currentValues.questionType
            }
          >
            {({ getFieldValue }) => {
              const questionType = getFieldValue('questionType')
              if (questionType === 'single_choice' || questionType === 'multiple_choice') {
                return (
                  <Form.Item
                    name="options"
                    label="选项（每行一个）"
                    rules={[{ required: true, message: '请输入选项，至少2个' }]}
                  >
                    <TextArea
                      rows={4}
                      placeholder="请输入选项，每行一个&#10;例如：&#10;A. 选项1&#10;B. 选项2"
                    />
                  </Form.Item>
                )
              }
              return null
            }}
          </Form.Item>
          <Form.Item
            name="score"
            label="分值"
            rules={[{ required: true, message: '请输入分值' }]}
          >
            <InputNumber min={0} precision={0} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            noStyle
            shouldUpdate={(prevValues, currentValues) =>
              prevValues.questionType !== currentValues.questionType
            }
          >
            {({ getFieldValue }) => {
              const questionType = getFieldValue('questionType')
              if (questionType === 'single_choice' || questionType === 'multiple_choice') {
                return (
                  <Form.Item
                    name="correctAnswer"
                    label="正确答案"
                    tooltip="单选请输入选项序号（如：0），多选请输入多个序号，用逗号分隔（如：0,1）"
                  >
                    <Input placeholder="请输入正确答案" />
                  </Form.Item>
                )
              }
              return null
            }}
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default QuestionBankSettings

