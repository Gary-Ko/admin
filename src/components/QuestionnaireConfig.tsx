import { useState, useEffect } from 'react'
import { Card, Button, Space, Select, message, Collapse, List, Popconfirm, Modal, Empty } from 'antd'
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons'
import type { Questionnaire, Language } from '../types/accountOpening'
import { getQuestionnaireLibrary } from '../services/accountOpeningApi'
import { getQuestionnaire } from '../services/questionnaireApi'
import type { Questionnaire as FullQuestionnaire, Module } from '../types/questionnaire'
import './QuestionnaireConfig.css'

const { Panel } = Collapse

interface QuestionnaireConfigProps {
  value?: Questionnaire[]
  onChange?: (value: Questionnaire[]) => void
  language?: Language
}

function QuestionnaireConfig({ value, onChange, language = 'zh-CN' }: QuestionnaireConfigProps) {
  const [questionnaireLibrary, setQuestionnaireLibrary] = useState<Questionnaire[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [selectedQuestionnaireId, setSelectedQuestionnaireId] = useState<string>('')
  const [fullQuestionnaire, setFullQuestionnaire] = useState<FullQuestionnaire | null>(null)
  const [loading, setLoading] = useState(false)

  const questionnaires = value || []
  const currentQuestionnaire = questionnaires.length > 0 ? questionnaires[0] : null

  const loadQuestionnaireLibrary = async () => {
    try {
      const library = await getQuestionnaireLibrary(language)
      setQuestionnaireLibrary(library)
    } catch (error) {
      console.error('加载问卷库失败', error)
    }
  }

  // 加载完整问卷信息
  const loadFullQuestionnaire = async (questionnaireId: string) => {
    try {
      setLoading(true)
      const full = await getQuestionnaire(questionnaireId)
      setFullQuestionnaire(full)
    } catch (error) {
      console.error('加载问卷详情失败', error)
      message.error('加载问卷详情失败')
    } finally {
      setLoading(false)
    }
  }

  // 当语言变化时，重新加载问卷库
  useEffect(() => {
    loadQuestionnaireLibrary()
  }, [language])

  // 当问卷ID变化时，加载完整问卷信息
  useEffect(() => {
    if (currentQuestionnaire?.id) {
      loadFullQuestionnaire(currentQuestionnaire.id)
    } else {
      setFullQuestionnaire(null)
    }
  }, [currentQuestionnaire?.id])

  const handleAdd = () => {
    setSelectedQuestionnaireId('')
    setModalVisible(true)
  }

  const handleAddQuestionnaire = async () => {
    if (!selectedQuestionnaireId) {
      message.warning('请选择问卷')
      return
    }

    const questionnaire = questionnaireLibrary.find(q => q.id === selectedQuestionnaireId)
    if (!questionnaire) {
      message.error('问卷不存在')
      return
    }

    // 只允许添加一个问卷
    onChange?.([questionnaire])
    setModalVisible(false)
    setSelectedQuestionnaireId('')
    message.success('问卷已添加')
  }

  const handleDelete = () => {
    onChange?.([])
    setFullQuestionnaire(null)
    message.success('问卷已删除')
  }

  // 获取可选择的问卷
  const availableQuestionnaires = questionnaireLibrary.filter(
    q => !currentQuestionnaire || q.id !== currentQuestionnaire.id
  )

  return (
    <Card title="问卷选择" className="questionnaire-config">
      <div className="questionnaire-header">
        <Button 
          type="primary" 
          icon={<PlusOutlined />} 
          onClick={handleAdd}
          disabled={!!currentQuestionnaire}
        >
          {currentQuestionnaire ? '已添加问卷' : '添加问卷'}
        </Button>
        {currentQuestionnaire && (
          <Popconfirm
            title="确定要删除这个问卷吗？"
            onConfirm={handleDelete}
            okText="确定"
            cancelText="取消"
          >
            <Button danger icon={<DeleteOutlined />}>
              删除问卷
            </Button>
          </Popconfirm>
        )}
      </div>

      {!currentQuestionnaire ? (
        <Empty description="暂无问卷，请添加" />
      ) : (
        <div className="questionnaire-content">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '20px' }}>加载中...</div>
          ) : fullQuestionnaire && fullQuestionnaire.modules && fullQuestionnaire.modules.length > 0 ? (
            <Collapse>
              {fullQuestionnaire.modules.map((module: Module) => (
                <Panel 
                  header={module.moduleName || `模块 ${module.moduleId}`} 
                  key={module.moduleId}
                >
                  {module.questions && module.questions.length > 0 ? (
                    <List
                      dataSource={module.questions}
                      renderItem={(question, index) => (
                        <List.Item>
                          <Space>
                            <span style={{ color: '#8c8c8c', minWidth: '40px' }}>
                              {index + 1}.
                            </span>
                            <div>
                              <div style={{ fontWeight: 500, marginBottom: 4 }}>
                                {question.questionText}
                              </div>
                              {question.questionType && (
                                <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                                  类型: {
                                    question.questionType === 'single_choice' ? '单选题' :
                                    question.questionType === 'multiple_choice' ? '多选题' :
                                    '简答题'
                                  }
                                </div>
                              )}
                              {question.options && question.options.length > 0 && (
                                <div style={{ marginTop: 8, fontSize: 12 }}>
                                  <div style={{ color: '#8c8c8c', marginBottom: 4 }}>选项：</div>
                                  {question.options.map((option, optIndex) => (
                                    <div key={option.optionId} style={{ marginLeft: 16, marginBottom: 4 }}>
                                      {String.fromCharCode(65 + optIndex)}. {option.optionText}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </Space>
                        </List.Item>
                      )}
                      locale={{ emptyText: '该模块暂无题目' }}
                    />
                  ) : (
                    <Empty description="该模块暂无题目" />
                  )}
                </Panel>
              ))}
            </Collapse>
          ) : (
            <Empty description="该问卷暂无模块" />
          )}
        </div>
      )}

      <Modal
        title="从问卷库选择问卷"
        open={modalVisible}
        onOk={handleAddQuestionnaire}
        onCancel={() => {
          setModalVisible(false)
          setSelectedQuestionnaireId('')
        }}
        okText="添加"
        cancelText="取消"
      >
        <div className="questionnaire-select">
          <span>选择问卷：</span>
          <Select
            value={selectedQuestionnaireId}
            onChange={setSelectedQuestionnaireId}
            style={{ width: '100%', marginTop: 8 }}
            placeholder="请选择问卷"
            showSearch
            filterOption={(input, option) =>
              (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
            }
            options={availableQuestionnaires.map(q => ({
              value: q.id,
              label: q.name,
            }))}
          />
        </div>
      </Modal>
    </Card>
  )
}

export default QuestionnaireConfig

