import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Card,
  Button,
  Space,
  Input,
  Select,
  Form,
  message,
  Typography,
  Tooltip,
} from 'antd'
import {
  ArrowLeftOutlined,
  SendOutlined,
  SaveOutlined,
  QuestionCircleOutlined,
} from '@ant-design/icons'
import type {
  Questionnaire,
  Module,
} from '../types/questionnaire'
import {
  getQuestionnaire,
  createQuestionnaire,
  updateQuestionnaire,
  publishQuestionnaire,
  saveDraft,
} from '../services/questionnaireApi'
import QuestionModuleConfig from '../components/QuestionModuleConfig'
import './QuestionnaireCreate.css'

const { Title } = Typography
const { TextArea } = Input


function QuestionnaireCreate() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const isEdit = !!id

  const [saving, setSaving] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [form] = Form.useForm()
  const [modules, setModules] = useState<Module[]>([])

  useEffect(() => {
    loadData()
  }, [id])

  const loadData = async () => {
    if (!isEdit) return

    try {
      const questionnaire = await getQuestionnaire(id!)
      form.setFieldsValue({
        questionnaireName: questionnaire.questionnaireName,
        regions: questionnaire.regions,
        remark: questionnaire.remark,
      })
      
      // 加载模块
      if (questionnaire.modules && questionnaire.modules.length > 0) {
        setModules(questionnaire.modules)
      }
    } catch (error) {
      message.error('加载问卷失败')
      console.error(error)
    }
  }

  const handleSaveDraft = async () => {
    try {
      const values = await form.validateFields()
      setSaving(true)

      const questionnaireData: Partial<Questionnaire> = {
        questionnaireName: values.questionnaireName,
        regions: values.regions,
        remark: values.remark,
        moduleName: modules[0]?.moduleName || '',
        status: 'draft',
        modules: modules.map(m => ({
          ...m,
          updatedAt: new Date().toISOString(),
        })),
        language: ['zh-CN'],
        languages: ['zh-CN'],
        userVisible: true,
      }

      if (isEdit) {
        await saveDraft(id!, questionnaireData)
        message.success('草稿已保存')
      } else {
        await createQuestionnaire(questionnaireData as any)
        message.success('问卷已创建并保存为草稿')
        navigate('/platform/questionnaire/list')
      }
    } catch (error) {
      console.error(error)
    } finally {
      setSaving(false)
    }
  }

  const handlePublish = async () => {
    try {
      const values = await form.validateFields()
      
      // 校验：至少需要一个模块
      if (modules.length === 0) {
        message.warning('请至少添加一个模块')
        return
      }

      // 校验：每个模块至少需要一道题目
      const hasEmptyModule = modules.some(m => !m.questions || m.questions.length === 0)
      if (hasEmptyModule) {
        message.warning('每个模块至少需要添加一道题目')
        return
      }

      // 校验：每个模块必须有模块名称
      const hasEmptyModuleName = modules.some(m => !m.moduleName || m.moduleName.trim() === '')
      if (hasEmptyModuleName) {
        message.warning('请为每个模块填写模块名称')
        return
      }

      setPublishing(true)

      const questionnaireData: Partial<Questionnaire> = {
        questionnaireName: values.questionnaireName,
        regions: values.regions,
        remark: values.remark,
        moduleName: modules[0]?.moduleName || '',
        status: 'enabled',
        modules: modules.map(m => ({
          ...m,
          updatedAt: new Date().toISOString(),
        })),
        language: ['zh-CN'],
        languages: ['zh-CN'],
        userVisible: true,
      }

      if (isEdit) {
        await updateQuestionnaire(id!, questionnaireData)
        await publishQuestionnaire(id!)
      } else {
        const newQuestionnaire = await createQuestionnaire(questionnaireData as any)
        await publishQuestionnaire(newQuestionnaire.questionnaireId)
      }

      message.success('问卷发布成功')
      navigate('/platform/questionnaire/list')
    } catch (error) {
      console.error(error)
    } finally {
      setPublishing(false)
    }
  }

  const handleCancel = () => {
    navigate('/platform/questionnaire/list')
  }

  return (
    <div className="questionnaire-create-page">
      <div className="page-header">
        <Space>
          <Button icon={<ArrowLeftOutlined />} onClick={handleCancel}>
            返回
          </Button>
          <Title level={2}>{isEdit ? '编辑问卷' : '新建问卷'}</Title>
        </Space>
      </div>

      <Form form={form} layout="vertical">
        {/* 基础信息配置和模块规则配置横向排版 */}
        <div className="config-row">
          {/* 基础信息配置 */}
          <Card title="基础信息配置" className="config-card">
            <Space direction="vertical" style={{ width: '100%' }} size="large">
              {/* 问卷名称和归属区域一行布局 */}
              <Space style={{ width: '100%' }} size="large">
                <Form.Item
                  name="questionnaireName"
                  label="问卷名称"
                  rules={[{ required: true, message: '请输入问卷名称' }]}
                  style={{ flex: 1 }}
                >
                  <Input placeholder="请输入问卷名称" />
                </Form.Item>

                <Form.Item
                  name="regions"
                  label="归属区域"
                  rules={[{ required: true, message: '请选择归属区域' }]}
                  style={{ flex: 1 }}
                >
                  <Select
                    mode="multiple"
                    placeholder="请选择归属区域"
                    options={[
                      { value: '大中华区', label: '大中华区' },
                      { value: 'SEA', label: 'SEA' },
                      { value: '全球', label: '全球' },
                    ]}
                  />
                </Form.Item>
              </Space>

              <Form.Item name="remark" label="备注">
                <TextArea rows={3} placeholder="请输入备注" />
              </Form.Item>
            </Space>
          </Card>

        </div>

        {/* 题目模块配置 - 主要展示区域 */}
        <div className="question-module-section">
          <QuestionModuleConfig
            value={modules}
            onChange={setModules}
            regions={form.getFieldValue('regions') || []}
          />
        </div>

        {/* 操作按钮 */}
        <div className="action-buttons">
          <Space>
            <Button onClick={handleCancel}>取消</Button>
            <Button
              icon={<SaveOutlined />}
              loading={saving}
              onClick={handleSaveDraft}
            >
              保存草稿
            </Button>
            <Button
              type="primary"
              icon={<SendOutlined />}
              loading={publishing}
              onClick={handlePublish}
            >
              发布
            </Button>
          </Space>
        </div>
      </Form>
    </div>
  )
}

export default QuestionnaireCreate

