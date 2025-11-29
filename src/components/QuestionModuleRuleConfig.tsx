import { useState } from 'react'
import { Radio, InputNumber, Switch, Input, Space, Button, Select } from 'antd'
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons'
import type { PassRule, RetryRule, UserConfirmation, ModuleComplianceCheck, Question, ComplianceRule } from '../types/questionnaire'
import './QuestionModuleRuleConfig.css'

const { TextArea } = Input

interface QuestionModuleRuleConfigProps {
  value?: {
    passRule?: PassRule
    retryRule?: RetryRule
    userConfirmation?: UserConfirmation
    complianceCheck?: ModuleComplianceCheck
  }
  onChange?: (value: {
    passRule: PassRule
    retryRule: RetryRule
    userConfirmation: UserConfirmation
    complianceCheck?: ModuleComplianceCheck
  }) => void
  questions?: Question[]
}

function QuestionModuleRuleConfig({ value, onChange, questions = [] }: QuestionModuleRuleConfigProps) {
  const [passRule, setPassRule] = useState<PassRule>(
    value?.passRule || { type: 'unlimited' }
  )
  const [retryRule, setRetryRule] = useState<RetryRule>(
    value?.retryRule || { type: 'unlimited' }
  )
  const [userConfirmation, setUserConfirmation] = useState<UserConfirmation>(
    value?.userConfirmation || { enabled: false }
  )
  const [complianceCheck, setComplianceCheck] = useState<ModuleComplianceCheck>(
    value?.complianceCheck || {}
  )

  const handlePassRuleChange = (newPassRule: PassRule) => {
    setPassRule(newPassRule)
    onChange?.({
      passRule: newPassRule,
      retryRule,
      userConfirmation,
      complianceCheck,
    })
  }

  const handleRetryRuleChange = (newRetryRule: RetryRule) => {
    setRetryRule(newRetryRule)
    onChange?.({
      passRule,
      retryRule: newRetryRule,
      userConfirmation,
      complianceCheck,
    })
  }

  const handleUserConfirmationChange = (newUserConfirmation: UserConfirmation) => {
    setUserConfirmation(newUserConfirmation)
    onChange?.({
      passRule,
      retryRule,
      userConfirmation: newUserConfirmation,
      complianceCheck,
    })
  }

  const handleComplianceCheckChange = (newComplianceCheck: ModuleComplianceCheck) => {
    setComplianceCheck(newComplianceCheck)
    onChange?.({
      passRule,
      retryRule,
      userConfirmation,
      complianceCheck: newComplianceCheck,
    })
  }

  const handleAddCoolingRule = () => {
    const newCoolingRules = [
      ...(retryRule.coolingRules || []),
      { attemptNumber: (retryRule.coolingRules?.length || 0) + 1, waitDays: 1 },
    ]
    const newRetryRule = {
      ...retryRule,
      coolingRules: newCoolingRules,
    }
    handleRetryRuleChange(newRetryRule)
  }

  const handleRemoveCoolingRule = (index: number) => {
    const newCoolingRules = retryRule.coolingRules?.filter((_, i) => i !== index) || []
    const newRetryRule = {
      ...retryRule,
      coolingRules: newCoolingRules,
    }
    handleRetryRuleChange(newRetryRule)
  }

  const handleAddHardBlockRule = () => {
    const newRule: ComplianceRule = {
      ruleId: `rule-${Date.now()}`,
      conditionLogicOperator: 'AND',
      conditions: [{ questionId: '', optionIds: [] }],
    }
    const newRules = [...(complianceCheck.hardBlock?.rules || []), newRule]
    handleComplianceCheckChange({
      ...complianceCheck,
      hardBlock: {
        ...complianceCheck.hardBlock!,
        rules: newRules,
      },
    })
  }

  const handleRemoveHardBlockRule = (ruleId: string) => {
    const newRules = complianceCheck.hardBlock?.rules?.filter(r => r.ruleId !== ruleId) || []
    handleComplianceCheckChange({
      ...complianceCheck,
      hardBlock: {
        ...complianceCheck.hardBlock!,
        rules: newRules,
      },
    })
  }

  const handleAddHardBlockCondition = (ruleId: string) => {
    const newRules = complianceCheck.hardBlock?.rules?.map(rule => {
      if (rule.ruleId === ruleId) {
        return {
          ...rule,
          conditions: [...rule.conditions, { questionId: '', optionIds: [] }],
        }
      }
      return rule
    }) || []
    handleComplianceCheckChange({
      ...complianceCheck,
      hardBlock: {
        ...complianceCheck.hardBlock!,
        rules: newRules,
      },
    })
  }

  const handleRemoveHardBlockCondition = (ruleId: string, conditionIndex: number) => {
    const newRules = complianceCheck.hardBlock?.rules?.map(rule => {
      if (rule.ruleId === ruleId) {
        return {
          ...rule,
          conditions: rule.conditions.filter((_, i) => i !== conditionIndex),
        }
      }
      return rule
    }) || []
    handleComplianceCheckChange({
      ...complianceCheck,
      hardBlock: {
        ...complianceCheck.hardBlock!,
        rules: newRules,
      },
    })
  }

  const handleAddSoftBlockRule = () => {
    const newRule: ComplianceRule = {
      ruleId: `rule-${Date.now()}`,
      conditionLogicOperator: 'AND',
      conditions: [{ questionId: '', optionIds: [] }],
    }
    const newRules = [...(complianceCheck.softBlock?.rules || []), newRule]
    handleComplianceCheckChange({
      ...complianceCheck,
      softBlock: {
        ...complianceCheck.softBlock!,
        rules: newRules,
      },
    })
  }

  const handleRemoveSoftBlockRule = (ruleId: string) => {
    const newRules = complianceCheck.softBlock?.rules?.filter(r => r.ruleId !== ruleId) || []
    handleComplianceCheckChange({
      ...complianceCheck,
      softBlock: {
        ...complianceCheck.softBlock!,
        rules: newRules,
      },
    })
  }

  const handleAddSoftBlockCondition = (ruleId: string) => {
    const newRules = complianceCheck.softBlock?.rules?.map(rule => {
      if (rule.ruleId === ruleId) {
        return {
          ...rule,
          conditions: [...rule.conditions, { questionId: '', optionIds: [] }],
        }
      }
      return rule
    }) || []
    handleComplianceCheckChange({
      ...complianceCheck,
      softBlock: {
        ...complianceCheck.softBlock!,
        rules: newRules,
      },
    })
  }

  const handleRemoveSoftBlockCondition = (ruleId: string, conditionIndex: number) => {
    const newRules = complianceCheck.softBlock?.rules?.map(rule => {
      if (rule.ruleId === ruleId) {
        return {
          ...rule,
          conditions: rule.conditions.filter((_, i) => i !== conditionIndex),
        }
      }
      return rule
    }) || []
    handleComplianceCheckChange({
      ...complianceCheck,
      softBlock: {
        ...complianceCheck.softBlock!,
        rules: newRules,
      },
    })
  }

  return (
    <div className="question-module-rule-config">
      {/* 通过规则配置 */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 8, fontWeight: 500 }}>通过规则：</div>
        <Radio.Group
          value={passRule.type}
          onChange={e => {
            const type = e.target.value
            const newPassRule: PassRule = {
              type,
              ...(type === 'minCorrect' ? { minCorrectCount: 1 } : {}),
              ...(type === 'minScore' ? { minScore: 60 } : {}),
            }
            handlePassRuleChange(newPassRule)
          }}
        >
          <Space direction="vertical">
            <Radio value="unlimited">无限制</Radio>
            <Radio value="minCorrect">
              最少答对
              {passRule.type === 'minCorrect' && (
                <InputNumber
                  min={1}
                  value={passRule.minCorrectCount}
                  onChange={value => {
                    handlePassRuleChange({
                      ...passRule,
                      minCorrectCount: value || 1,
                    })
                  }}
                  style={{ width: 100, marginLeft: 8 }}
                />
              )}
              题
            </Radio>
            <Radio value="minScore">
              最低及格分数
              {passRule.type === 'minScore' && (
                <InputNumber
                  min={0}
                  max={100}
                  value={passRule.minScore}
                  onChange={value => {
                    handlePassRuleChange({
                      ...passRule,
                      minScore: value || 60,
                    })
                  }}
                  style={{ width: 100, marginLeft: 8 }}
                />
              )}
            </Radio>
          </Space>
        </Radio.Group>
      </div>

      {/* 重试规则配置 */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 8, fontWeight: 500 }}>重试规则：</div>
        <Radio.Group
          value={retryRule.type}
          onChange={e => {
            const type = e.target.value
            const newRetryRule: RetryRule = {
              type,
              ...(type === 'maxAttempts'
                ? {
                    maxAttempts: 3,
                    enableCustomerService: false,
                    enableCoolingRule: false,
                    coolingRules: [],
                  }
                : {}),
            }
            handleRetryRuleChange(newRetryRule)
          }}
        >
          <Space direction="vertical" style={{ width: '100%' }}>
            <Radio value="unlimited">无限制</Radio>
            <Radio value="maxAttempts">
              最大尝试次数
              {retryRule.type === 'maxAttempts' && (
                <div style={{ marginLeft: 24, marginTop: 8 }}>
                  <InputNumber
                    min={1}
                    value={retryRule.maxAttempts}
                    onChange={value => {
                      handleRetryRuleChange({
                        ...retryRule,
                        maxAttempts: value || 3,
                      })
                    }}
                    style={{ width: 100 }}
                  />
                  <div style={{ marginTop: 12 }}>
                    <Space direction="vertical" style={{ width: '100%' }} size="middle">
                      <div>
                        <Switch
                          checked={retryRule.enableCustomerService || false}
                          onChange={checked => {
                            handleRetryRuleChange({
                              ...retryRule,
                              enableCustomerService: checked,
                            })
                          }}
                        />
                        <span style={{ marginLeft: 8 }}>最大尝试次数失败后联系客服解锁</span>
                      </div>
                      <div>
                        <Switch
                          checked={retryRule.enableCoolingRule || false}
                          onChange={checked => {
                            handleRetryRuleChange({
                              ...retryRule,
                              enableCoolingRule: checked,
                              coolingRules: checked ? retryRule.coolingRules || [] : [],
                            })
                          }}
                        />
                        <span style={{ marginLeft: 8 }}>冷却规则</span>
                        {retryRule.enableCoolingRule && (
                          <div style={{ marginTop: 8, marginLeft: 24 }}>
                            {(retryRule.coolingRules || []).map((rule, index) => (
                              <div key={index} style={{ marginBottom: 8 }}>
                                <Space>
                                  <span>第</span>
                                  <InputNumber
                                    min={1}
                                    value={rule.attemptNumber}
                                    onChange={value => {
                                      const newCoolingRules = [...(retryRule.coolingRules || [])]
                                      newCoolingRules[index].attemptNumber = value || 1
                                      handleRetryRuleChange({
                                        ...retryRule,
                                        coolingRules: newCoolingRules,
                                      })
                                    }}
                                    style={{ width: 80 }}
                                  />
                                  <span>次尝试后，等待</span>
                                  <InputNumber
                                    min={0}
                                    value={rule.waitDays}
                                    onChange={value => {
                                      const newCoolingRules = [...(retryRule.coolingRules || [])]
                                      newCoolingRules[index].waitDays = value || 1
                                      handleRetryRuleChange({
                                        ...retryRule,
                                        coolingRules: newCoolingRules,
                                      })
                                    }}
                                    style={{ width: 80 }}
                                  />
                                  <span>天</span>
                                  <Button
                                    type="link"
                                    danger
                                    icon={<DeleteOutlined />}
                                    onClick={() => handleRemoveCoolingRule(index)}
                                  />
                                </Space>
                              </div>
                            ))}
                            <Button
                              type="dashed"
                              icon={<PlusOutlined />}
                              onClick={handleAddCoolingRule}
                              style={{ marginTop: 8 }}
                            >
                              添加冷却规则
                            </Button>
                          </div>
                        )}
                      </div>
                    </Space>
                  </div>
                </div>
              )}
            </Radio>
          </Space>
        </Radio.Group>
      </div>

      {/* 用户确认告知配置 */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 8, fontWeight: 500 }}>用户确认告知：</div>
        <Switch
          checked={userConfirmation.enabled}
          onChange={checked => {
            handleUserConfirmationChange({
              enabled: checked,
            })
          }}
        />
        <span style={{ marginLeft: 8 }}>开启用户确认告知</span>
      </div>

      {/* 合规校验配置 */}
      <div>
        <div style={{ marginBottom: 8, fontWeight: 500 }}>合规校验：</div>
        <Space direction="vertical" style={{ width: '100%' }} size="large">
          {/* 硬阻断 */}
          <div>
            <Switch
              checked={complianceCheck.hardBlock?.enabled || false}
              onChange={checked => {
                handleComplianceCheckChange({
                  ...complianceCheck,
                  hardBlock: checked
                    ? {
                        enabled: true,
                        ruleLogicOperator: 'AND',
                        rules: [{
                          ruleId: `rule-${Date.now()}`,
                          conditionLogicOperator: 'AND',
                          conditions: [{ questionId: '', optionIds: [] }],
                        }],
                        promptMessage: '',
                      }
                    : undefined,
                })
              }}
            />
            <span style={{ marginLeft: 8 }}>硬阻断</span>
            {complianceCheck.hardBlock?.enabled && (
              <div style={{ marginTop: 12, marginLeft: 24 }}>
                <Space direction="vertical" style={{ width: '100%' }} size="middle">
                  <div>
                    <span style={{ marginRight: 8 }}>规则逻辑运算符：</span>
                    <Select
                      value={complianceCheck.hardBlock.ruleLogicOperator}
                      onChange={value => {
                        handleComplianceCheckChange({
                          ...complianceCheck,
                          hardBlock: {
                            ...complianceCheck.hardBlock!,
                            ruleLogicOperator: value,
                          },
                        })
                      }}
                      style={{ width: 150 }}
                    >
                      <Select.Option value="AND">AND（规则之间）</Select.Option>
                      <Select.Option value="OR">OR（规则之间）</Select.Option>
                    </Select>
                  </div>
                  <div>
                    <div style={{ marginBottom: 8 }}>规则配置：</div>
                    {(complianceCheck.hardBlock.rules || []).map((rule, ruleIndex) => (
                      <div key={rule.ruleId} style={{ marginBottom: 16, padding: 12, border: '1px solid #d9d9d9', borderRadius: 4 }}>
                        <Space direction="vertical" style={{ width: '100%' }} size="middle">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontWeight: 500 }}>规则 {ruleIndex + 1}</span>
                            <Button
                              type="link"
                              danger
                              icon={<DeleteOutlined />}
                              onClick={() => handleRemoveHardBlockRule(rule.ruleId)}
                            >
                              删除规则
                            </Button>
                          </div>
                          <div>
                            <span style={{ marginRight: 8 }}>条件逻辑运算符：</span>
                            <Select
                              value={rule.conditionLogicOperator}
                              onChange={value => {
                                const newRules = complianceCheck.hardBlock?.rules?.map(r =>
                                  r.ruleId === rule.ruleId ? { ...r, conditionLogicOperator: value } : r
                                ) || []
                                handleComplianceCheckChange({
                                  ...complianceCheck,
                                  hardBlock: {
                                    ...complianceCheck.hardBlock!,
                                    rules: newRules,
                                  },
                                })
                              }}
                              style={{ width: 150 }}
                            >
                              <Select.Option value="AND">AND（条件之间）</Select.Option>
                              <Select.Option value="OR">OR（条件之间）</Select.Option>
                            </Select>
                          </div>
                          <div>
                            <div style={{ marginBottom: 8 }}>条件列表：</div>
                            {rule.conditions.map((condition, conditionIndex) => (
                              <div key={conditionIndex} style={{ marginBottom: 8, padding: 8, background: '#f5f5f5', borderRadius: 4 }}>
                                <Space direction="vertical" style={{ width: '100%' }} size="small">
                                  <Space>
                                    <span>题目：</span>
                                    <Select
                                      value={condition.questionId}
                                      onChange={value => {
                                        const newRules = complianceCheck.hardBlock?.rules?.map(r => {
                                          if (r.ruleId === rule.ruleId) {
                                            const newConditions = [...r.conditions]
                                            newConditions[conditionIndex].questionId = value
                                            return { ...r, conditions: newConditions }
                                          }
                                          return r
                                        }) || []
                                        handleComplianceCheckChange({
                                          ...complianceCheck,
                                          hardBlock: {
                                            ...complianceCheck.hardBlock!,
                                            rules: newRules,
                                          },
                                        })
                                      }}
                                      style={{ width: 200 }}
                                      placeholder="请选择题目"
                                    >
                                      {questions.map(q => (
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
                                      onClick={() => handleRemoveHardBlockCondition(rule.ruleId, conditionIndex)}
                                    />
                                  </Space>
                                  {condition.questionId && questions.find(q => q.questionId === condition.questionId)?.options && (
                                    <div style={{ marginLeft: 24 }}>
                                      <span>选项：</span>
                                      <Select
                                        mode="multiple"
                                        value={condition.optionIds || []}
                                        onChange={value => {
                                          const newRules = complianceCheck.hardBlock?.rules?.map(r => {
                                            if (r.ruleId === rule.ruleId) {
                                              const newConditions = [...r.conditions]
                                              newConditions[conditionIndex].optionIds = value
                                              return { ...r, conditions: newConditions }
                                            }
                                            return r
                                          }) || []
                                          handleComplianceCheckChange({
                                            ...complianceCheck,
                                            hardBlock: {
                                              ...complianceCheck.hardBlock!,
                                              rules: newRules,
                                            },
                                          })
                                        }}
                                        style={{ width: 300 }}
                                        placeholder="请选择选项"
                                      >
                                        {questions
                                          .find(q => q.questionId === condition.questionId)
                                          ?.options?.map(opt => (
                                            <Select.Option key={opt.optionId} value={opt.optionId}>
                                              {opt.optionText}
                                            </Select.Option>
                                          ))}
                                      </Select>
                                    </div>
                                  )}
                                </Space>
                              </div>
                            ))}
                            <Button
                              type="dashed"
                              icon={<PlusOutlined />}
                              onClick={() => handleAddHardBlockCondition(rule.ruleId)}
                              style={{ marginTop: 8 }}
                            >
                              添加条件
                            </Button>
                          </div>
                        </Space>
                      </div>
                    ))}
                    <Button
                      type="dashed"
                      icon={<PlusOutlined />}
                      onClick={handleAddHardBlockRule}
                      style={{ marginTop: 8 }}
                    >
                      添加规则
                    </Button>
                  </div>
                  <div>
                    <div style={{ marginBottom: 8 }}>失败提示词：</div>
                    <TextArea
                      value={complianceCheck.hardBlock.promptMessage}
                      onChange={e => {
                        handleComplianceCheckChange({
                          ...complianceCheck,
                          hardBlock: {
                            ...complianceCheck.hardBlock!,
                            promptMessage: e.target.value,
                          },
                        })
                      }}
                      placeholder="请输入失败提示词"
                      rows={3}
                    />
                  </div>
                </Space>
              </div>
            )}
          </div>

          {/* 软阻断 */}
          <div>
            <Switch
              checked={complianceCheck.softBlock?.enabled || false}
              onChange={checked => {
                handleComplianceCheckChange({
                  ...complianceCheck,
                  softBlock: checked
                    ? {
                        enabled: true,
                        ruleLogicOperator: 'AND',
                        rules: [{
                          ruleId: `rule-${Date.now()}`,
                          conditionLogicOperator: 'AND',
                          conditions: [{ questionId: '', optionIds: [] }],
                        }],
                        softPromptText: '',
                        exceedCount: 3,
                        enableHardBlock: false,
                        hardBlockPromptText: '',
                      }
                    : undefined,
                })
              }}
            />
            <span style={{ marginLeft: 8 }}>软阻断</span>
            {complianceCheck.softBlock?.enabled && (
              <div style={{ marginTop: 12, marginLeft: 24 }}>
                <Space direction="vertical" style={{ width: '100%' }} size="middle">
                  <div>
                    <span style={{ marginRight: 8 }}>规则逻辑运算符：</span>
                    <Select
                      value={complianceCheck.softBlock.ruleLogicOperator}
                      onChange={value => {
                        handleComplianceCheckChange({
                          ...complianceCheck,
                          softBlock: {
                            ...complianceCheck.softBlock!,
                            ruleLogicOperator: value,
                          },
                        })
                      }}
                      style={{ width: 150 }}
                    >
                      <Select.Option value="AND">AND（规则之间）</Select.Option>
                      <Select.Option value="OR">OR（规则之间）</Select.Option>
                    </Select>
                  </div>
                  <div>
                    <div style={{ marginBottom: 8 }}>规则配置：</div>
                    {(complianceCheck.softBlock.rules || []).map((rule, ruleIndex) => (
                      <div key={rule.ruleId} style={{ marginBottom: 16, padding: 12, border: '1px solid #d9d9d9', borderRadius: 4 }}>
                        <Space direction="vertical" style={{ width: '100%' }} size="middle">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontWeight: 500 }}>规则 {ruleIndex + 1}</span>
                            <Button
                              type="link"
                              danger
                              icon={<DeleteOutlined />}
                              onClick={() => handleRemoveSoftBlockRule(rule.ruleId)}
                            >
                              删除规则
                            </Button>
                          </div>
                          <div>
                            <span style={{ marginRight: 8 }}>条件逻辑运算符：</span>
                            <Select
                              value={rule.conditionLogicOperator}
                              onChange={value => {
                                const newRules = complianceCheck.softBlock?.rules?.map(r =>
                                  r.ruleId === rule.ruleId ? { ...r, conditionLogicOperator: value } : r
                                ) || []
                                handleComplianceCheckChange({
                                  ...complianceCheck,
                                  softBlock: {
                                    ...complianceCheck.softBlock!,
                                    rules: newRules,
                                  },
                                })
                              }}
                              style={{ width: 150 }}
                            >
                              <Select.Option value="AND">AND（条件之间）</Select.Option>
                              <Select.Option value="OR">OR（条件之间）</Select.Option>
                            </Select>
                          </div>
                          <div>
                            <div style={{ marginBottom: 8 }}>条件列表：</div>
                            {rule.conditions.map((condition, conditionIndex) => (
                              <div key={conditionIndex} style={{ marginBottom: 8, padding: 8, background: '#f5f5f5', borderRadius: 4 }}>
                                <Space direction="vertical" style={{ width: '100%' }} size="small">
                                  <Space>
                                    <span>题目：</span>
                                    <Select
                                      value={condition.questionId}
                                      onChange={value => {
                                        const newRules = complianceCheck.softBlock?.rules?.map(r => {
                                          if (r.ruleId === rule.ruleId) {
                                            const newConditions = [...r.conditions]
                                            newConditions[conditionIndex].questionId = value
                                            return { ...r, conditions: newConditions }
                                          }
                                          return r
                                        }) || []
                                        handleComplianceCheckChange({
                                          ...complianceCheck,
                                          softBlock: {
                                            ...complianceCheck.softBlock!,
                                            rules: newRules,
                                          },
                                        })
                                      }}
                                      style={{ width: 200 }}
                                      placeholder="请选择题目"
                                    >
                                      {questions.map(q => (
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
                                      onClick={() => handleRemoveSoftBlockCondition(rule.ruleId, conditionIndex)}
                                    />
                                  </Space>
                                  {condition.questionId && questions.find(q => q.questionId === condition.questionId)?.options && (
                                    <div style={{ marginLeft: 24 }}>
                                      <span>选项：</span>
                                      <Select
                                        mode="multiple"
                                        value={condition.optionIds || []}
                                        onChange={value => {
                                          const newRules = complianceCheck.softBlock?.rules?.map(r => {
                                            if (r.ruleId === rule.ruleId) {
                                              const newConditions = [...r.conditions]
                                              newConditions[conditionIndex].optionIds = value
                                              return { ...r, conditions: newConditions }
                                            }
                                            return r
                                          }) || []
                                          handleComplianceCheckChange({
                                            ...complianceCheck,
                                            softBlock: {
                                              ...complianceCheck.softBlock!,
                                              rules: newRules,
                                            },
                                          })
                                        }}
                                        style={{ width: 300 }}
                                        placeholder="请选择选项"
                                      >
                                        {questions
                                          .find(q => q.questionId === condition.questionId)
                                          ?.options?.map(opt => (
                                            <Select.Option key={opt.optionId} value={opt.optionId}>
                                              {opt.optionText}
                                            </Select.Option>
                                          ))}
                                      </Select>
                                    </div>
                                  )}
                                </Space>
                              </div>
                            ))}
                            <Button
                              type="dashed"
                              icon={<PlusOutlined />}
                              onClick={() => handleAddSoftBlockCondition(rule.ruleId)}
                              style={{ marginTop: 8 }}
                            >
                              添加条件
                            </Button>
                          </div>
                        </Space>
                      </div>
                    ))}
                    <Button
                      type="dashed"
                      icon={<PlusOutlined />}
                      onClick={handleAddSoftBlockRule}
                      style={{ marginTop: 8 }}
                    >
                      添加规则
                    </Button>
                  </div>
                  <div>
                    <div style={{ marginBottom: 8 }}>软阻断提示语：</div>
                    <TextArea
                      value={complianceCheck.softBlock.softPromptText}
                      onChange={e => {
                        handleComplianceCheckChange({
                          ...complianceCheck,
                          softBlock: {
                            ...complianceCheck.softBlock!,
                            softPromptText: e.target.value,
                          },
                        })
                      }}
                      placeholder="请输入软阻断提示语"
                      rows={3}
                    />
                  </div>
                  <div>
                    <Space>
                      <span>超过</span>
                      <InputNumber
                        min={1}
                        value={complianceCheck.softBlock.exceedCount}
                        onChange={value => {
                          handleComplianceCheckChange({
                            ...complianceCheck,
                            softBlock: {
                              ...complianceCheck.softBlock!,
                              exceedCount: value || 3,
                            },
                          })
                        }}
                        style={{ width: 80 }}
                      />
                      <span>次</span>
                    </Space>
                  </div>
                  <div>
                    <Switch
                      checked={complianceCheck.softBlock.enableHardBlock || false}
                      onChange={checked => {
                        handleComplianceCheckChange({
                          ...complianceCheck,
                          softBlock: {
                            ...complianceCheck.softBlock!,
                            enableHardBlock: checked,
                          },
                        })
                      }}
                    />
                    <span style={{ marginLeft: 8 }}>超过次数后直接硬阻断</span>
                  </div>
                  {complianceCheck.softBlock.enableHardBlock && (
                    <div>
                      <div style={{ marginBottom: 8 }}>硬阻断提示语：</div>
                      <TextArea
                        value={complianceCheck.softBlock.hardBlockPromptText}
                        onChange={e => {
                          handleComplianceCheckChange({
                            ...complianceCheck,
                            softBlock: {
                              ...complianceCheck.softBlock!,
                              hardBlockPromptText: e.target.value,
                            },
                          })
                        }}
                        placeholder="请输入硬阻断提示语"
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
    </div>
  )
}

export default QuestionModuleRuleConfig
