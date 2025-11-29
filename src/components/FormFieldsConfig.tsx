import { useState } from 'react'
import { Modal, Button, Form, Input, Switch, Space, message, Table, Popconfirm } from 'antd'
import { PlusOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons'
import type { FormField } from '../types/accountOpening'
import type { ColumnsType } from 'antd/es/table'
import './FormFieldsConfig.css'

interface FormFieldsConfigProps {
  value?: FormField[]
  onChange?: (value: FormField[]) => void
}

function FormFieldsConfig({ value, onChange }: FormFieldsConfigProps) {
  const [modalVisible, setModalVisible] = useState(false)
  const [editingField, setEditingField] = useState<FormField | null>(null)
  const [form] = Form.useForm()

  const fields = value || []

  const handleAdd = () => {
    setEditingField(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (field: FormField) => {
    setEditingField(field)
    form.setFieldsValue(field)
    setModalVisible(true)
  }

  const handleDelete = (fieldId: string) => {
    const updatedFields = fields
      .filter(f => f.id !== fieldId)
      .map((f, index) => ({ ...f, index: index + 1 }))
    onChange?.(updatedFields)
    message.success('字段已删除')
  }

  const handleSave = () => {
    form.validateFields().then(values => {
      if (editingField) {
        // 编辑
        const updatedFields = fields.map(f =>
          f.id === editingField.id
            ? { ...f, ...values }
            : f
        )
        onChange?.(updatedFields)
        message.success('字段已更新')
      } else {
        // 新增
        const newField: FormField = {
          id: `field-${Date.now()}`,
          index: fields.length + 1,
          ...values,
        }
        onChange?.([...fields, newField])
        message.success('字段已添加')
      }
      setModalVisible(false)
      form.resetFields()
    })
  }

  const columns: ColumnsType<FormField> = [
    {
      title: '序号',
      dataIndex: 'index',
      key: 'index',
      width: 80,
    },
    {
      title: '字段名称',
      dataIndex: 'fieldName',
      key: 'fieldName',
    },
    {
      title: '显示名称',
      dataIndex: 'displayName',
      key: 'displayName',
    },
    {
      title: '默认值',
      dataIndex: 'defaultValue',
      key: 'defaultValue',
    },
    {
      title: '必填',
      dataIndex: 'required',
      key: 'required',
      render: (required: boolean) => (required ? '是' : '否'),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个字段吗？"
            onConfirm={() => handleDelete(record.id)}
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
    <div className="form-fields-config">
      <div className="form-fields-header">
        <span>表单字段配置</span>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          添加字段
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={fields}
        rowKey="id"
        pagination={false}
        size="small"
      />

      <Modal
        title={editingField ? '编辑字段' : '添加字段'}
        open={modalVisible}
        onOk={handleSave}
        onCancel={() => {
          setModalVisible(false)
          form.resetFields()
        }}
        okText="保存"
        cancelText="取消"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="fieldName"
            label="字段名称（技术字段名）"
            rules={[{ required: true, message: '请输入字段名称' }]}
          >
            <Input placeholder="country" />
          </Form.Item>
          <Form.Item
            name="displayName"
            label="显示名称"
            rules={[{ required: true, message: '请输入显示名称' }]}
          >
            <Input placeholder="选择国家" />
          </Form.Item>
          <Form.Item name="defaultValue" label="默认值">
            <Input placeholder="默认值" />
          </Form.Item>
          <Form.Item name="required" label="是否必填" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default FormFieldsConfig

