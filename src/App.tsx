import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import KYCAudit from './pages/KYCAudit'
import KYCAuditDetail from './pages/KYCAuditDetail'
import AccountOpeningModeSettings from './pages/AccountOpeningModeSettings'
import AccountOpeningDetailSettings from './pages/AccountOpeningDetailSettings'
import QuestionnaireList from './pages/QuestionnaireList'
import QuestionnaireCreate from './pages/QuestionnaireCreate'
import QuestionnaireDetail from './pages/QuestionnaireDetail'
import QuestionBankSettings from './pages/QuestionBankSettings'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<KYCAudit />} />
          <Route path="kyc-audit" element={<KYCAudit />} />
          <Route path="kyc-audit/:userId" element={<KYCAuditDetail />} />
          <Route path="platform/open-account/mode" element={<AccountOpeningModeSettings />} />
          <Route path="platform/open-account/detail" element={<AccountOpeningDetailSettings />} />
          <Route path="platform/questionnaire/list" element={<QuestionnaireList />} />
          <Route path="platform/questionnaire/create" element={<QuestionnaireCreate />} />
          <Route path="platform/questionnaire/edit/:id" element={<QuestionnaireCreate />} />
          <Route path="platform/questionnaire/detail/:id" element={<QuestionnaireDetail />} />
          <Route path="platform/questionnaire/question-bank" element={<QuestionBankSettings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App

