import { useState, useEffect } from 'react'
import {
  Card,
  Button,
  Space,
  List,
  Popconfirm,
  Modal,
  Select,
  message,
  Empty,
  Input,
  Tooltip,
} from 'antd'
import {
  PlusOutlined,
  DeleteOutlined,
  EditOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  DatabaseOutlined,
  SettingOutlined,
  QuestionCircleOutlined,
} from '@ant-design/icons'
import type {
  Question,
  QuestionPool,
  PassRule,
  RetryRule,
  UserConfirmation,
  ModuleComplianceCheck,
  Module,
} from '../types/questionnaire'
import { getQuestionPools } from '../services/questionnaireApi'
import QuestionEditor from './QuestionEditor'
import ModuleRuleModal from './ModuleRuleModal'
import './QuestionModuleConfig.css'

interface QuestionModuleConfigProps {
  value?: Module[]
  onChange?: (modules: Module[]) => void
  regions?: string[]
}

function QuestionModuleConfig({
  value = [],
  onChange,
  regions = [],
}: QuestionModuleConfigProps) {
  const [modules, setModules] = useState<Module[]>(value)
  const [editingQuestion, setEditingQuestion] = useState<{ moduleIndex: number; question: Question | null }>({
    moduleIndex: 0,
    question: null,
  })
  const [editorVisible, setEditorVisible] = useState(false)
  const [poolModalVisible, setPoolModalVisible] = useState(false)
  const [ruleModalVisible, setRuleModalVisible] = useState(false)
  const [currentModuleIndex, setCurrentModuleIndex] = useState(0)
  const [pools, setPools] = useState<QuestionPool[]>([])
  const [selectedPoolId, setSelectedPoolId] = useState<string>('')
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<string[]>([])

  useEffect(() => {
    if (value && value.length > 0) {
      setModules(value)
    }
  }, [value])

  // 初始化：如果没有模块，创建一个默认模块
  useEffect(() => {
    if (modules.length === 0 && (!value || value.length === 0)) {
      const defaultModule: Module = {
        moduleId: `module-${Date.now()}`,
        moduleName: '模块1',
        strategy: 'static',
        questions: [],
        passRule: { type: 'unlimited' },
        retryRule: { type: 'unlimited' },
        userConfirmation: { enabled: false },
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      setModules([defaultModule])
      onChange?.([defaultModule])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    loadPools()
  }, [regions])

  const loadPools = async () => {
    try {
      const poolsData = await getQuestionPools()
      // 根据区域筛选题库（这里简化处理，实际应该根据区域筛选）
      setPools(poolsData)
    } catch (error) {
      console.error('加载题库失败', error)
    }
  }

  const handleAddModule = () => {
    const newModule: Module = {
      moduleId: `module-${Date.now()}`,
      moduleName: `模块${modules.length + 1}`,
      strategy: 'static',
      questions: [],
      passRule: { type: 'unlimited' },
      retryRule: { type: 'unlimited' },
      userConfirmation: { enabled: false },
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    const newModules = [...modules, newModule]
    setModules(newModules)
    onChange?.(newModules)
    message.success('模块添加成功')
  }

  const handleDeleteModule = (moduleIndex: number) => {
    if (modules.length <= 1) {
      message.warning('至少需要保留一个模块')
      return
    }
    const newModules = modules.filter((_, i) => i !== moduleIndex)
    setModules(newModules)
    onChange?.(newModules)
    message.success('模块删除成功')
  }

  const handleOpenRuleModal = (moduleIndex: number) => {
    setCurrentModuleIndex(moduleIndex)
    setRuleModalVisible(true)
  }

  const handleSaveRule = (moduleIndex: number, rules: {
    passRule: PassRule
    retryRule: RetryRule
    userConfirmation: UserConfirmation
    complianceCheck?: ModuleComplianceCheck
  }) => {
    const newModules = modules.map((module, index) => {
      if (index === moduleIndex) {
        return {
          ...module,
          passRule: rules.passRule,
          retryRule: rules.retryRule,
          userConfirmation: rules.userConfirmation,
          complianceCheck: rules.complianceCheck,
        }
      }
      return module
    })
    setModules(newModules)
    onChange?.(newModules)
    setRuleModalVisible(false)
    message.success('模块规则保存成功')
  }

  const handleAddQuestion = (moduleIndex: number) => {
    setEditingQuestion({ moduleIndex, question: null })
    setEditorVisible(true)
  }

  const handleEditQuestion = (moduleIndex: number, question: Question) => {
    setEditingQuestion({ moduleIndex, question })
    setEditorVisible(true)
  }

  const handleSaveQuestion = (savedQuestion: Question) => {
    const { moduleIndex, question } = editingQuestion
    const module = modules[moduleIndex]
    if (!module) return

    let newQuestions: Question[]
    if (question) {
      // 编辑
      newQuestions = module.questions?.map(q =>
        q.questionId === savedQuestion.questionId ? savedQuestion : q
      ) || []
    } else {
      // 新增
      const newQuestion = {
        ...savedQuestion,
        order: (module.questions?.length || 0) + 1,
      }
      newQuestions = [...(module.questions || []), newQuestion]
    }

    const newModules = modules.map((m, index) => {
      if (index === moduleIndex) {
        return { ...m, questions: newQuestions }
      }
      return m
    })
    setModules(newModules)
    onChange?.(newModules)
    setEditorVisible(false)
    setEditingQuestion({ moduleIndex: 0, question: null })
    message.success('题目保存成功')
  }

  const handleDeleteQuestion = (moduleIndex: number, questionId: string) => {
    const module = modules[moduleIndex]
    if (!module) return

    const newQuestions = (module.questions || [])
      .filter(q => q.questionId !== questionId)
      .map((q, index) => ({ ...q, order: index + 1 }))

    const newModules = modules.map((m, index) => {
      if (index === moduleIndex) {
        return { ...m, questions: newQuestions }
      }
      return m
    })
    setModules(newModules)
    onChange?.(newModules)
    message.success('题目删除成功')
  }

  const handleMoveQuestion = (moduleIndex: number, questionIndex: number, direction: 'up' | 'down') => {
    const module = modules[moduleIndex]
    if (!module) return

    const questions = [...(module.questions || [])]
    if (direction === 'up' && questionIndex > 0) {
      ;[questions[questionIndex], questions[questionIndex - 1]] = [
        questions[questionIndex - 1],
        questions[questionIndex],
      ]
    } else if (direction === 'down' && questionIndex < questions.length - 1) {
      ;[questions[questionIndex], questions[questionIndex + 1]] = [
        questions[questionIndex + 1],
        questions[questionIndex],
      ]
    }
    const reorderedQuestions = questions.map((q, i) => ({ ...q, order: i + 1 }))

    const newModules = modules.map((m, index) => {
      if (index === moduleIndex) {
        return { ...m, questions: reorderedQuestions }
      }
      return m
    })
    setModules(newModules)
    onChange?.(newModules)
  }

  const [currentModuleIndexForPool, setCurrentModuleIndexForPool] = useState(0)

  const handleSelectPool = (moduleIndex: number) => {
    setCurrentModuleIndexForPool(moduleIndex)
    setPoolModalVisible(true)
  }

  const handleAddFromPool = () => {
    if (!selectedPoolId) {
      message.warning('请选择题库')
      return
    }
    if (selectedQuestionIds.length === 0) {
      message.warning('请选择题目')
      return
    }

    const pool = pools.find(p => p.poolId === selectedPoolId)
    if (!pool) {
      message.error('题库不存在')
      return
    }

    const module = modules[currentModuleIndexForPool]
    if (!module) return

    const selectedQuestions = pool.questions
      .filter(q => selectedQuestionIds.includes(q.questionId))
      .map((q, index) => ({
        ...q,
        questionId: `q-${Date.now()}-${index}`,
        order: (module.questions?.length || 0) + index + 1,
      }))

    const newQuestions = [...(module.questions || []), ...selectedQuestions]
    const newModules = modules.map((m, index) => {
      if (index === currentModuleIndexForPool) {
        return { ...m, questions: newQuestions }
      }
      return m
    })
    setModules(newModules)
    onChange?.(newModules)
    setPoolModalVisible(false)
    setSelectedPoolId('')
    setSelectedQuestionIds([])
    message.success('题目添加成功')
  }

  const selectedPool = pools.find(p => p.poolId === selectedPoolId)
  const currentModule = modules[currentModuleIndex] || (modules.length > 0 ? modules[0] : null)

  return (
    <div className="question-module-config">
      <Card
        title="题目模块配置"
        extra={
          <Button
            danger
            icon={<PlusOutlined />}
            onClick={handleAddModule}
          >
            添加模块
          </Button>
        }
        style={{ marginBottom: 16 }}
      />

      {/* 模块列表 */}
      {modules.map((module, moduleIndex) => (
        <Card
          key={module.moduleId}
          title={
            <Space>
              <span>模块 {moduleIndex + 1}</span>
              {modules.length > 1 && (
                <Popconfirm
                  title="确定要删除这个模块吗？"
                  onConfirm={() => handleDeleteModule(moduleIndex)}
                  okText="确定"
                  cancelText="取消"
                >
                  <Button
                    type="link"
                    danger
                    size="small"
                    icon={<DeleteOutlined />}
                  >
                    删除模块
                  </Button>
                </Popconfirm>
              )}
            </Space>
          }
          extra={
            <Space>
              <Space>
                <span>
                  问卷模块名称
                  <Tooltip title="该字段填写问卷的人可见">
                    <QuestionCircleOutlined style={{ marginLeft: 4 }} />
                  </Tooltip>
                  <span style={{ color: 'red', marginLeft: 4 }}>*</span>
                </span>
                <Input
                  value={module.moduleName}
                  onChange={e => {
                    const newModules = modules.map((m, index) => {
                      if (index === moduleIndex) {
                        return { ...m, moduleName: e.target.value }
                      }
                      return m
                    })
                    setModules(newModules)
                    onChange?.(newModules)
                  }}
                  placeholder="请输入问卷模块名称"
                  style={{ width: 200 }}
                />
              </Space>
              <Button
                icon={<DatabaseOutlined />}
                onClick={() => handleSelectPool(moduleIndex)}
              >
                选择题库
              </Button>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => handleAddQuestion(moduleIndex)}
              >
                添加题目
              </Button>
              <Button
                icon={<SettingOutlined />}
                onClick={() => {
                  setCurrentModuleIndex(moduleIndex)
                  handleOpenRuleModal(moduleIndex)
                }}
              >
                模块规则
              </Button>
            </Space>
          }
          style={{ marginBottom: 16 }}
        >
          {(module.questions || []).length === 0 ? (
            <Empty description="暂无题目，请添加题目或从题库选择" />
          ) : (
            <List
              dataSource={module.questions || []}
              renderItem={(question, questionIndex) => (
                <List.Item className="question-item">
                  <Space style={{ width: '100%' }}>
                    <span className="question-order">{questionIndex + 1}</span>
                    <div className="question-info" style={{ flex: 1 }}>
                      <div className="question-text">
                        {question.questionText || '未命名题目'}
                      </div>
                      <div className="question-meta">
                        <span>题型: {getQuestionTypeText(question.questionType)}</span>
                        {question.options && (
                          <span>选项数: {question.options.length}</span>
                        )}
                      </div>
                    </div>
                    <Space className="question-actions">
                      <Button
                        type="text"
                        size="small"
                        icon={<ArrowUpOutlined />}
                        disabled={questionIndex === 0}
                        onClick={() => handleMoveQuestion(moduleIndex, questionIndex, 'up')}
                      />
                      <Button
                        type="text"
                        size="small"
                        icon={<ArrowDownOutlined />}
                        disabled={questionIndex === (module.questions?.length || 0) - 1}
                        onClick={() => handleMoveQuestion(moduleIndex, questionIndex, 'down')}
                      />
                      <Button
                        type="text"
                        size="small"
                        icon={<EditOutlined />}
                        onClick={() => handleEditQuestion(moduleIndex, question)}
                      />
                      <Popconfirm
                        title="确定要删除这个题目吗？"
                        onConfirm={() => handleDeleteQuestion(moduleIndex, question.questionId)}
                        okText="确定"
                        cancelText="取消"
                      >
                        <Button
                          type="text"
                          danger
                          size="small"
                          icon={<DeleteOutlined />}
                        />
                      </Popconfirm>
                    </Space>
                  </Space>
                </List.Item>
              )}
            />
          )}
        </Card>
      ))}

      <Modal
        title="编辑题目"
        open={editorVisible}
        onCancel={() => {
          setEditorVisible(false)
          setEditingQuestion({ moduleIndex: 0, question: null })
        }}
        footer={null}
        width={800}
      >
        <QuestionEditor
          question={editingQuestion.question || undefined}
          passRule={modules[editingQuestion.moduleIndex]?.passRule || { type: 'unlimited' }}
          allQuestions={modules.flatMap(m => m.questions || [])}
          onSave={handleSaveQuestion}
          onCancel={() => {
            setEditorVisible(false)
            setEditingQuestion({ moduleIndex: 0, question: null })
          }}
        />
      </Modal>

      {currentModule && (
        <ModuleRuleModal
          visible={ruleModalVisible}
          moduleIndex={currentModuleIndex}
          passRule={currentModule.passRule}
          retryRule={currentModule.retryRule}
          userConfirmation={currentModule.userConfirmation}
          complianceCheck={currentModule.complianceCheck}
          questions={currentModule.questions || []}
          onOk={rules => handleSaveRule(currentModuleIndex, rules)}
          onCancel={() => setRuleModalVisible(false)}
        />
      )}

      <Modal
        title={`从题库选择题目 - 模块 ${currentModuleIndexForPool + 1}`}
        open={poolModalVisible}
        onOk={handleAddFromPool}
        onCancel={() => {
          setPoolModalVisible(false)
          setSelectedPoolId('')
          setSelectedQuestionIds([])
        }}
        okText="添加"
        cancelText="取消"
        width={800}
      >
        <Space direction="vertical" style={{ width: '100%' }} size="large">
          <div>
            <span style={{ marginRight: 8 }}>选择题库：</span>
            <Select
              value={selectedPoolId}
              onChange={value => {
                setSelectedPoolId(value)
                setSelectedQuestionIds([])
              }}
              style={{ width: 300 }}
              placeholder="请选择题库"
            >
              {pools.map(pool => (
                <Select.Option key={pool.poolId} value={pool.poolId}>
                  {pool.poolName} ({pool.questions.length}题)
                </Select.Option>
              ))}
            </Select>
          </div>
          {selectedPool && (
            <div>
              <div style={{ marginBottom: 8 }}>选择题目：</div>
              <Select
                mode="multiple"
                value={selectedQuestionIds}
                onChange={setSelectedQuestionIds}
                style={{ width: '100%' }}
                placeholder="请选择题目"
              >
                {selectedPool.questions.map(q => (
                  <Select.Option key={q.questionId} value={q.questionId}>
                    {q.questionText}
                  </Select.Option>
                ))}
              </Select>
            </div>
          )}
        </Space>
      </Modal>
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

export default QuestionModuleConfig

