import { useState, useEffect } from 'react'
import { Modal } from 'antd'
import type {
  PassRule,
  RetryRule,
  UserConfirmation,
  ModuleComplianceCheck,
  Question,
} from '../types/questionnaire'
import QuestionModuleRuleConfig from './QuestionModuleRuleConfig'

interface ModuleRuleModalProps {
  visible: boolean
  moduleIndex: number
  passRule?: PassRule
  retryRule?: RetryRule
  userConfirmation?: UserConfirmation
  complianceCheck?: ModuleComplianceCheck
  questions?: Question[]
  onOk?: (value: {
    passRule: PassRule
    retryRule: RetryRule
    userConfirmation: UserConfirmation
    complianceCheck?: ModuleComplianceCheck
  }) => void
  onCancel?: () => void
}

function ModuleRuleModal({
  visible,
  moduleIndex,
  passRule = { type: 'unlimited' },
  retryRule = { type: 'unlimited' },
  userConfirmation = { enabled: false },
  complianceCheck = {},
  questions = [],
  onOk,
  onCancel,
}: ModuleRuleModalProps) {
  const [currentPassRule, setCurrentPassRule] = useState<PassRule>(passRule)
  const [currentRetryRule, setCurrentRetryRule] = useState<RetryRule>(retryRule)
  const [currentUserConfirmation, setCurrentUserConfirmation] = useState<UserConfirmation>(userConfirmation)
  const [currentComplianceCheck, setCurrentComplianceCheck] = useState<ModuleComplianceCheck>(complianceCheck)

  useEffect(() => {
    if (visible) {
      setCurrentPassRule(passRule)
      setCurrentRetryRule(retryRule)
      setCurrentUserConfirmation(userConfirmation)
      setCurrentComplianceCheck(complianceCheck)
    }
  }, [visible, passRule, retryRule, userConfirmation, complianceCheck])

  const handleOk = () => {
    onOk?.({
      passRule: currentPassRule,
      retryRule: currentRetryRule,
      userConfirmation: currentUserConfirmation,
      complianceCheck: currentComplianceCheck,
    })
  }

  return (
    <Modal
      title={`模块 ${moduleIndex + 1} 规则配置`}
      open={visible}
      onOk={handleOk}
      onCancel={onCancel}
      okText="确定"
      cancelText="取消"
      width={800}
    >
      <QuestionModuleRuleConfig
        value={{
          passRule: currentPassRule,
          retryRule: currentRetryRule,
          userConfirmation: currentUserConfirmation,
          complianceCheck: currentComplianceCheck,
        }}
        onChange={value => {
          setCurrentPassRule(value.passRule)
          setCurrentRetryRule(value.retryRule)
          setCurrentUserConfirmation(value.userConfirmation)
          setCurrentComplianceCheck(value.complianceCheck || {})
        }}
        questions={questions}
      />
    </Modal>
  )
}

export default ModuleRuleModal

