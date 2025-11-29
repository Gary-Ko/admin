import { useState, useEffect } from 'react'
import {
  Card,
  Form,
  Input,
  Radio,
  Button,
  Space,
  InputNumber,
  Switch,
  Select,
  message,
  Checkbox,
} from 'antd'
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons'
import type {
  Question,
  QuestionOption,
  SkipLogic,
  QuestionComplianceCheck,
  PassRule,
  ComplianceCondition,
} from '../types/questionnaire'
import './QuestionEditor.css'

const { TextArea } = Input

interface QuestionEditorProps {
  question?: Question
  passRule?: PassRule
  allQuestions?: Question[]
  onSave?: (question: Question) => void
  onCancel?: () => void
}

function QuestionEditor({
  question,
  passRule = { type: 'unlimited' },
  allQuestions = [],
  onSave,
  onCancel,
}: QuestionEditorProps) {
  const [form] = Form.useForm()
  const [questionType, setQuestionType] = useState<
    'single_choice' | 'multiple_choice' | 'short_answer'
  >(question?.questionType || 'single_choice')
  const [options, setOptions] = useState<QuestionOption[]>(
    question?.options || [
      { optionId: 'opt-1', optionText: '' },
      { optionId: 'opt-2', optionText: '' },
    ]
  )
  const [skipLogicEnabled, setSkipLogicEnabled] = useState(
    question?.skipLogic && question.skipLogic.length > 0
  )
  const [skipLogicList, setSkipLogicList] = useState<SkipLogic[]>(
    question?.skipLogic || []
  )
  const [complianceCheckEnabled, setComplianceCheckEnabled] = useState(
    !!question?.complianceCheck
  )
  const [complianceCheck, setComplianceCheck] = useState<QuestionComplianceCheck | undefined>(
    question?.complianceCheck
  )

  useEffect(() => {
    if (question) {
      form.setFieldsValue({
        questionText: question.questionText,
        questionType: question.questionType,
      })
      setQuestionType(question.questionType)
      setOptions(question.options || [])
      setSkipLogicEnabled(question.skipLogic && question.skipLogic.length > 0)
      setSkipLogicList(question.skipLogic || [])
      setComplianceCheckEnabled(!!question.complianceCheck)
      setComplianceCheck(question.complianceCheck)
    }
  }, [question, form])

  const handleAddOption = () => {
    const newOption: QuestionOption = {
      optionId: `opt-${Date.now()}`,
      optionText: '',
    }
    setOptions([...options, newOption])
  }

  const handleRemoveOption = (optionId: string) => {
    if (options.length <= 2) {
      message.warning('至少需要保留2个选项')
      return
    }
    setOptions(options.filter(opt => opt.optionId !== optionId))
  }

  const handleOptionChange = (optionId: string, field: string, value: any) => {
    setOptions(
      options.map(opt =>
        opt.optionId === optionId ? { ...opt, [field]: value } : opt
      )
    )
  }

  const handleAddSkipLogic = () => {
    setSkipLogicList([
      ...skipLogicList,
      { optionId: options[0]?.optionId || '', targetQuestionIds: [] },
    ])
  }

  const handleRemoveSkipLogic = (index: number) => {
    setSkipLogicList(skipLogicList.filter((_, i) => i !== index))
  }

  const handleSkipLogicChange = (
    index: number,
    field: 'optionId' | 'targetQuestionIds',
    value: any
  ) => {
    const newSkipLogicList = [...skipLogicList]
    newSkipLogicList[index] = {
      ...newSkipLogicList[index],
      [field]: value,
    }
    setSkipLogicList(newSkipLogicList)
  }

  const handleSave = () => {
    form
      .validateFields()
      .then(values => {
        if (questionType !== 'short_answer' && options.length < 2) {
          message.error('至少需要2个选项')
          return
        }

        if (
          questionType !== 'short_answer' &&
          options.some(opt => !opt.optionText.trim())
        ) {
          message.error('请填写所有选项内容')
          return
        }

        const savedQuestion: Question = {
          questionId: question?.questionId || `q-${Date.now()}`,
          questionText: values.questionText,
          questionType,
          options: questionType !== 'short_answer' ? options : undefined,
          skipLogic: skipLogicEnabled ? skipLogicList : undefined,
          complianceCheck: complianceCheckEnabled ? complianceCheck : undefined,
          order: question?.order || 0,
        }

        onSave?.(savedQuestion)
      })
      .catch(error => {
        console.error('验证失败:', error)
      })
  }

  const availableQuestions = allQuestions.filter(
    q => q.questionId !== question?.questionId
  )

  return (
    <div className="question-editor">
      <Form form={form} layout="vertical">
        <Card title={question ? '编辑题目' : '添加题目'} className="question-editor-card">
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            <Form.Item
              name="questionText"
              label="题目内容"
              rules={[{ required: true, message: '请输入题目内容' }]}
            >
              <TextArea rows={3} placeholder="请输入题目内容" />
            </Form.Item>

            <Form.Item
              name="questionType"
              label="题目类型"
              rules={[{ required: true, message: '请选择题型' }]}
            >
              <Radio.Group
                value={questionType}
                onChange={e => {
                  setQuestionType(e.target.value)
                  if (e.target.value === 'short_answer') {
                    setOptions([])
                  } else if (options.length === 0) {
                    setOptions([
                      { optionId: 'opt-1', optionText: '' },
                      { optionId: 'opt-2', optionText: '' },
                    ])
                  }
                }}
              >
                <Radio value="single_choice">单选</Radio>
                <Radio value="multiple_choice">多选</Radio>
                <Radio value="short_answer">简答</Radio>
              </Radio.Group>
            </Form.Item>

            {questionType !== 'short_answer' && (
              <div>
                <div style={{ marginBottom: 8 }}>选项配置：</div>
                {options.map((option, index) => (
                  <div key={option.optionId} style={{ marginBottom: 12 }}>
                    <Space style={{ width: '100%' }} align="start">
                      <span>{index + 1}.</span>
                      <Input
                        value={option.optionText}
                        onChange={e =>
                          handleOptionChange(option.optionId, 'optionText', e.target.value)
                        }
                        placeholder={`选项 ${index + 1}`}
                        style={{ flex: 1 }}
                      />
                      {passRule.type === 'minCorrect' && (
                        <Checkbox
                          checked={option.isCorrect}
                          onChange={e =>
                            handleOptionChange(option.optionId, 'isCorrect', e.target.checked)
                          }
                        >
                          正确答案
                        </Checkbox>
                      )}
                      {passRule.type === 'minScore' && (
                        <InputNumber
                          value={option.score}
                          onChange={value =>
                            handleOptionChange(option.optionId, 'score', value)
                          }
                          placeholder="分值"
                          min={0}
                          style={{ width: 100 }}
                        />
                      )}
                      {passRule.type === 'unlimited' && (
                        <Input
                          value={option.remark}
                          onChange={e =>
                            handleOptionChange(option.optionId, 'remark', e.target.value)
                          }
                          placeholder="备注（可选）"
                          style={{ width: 200 }}
                        />
                      )}
                      <Button
                        type="link"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => handleRemoveOption(option.optionId)}
                        disabled={options.length <= 2}
                      />
                    </Space>
                  </div>
                ))}
                <Button
                  type="dashed"
                  icon={<PlusOutlined />}
                  onClick={handleAddOption}
                  style={{ width: '100%' }}
                >
                  添加选项
                </Button>
              </div>
            )}

            {/* 跳题逻辑配置 */}
            <div>
              <Switch
                checked={skipLogicEnabled}
                onChange={checked => {
                  setSkipLogicEnabled(checked)
                  if (!checked) {
                    setSkipLogicList([])
                  } else if (skipLogicList.length === 0) {
                    handleAddSkipLogic()
                  }
                }}
              />
              <span style={{ marginLeft: 8 }}>启用跳题逻辑</span>
              {skipLogicEnabled && (
                <div style={{ marginTop: 16 }}>
                  {skipLogicList.map((logic, index) => (
                    <div key={index} style={{ marginBottom: 12, padding: 12, background: '#f5f5f5' }}>
                      <Space direction="vertical" style={{ width: '100%' }}>
                        <Space>
                          <span>选择选项：</span>
                          <Select
                            value={logic.optionId}
                            onChange={value =>
                              handleSkipLogicChange(index, 'optionId', value)
                            }
                            style={{ width: 200 }}
                            placeholder="请选择选项"
                          >
                            {options.map(opt => (
                              <Select.Option key={opt.optionId} value={opt.optionId}>
                                {opt.optionText || `选项 ${opt.optionId}`}
                              </Select.Option>
                            ))}
                          </Select>
                        </Space>
                        <Space>
                          <span>跳转至题目：</span>
                          <Select
                            mode="multiple"
                            value={logic.targetQuestionIds}
                            onChange={value =>
                              handleSkipLogicChange(index, 'targetQuestionIds', value)
                            }
                            style={{ width: 400 }}
                            placeholder="请选择目标题目"
                          >
                            {availableQuestions.map(q => (
                              <Select.Option key={q.questionId} value={q.questionId}>
                                {q.questionText.substring(0, 50)}
                                {q.questionText.length > 50 ? '...' : ''}
                              </Select.Option>
                            ))}
                          </Select>
                        </Space>
                        <Button
                          type="link"
                          danger
                          icon={<DeleteOutlined />}
                          onClick={() => handleRemoveSkipLogic(index)}
                        >
                          删除规则
                        </Button>
                      </Space>
                    </div>
                  ))}
                  <Button
                    type="dashed"
                    icon={<PlusOutlined />}
                    onClick={handleAddSkipLogic}
                    style={{ marginTop: 8 }}
                  >
                    添加跳题规则
                  </Button>
                </div>
              )}
            </div>

            {/* 合规校验配置 */}
            <div>
              <Switch
                checked={complianceCheckEnabled}
                onChange={checked => {
                  setComplianceCheckEnabled(checked)
                  if (!checked) {
                    setComplianceCheck(undefined)
                  } else if (!complianceCheck) {
                    setComplianceCheck({
                      logicOperator: 'AND',
                      hardBlock: {
                        enabled: false,
                        conditions: [],
                        promptMessage: '',
                      },
                      softPrompt: {
                        enabled: false,
                        conditions: [],
                        exceedCount: 3,
                        blockAfterExceed: false,
                        softPromptText: '',
                      },
                    })
                  }
                }}
              />
              <span style={{ marginLeft: 8 }}>启用合规校验</span>
              {complianceCheckEnabled && complianceCheck && (
                <div style={{ marginTop: 16 }}>
                  <Space direction="vertical" style={{ width: '100%' }} size="middle">
                    <div>
                      <span style={{ marginRight: 8 }}>逻辑运算符：</span>
                      <Select
                        value={complianceCheck.logicOperator}
                        onChange={value => {
                          setComplianceCheck({
                            ...complianceCheck,
                            logicOperator: value,
                          })
                        }}
                        style={{ width: 150 }}
                      >
                        <Select.Option value="AND">AND</Select.Option>
                        <Select.Option value="OR">OR</Select.Option>
                      </Select>
                    </div>
                    <div>
                      <div style={{ marginBottom: 8 }}>硬阻断：</div>
                      <Switch
                        checked={complianceCheck.hardBlock?.enabled || false}
                        onChange={checked => {
                          setComplianceCheck({
                            ...complianceCheck,
                            hardBlock: checked
                              ? {
                                  enabled: true,
                                  conditions: [{ questionId: '', optionIds: [] }],
                                  promptMessage: complianceCheck.hardBlock?.promptMessage || '',
                                }
                              : {
                                  enabled: false,
                                  conditions: [],
                                  promptMessage: '',
                                },
                          })
                        }}
                      />
                      {complianceCheck.hardBlock?.enabled && (
                        <div style={{ marginTop: 12, marginLeft: 24 }}>
                          <Space direction="vertical" style={{ width: '100%' }} size="middle">
                            <div>
                              <div style={{ marginBottom: 8 }}>条件配置：</div>
                              {(complianceCheck.hardBlock.conditions || []).map(
                                (condition, conditionIndex) => (
                                  <div
                                    key={conditionIndex}
                                    style={{
                                      marginBottom: 8,
                                      padding: 8,
                                      background: '#f5f5f5',
                                      borderRadius: 4,
                                    }}
                                  >
                                    <Space direction="vertical" style={{ width: '100%' }} size="small">
                                      <Space>
                                        <span>题目：</span>
                                        <Select
                                          value={condition.questionId}
                                          onChange={value => {
                                            const newConditions = [
                                              ...(complianceCheck.hardBlock?.conditions || []),
                                            ]
                                            newConditions[conditionIndex].questionId = value
                                            newConditions[conditionIndex].optionIds = []
                                            setComplianceCheck({
                                              ...complianceCheck,
                                              hardBlock: {
                                                ...complianceCheck.hardBlock!,
                                                conditions: newConditions,
                                              },
                                            })
                                          }}
                                          style={{ width: 200 }}
                                          placeholder="请选择题目"
                                        >
                                          {allQuestions.map(q => (
                                            <Select.Option key={q.questionId} value={q.questionId}>
                                              {q.questionText.substring(0, 30)}
                                              {q.questionText.length > 30 ? '...' : ''}
                                            </Select.Option>
                                          ))}
                                        </Select>
                                        <Button
                                          type="link"
                                          danger
                                          icon={<DeleteOutlined />}
                                          onClick={() => {
                                            const newConditions = (
                                              complianceCheck.hardBlock?.conditions || []
                                            ).filter((_, i) => i !== conditionIndex)
                                            setComplianceCheck({
                                              ...complianceCheck,
                                              hardBlock: {
                                                ...complianceCheck.hardBlock!,
                                                conditions: newConditions,
                                              },
                                            })
                                          }}
                                        />
                                      </Space>
                                      {condition.questionId &&
                                        allQuestions.find(q => q.questionId === condition.questionId)
                                          ?.options && (
                                          <div style={{ marginLeft: 24 }}>
                                            <span>选项：</span>
                                            <Select
                                              mode="multiple"
                                              value={condition.optionIds || []}
                                              onChange={value => {
                                                const newConditions = [
                                                  ...(complianceCheck.hardBlock?.conditions || []),
                                                ]
                                                newConditions[conditionIndex].optionIds = value
                                                setComplianceCheck({
                                                  ...complianceCheck,
                                                  hardBlock: {
                                                    ...complianceCheck.hardBlock!,
                                                    conditions: newConditions,
                                                  },
                                                })
                                              }}
                                              style={{ width: 300 }}
                                              placeholder="请选择选项"
                                            >
                                              {allQuestions
                                                .find(q => q.questionId === condition.questionId)
                                                ?.options?.map(opt => (
                                                  <Select.Option
                                                    key={opt.optionId}
                                                    value={opt.optionId}
                                                  >
                                                    {opt.optionText}
                                                  </Select.Option>
                                                ))}
                                            </Select>
                                          </div>
                                        )}
                                    </Space>
                                  </div>
                                )
                              )}
                              <Button
                                type="dashed"
                                icon={<PlusOutlined />}
                                onClick={() => {
                                  const newConditions = [
                                    ...(complianceCheck.hardBlock?.conditions || []),
                                    { questionId: '', optionIds: [] },
                                  ]
                                  setComplianceCheck({
                                    ...complianceCheck,
                                    hardBlock: {
                                      ...complianceCheck.hardBlock!,
                                      conditions: newConditions,
                                    },
                                  })
                                }}
                                style={{ marginTop: 8 }}
                              >
                                添加条件
                              </Button>
                            </div>
                            <div>
                              <div style={{ marginBottom: 8 }}>阻断提示语：</div>
                              <TextArea
                                value={complianceCheck.hardBlock.promptMessage}
                                onChange={e => {
                                  setComplianceCheck({
                                    ...complianceCheck,
                                    hardBlock: {
                                      ...complianceCheck.hardBlock!,
                                      promptMessage: e.target.value,
                                    },
                                  })
                                }}
                                placeholder="请输入阻断提示语"
                                rows={3}
                              />
                            </div>
                          </Space>
                        </div>
                      )}
                    </div>
                    <div>
                      <div style={{ marginBottom: 8 }}>软提示：</div>
                      <Switch
                        checked={complianceCheck.softPrompt?.enabled || false}
                        onChange={checked => {
                          setComplianceCheck({
                            ...complianceCheck,
                            softPrompt: checked
                              ? {
                                  enabled: true,
                                  conditions: [{ questionId: '', optionIds: [] }],
                                  exceedCount: complianceCheck.softPrompt?.exceedCount || 3,
                                  blockAfterExceed:
                                    complianceCheck.softPrompt?.blockAfterExceed || false,
                                  softPromptText: complianceCheck.softPrompt?.softPromptText || '',
                                  blockPromptText: complianceCheck.softPrompt?.blockPromptText || '',
                                }
                              : {
                                  enabled: false,
                                  conditions: [],
                                  exceedCount: 3,
                                  blockAfterExceed: false,
                                  softPromptText: '',
                                  blockPromptText: '',
                                },
                          })
                        }}
                      />
                      {complianceCheck.softPrompt?.enabled && (
                        <div style={{ marginTop: 12, marginLeft: 24 }}>
                          <Space direction="vertical" style={{ width: '100%' }} size="middle">
                            <div>
                              <div style={{ marginBottom: 8 }}>条件配置：</div>
                              {(complianceCheck.softPrompt.conditions || []).map(
                                (condition, conditionIndex) => (
                                  <div
                                    key={conditionIndex}
                                    style={{
                                      marginBottom: 8,
                                      padding: 8,
                                      background: '#f5f5f5',
                                      borderRadius: 4,
                                    }}
                                  >
                                    <Space direction="vertical" style={{ width: '100%' }} size="small">
                                      <Space>
                                        <span>题目：</span>
                                        <Select
                                          value={condition.questionId}
                                          onChange={value => {
                                            const newConditions = [
                                              ...(complianceCheck.softPrompt?.conditions || []),
                                            ]
                                            newConditions[conditionIndex].questionId = value
                                            newConditions[conditionIndex].optionIds = []
                                            setComplianceCheck({
                                              ...complianceCheck,
                                              softPrompt: {
                                                ...complianceCheck.softPrompt!,
                                                conditions: newConditions,
                                              },
                                            })
                                          }}
                                          style={{ width: 200 }}
                                          placeholder="请选择题目"
                                        >
                                          {allQuestions.map(q => (
                                            <Select.Option key={q.questionId} value={q.questionId}>
                                              {q.questionText.substring(0, 30)}
                                              {q.questionText.length > 30 ? '...' : ''}
                                            </Select.Option>
                                          ))}
                                        </Select>
                                        <Button
                                          type="link"
                                          danger
                                          icon={<DeleteOutlined />}
                                          onClick={() => {
                                            const newConditions = (
                                              complianceCheck.softPrompt?.conditions || []
                                            ).filter((_, i) => i !== conditionIndex)
                                            setComplianceCheck({
                                              ...complianceCheck,
                                              softPrompt: {
                                                ...complianceCheck.softPrompt!,
                                                conditions: newConditions,
                                              },
                                            })
                                          }}
                                        />
                                      </Space>
                                      {condition.questionId &&
                                        allQuestions.find(q => q.questionId === condition.questionId)
                                          ?.options && (
                                          <div style={{ marginLeft: 24 }}>
                                            <span>选项：</span>
                                            <Select
                                              mode="multiple"
                                              value={condition.optionIds || []}
                                              onChange={value => {
                                                const newConditions = [
                                                  ...(complianceCheck.softPrompt?.conditions || []),
                                                ]
                                                newConditions[conditionIndex].optionIds = value
                                                setComplianceCheck({
                                                  ...complianceCheck,
                                                  softPrompt: {
                                                    ...complianceCheck.softPrompt!,
                                                    conditions: newConditions,
                                                  },
                                                })
                                              }}
                                              style={{ width: 300 }}
                                              placeholder="请选择选项"
                                            >
                                              {allQuestions
                                                .find(q => q.questionId === condition.questionId)
                                                ?.options?.map(opt => (
                                                  <Select.Option
                                                    key={opt.optionId}
                                                    value={opt.optionId}
                                                  >
                                                    {opt.optionText}
                                                  </Select.Option>
                                                ))}
                                            </Select>
                                          </div>
                                        )}
                                    </Space>
                                  </div>
                                )
                              )}
                              <Button
                                type="dashed"
                                icon={<PlusOutlined />}
                                onClick={() => {
                                  const newConditions = [
                                    ...(complianceCheck.softPrompt?.conditions || []),
                                    { questionId: '', optionIds: [] },
                                  ]
                                  setComplianceCheck({
                                    ...complianceCheck,
                                    softPrompt: {
                                      ...complianceCheck.softPrompt!,
                                      conditions: newConditions,
                                    },
                                  })
                                }}
                                style={{ marginTop: 8 }}
                              >
                                添加条件
                              </Button>
                            </div>
                            <div>
                              <Space>
                                <span>超过</span>
                                <InputNumber
                                  min={1}
                                  value={complianceCheck.softPrompt.exceedCount}
                                  onChange={value => {
                                    setComplianceCheck({
                                      ...complianceCheck,
                                      softPrompt: {
                                        ...complianceCheck.softPrompt!,
                                        exceedCount: value || 3,
                                      },
                                    })
                                  }}
                                  style={{ width: 80 }}
                                />
                                <span>次软提示</span>
                              </Space>
                            </div>
                            <div>
                              <Switch
                                checked={complianceCheck.softPrompt.blockAfterExceed}
                                onChange={checked => {
                                  setComplianceCheck({
                                    ...complianceCheck,
                                    softPrompt: {
                                      ...complianceCheck.softPrompt!,
                                      blockAfterExceed: checked,
                                    },
                                  })
                                }}
                              />
                              <span style={{ marginLeft: 8 }}>超过次数直接阻断</span>
                            </div>
                            <div>
                              <div style={{ marginBottom: 8 }}>软提示文案：</div>
                              <TextArea
                                value={complianceCheck.softPrompt.softPromptText}
                                onChange={e => {
                                  setComplianceCheck({
                                    ...complianceCheck,
                                    softPrompt: {
                                      ...complianceCheck.softPrompt!,
                                      softPromptText: e.target.value,
                                    },
                                  })
                                }}
                                placeholder="请输入软提示文案"
                                rows={3}
                              />
                            </div>
                            {complianceCheck.softPrompt.blockAfterExceed && (
                              <div>
                                <div style={{ marginBottom: 8 }}>阻断提示文案：</div>
                                <TextArea
                                  value={complianceCheck.softPrompt.blockPromptText}
                                  onChange={e => {
                                    setComplianceCheck({
                                      ...complianceCheck,
                                      softPrompt: {
                                        ...complianceCheck.softPrompt!,
                                        blockPromptText: e.target.value,
                                      },
                                    })
                                  }}
                                  placeholder="请输入阻断提示文案"
                                  rows={3}
                                />
                              </div>
                            )}
                          </Space>
                        </div>
                      )}
                    </div>
                  </Space>
                </div>
              )}
            </div>
          </Space>
        </Card>
        <div style={{ marginTop: 16, textAlign: 'right' }}>
          <Space>
            {onCancel && <Button onClick={onCancel}>取消</Button>}
            <Button type="primary" onClick={handleSave}>
              保存
            </Button>
          </Space>
        </div>
      </Form>
    </div>
  )
}

export default QuestionEditor

