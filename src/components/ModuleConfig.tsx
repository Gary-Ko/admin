import { useState, useEffect } from 'react'
import {
  Card,
  Button,
  Space,
  Input,
  InputNumber,
  Select,
  Switch,
  Table,
  Modal,
  Form,
  message,
  Popconfirm,
  Tag,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
} from '@ant-design/icons'
import type { Module, QuestionPool } from '../types/questionnaire'
import {
  getModules,
  createModule,
  updateModule,
  deleteModule,
  getQuestionPools,
} from '../services/questionnaireApi'
import './ModuleConfig.css'

// const { Title } = Typography

interface ModuleConfigProps {
  onModuleChange?: (modules: Module[]) => void
}

function ModuleConfig({ onModuleChange }: ModuleConfigProps) {
  const [loading, setLoading] = useState(false)
  const [modules, setModules] = useState<Module[]>([])
  const [pools, setPools] = useState<QuestionPool[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editingModule, setEditingModule] = useState<Module | null>(null)
  const [form] = Form.useForm()

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    if (onModuleChange) {
      onModuleChange(modules)
    }
  }, [modules, onModuleChange])

  const loadData = async () => {
    setLoading(true)
    try {
      const [modulesData, poolsData] = await Promise.all([
        getModules(),
        getQuestionPools(),
      ])
      setModules(modulesData)
      setPools(poolsData)
    } catch (error) {
      message.error('加载数据失败')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = () => {
    setEditingModule(null)
    form.resetFields()
    form.setFieldsValue({
      strategy: 'static',
      passRules: {
        passingScore: 60,
      },
      retryConfig: {
        maxAttempts: 3,
        coolingPeriods: [
          { attempt: 2, coolingDays: 1 },
          { attempt: 3, coolingDays: 7 },
        ],
      },
      status: 'active',
    })
    setModalVisible(true)
  }

  const handleEdit = (module: Module) => {
    setEditingModule(module)
    form.setFieldsValue({
      moduleName: module.moduleName,
      strategy: module.strategy,
      poolConfig: module.poolConfig,
      passRule: module.passRule,
      retryRule: module.retryRule,
      userConfirmation: module.userConfirmation || { enabled: false },
      status: module.status,
    })
    setModalVisible(true)
  }

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      
      if (editingModule) {
        await updateModule(editingModule.moduleId, values)
        message.success('模块更新成功')
      } else {
        await createModule(values)
        message.success('模块创建成功')
      }
      
      setModalVisible(false)
      form.resetFields()
      setEditingModule(null)
      loadData()
    } catch (error) {
      console.error(error)
    }
  }

  const handleDelete = async (moduleId: string) => {
    try {
      await deleteModule(moduleId)
      message.success('模块删除成功')
      loadData()
    } catch (error) {
      message.error('删除模块失败')
      console.error(error)
    }
  }

  const columns = [
    {
      title: '模块名称',
      dataIndex: 'moduleName',
      key: 'moduleName',
    },
    {
      title: '出题策略',
      dataIndex: 'strategy',
      key: 'strategy',
      render: (strategy: string) => (
        <Tag color={strategy === 'static' ? 'blue' : 'green'}>
          {strategy === 'static' ? '固定题目' : '随机抽题'}
        </Tag>
      ),
    },
    {
      title: '通过规则',
      key: 'passRules',
      render: (_: any, record: Module) => {
        if (record.passRule.type === 'minScore') {
          return <span>最低分数: {record.passRule.minScore}</span>
        } else if (record.passRule.type === 'minCorrect') {
          return <span>最少答对: {record.passRule.minCorrectCount}题</span>
        }
        return <span>无限制</span>
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'active' ? 'green' : 'default'}>
          {status === 'active' ? '启用' : '禁用'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Module) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个模块吗？"
            onConfirm={() => handleDelete(record.moduleId)}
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

  return (
    <div className="module-config">
      <Card
        title="模块配置"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            创建模块
          </Button>
        }
      >
        <Table
          dataSource={modules}
          columns={columns}
          rowKey="moduleId"
          loading={loading}
          pagination={false}
        />
      </Card>

      <Modal
        title={editingModule ? '编辑模块' : '创建模块'}
        open={modalVisible}
        onOk={handleSave}
        onCancel={() => {
          setModalVisible(false)
          form.resetFields()
          setEditingModule(null)
        }}
        okText="保存"
        cancelText="取消"
        width={800}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="moduleName"
            label="模块名称"
            rules={[{ required: true, message: '请输入模块名称' }]}
          >
            <Input placeholder="请输入模块名称" />
          </Form.Item>

          <Form.Item
            name="strategy"
            label="出题策略"
            rules={[{ required: true, message: '请选择出题策略' }]}
          >
            <Select placeholder="请选择出题策略">
              <Select.Option value="static">固定题目</Select.Option>
              <Select.Option value="random_pool">随机抽题</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            noStyle
            shouldUpdate={(prevValues, currentValues) =>
              prevValues.strategy !== currentValues.strategy
            }
          >
            {({ getFieldValue }) => {
              const strategy = getFieldValue('strategy')
              if (strategy === 'random_pool') {
                return (
                  <>
                    <Form.Item
                      name={['poolConfig', 'poolId']}
                      label="关联题库"
                      rules={[{ required: true, message: '请选择题库' }]}
                    >
                      <Select placeholder="请选择题库">
                        {pools.map(pool => (
                          <Select.Option key={pool.poolId} value={pool.poolId}>
                            {pool.poolName} ({pool.questions.length}题)
                          </Select.Option>
                        ))}
                      </Select>
                    </Form.Item>
                    <Form.Item
                      name={['poolConfig', 'drawCount']}
                      label="抽取数量"
                      rules={[{ required: true, message: '请输入抽取数量' }]}
                    >
                      <InputNumber min={1} precision={0} style={{ width: '100%' }} />
                    </Form.Item>
                    <Form.Item
                      name={['poolConfig', 'avoidRepeats']}
                      label="防重复机制"
                      valuePropName="checked"
                    >
                      <Switch />
                    </Form.Item>
                  </>
                )
              }
              return null
            }}
          </Form.Item>

          <Form.Item label="通过规则">
            <Space direction="vertical" style={{ width: '100%' }}>
              <Form.Item
                name={['passRules', 'passingScore']}
                label="及格分"
                rules={[{ required: true, message: '请输入及格分' }]}
              >
                <InputNumber min={0} max={100} style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item
                name={['passRules', 'minCorrectCount']}
                label="最少答对题数（可选）"
              >
                <InputNumber min={0} precision={0} style={{ width: '100%' }} />
              </Form.Item>
            </Space>
          </Form.Item>

          <Form.Item label="重试冷却配置">
            <Space direction="vertical" style={{ width: '100%' }}>
              <Form.Item
                name={['retryConfig', 'maxAttempts']}
                label="最大尝试次数"
                rules={[{ required: true, message: '请输入最大尝试次数' }]}
                style={{ marginBottom: 0 }}
              >
                <InputNumber min={1} precision={0} style={{ width: '100%' }} />
              </Form.Item>
              <div>
                <div style={{ marginBottom: 8 }}>冷却时间配置：</div>
                <div className="cooling-periods-config">
                  <div className="cooling-item">
                    <span>第2次失败：</span>
                    <Form.Item
                      name={['retryConfig', 'coolingPeriods', 0, 'coolingDays']}
                      noStyle
                      rules={[{ required: true, message: '请输入冷却天数' }]}
                    >
                      <InputNumber min={0} precision={0} addonAfter="天" style={{ width: 150 }} />
                    </Form.Item>
                  </div>
                  <div className="cooling-item">
                    <span>第3次失败：</span>
                    <Form.Item
                      name={['retryConfig', 'coolingPeriods', 1, 'coolingDays']}
                      noStyle
                      rules={[{ required: true, message: '请输入冷却天数' }]}
                    >
                      <InputNumber min={0} precision={0} addonAfter="天" style={{ width: 150 }} />
                    </Form.Item>
                  </div>
                </div>
                <div style={{ fontSize: 12, color: '#8c8c8c', marginTop: 8 }}>
                  配置阶梯式冷却时间，如：第2次失败等待1天，第3次失败等待7天
                </div>
              </div>
            </Space>
          </Form.Item>

          <Form.Item
            name="status"
            label="状态"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Select>
              <Select.Option value="active">启用</Select.Option>
              <Select.Option value="inactive">禁用</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default ModuleConfig

