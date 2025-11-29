import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Table,
  Input,
  Button,
  Space,
  Select,
  message,
  Tag,
  Popconfirm,
  Typography,
  Dropdown,
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import {
  SearchOutlined,
  PlusOutlined,
  EditOutlined,
  CopyOutlined,
  DeleteOutlined,
  EyeOutlined,
  MoreOutlined,
  HistoryOutlined,
  RollbackOutlined,
} from '@ant-design/icons'
import type { Questionnaire } from '../types/questionnaire'
import {
  getQuestionnaireList,
  deleteQuestionnaire,
  copyQuestionnaire,
  toggleQuestionnaireStatus,
} from '../services/questionnaireApi'
import './QuestionnaireList.css'

const { Search } = Input
const { Title } = Typography
// const { RangePicker } = DatePicker

type QuestionnaireStatus = 'draft' | 'enabled' | 'disabled' | 'all'

function QuestionnaireList() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<Questionnaire[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  
  // 筛选条件
  const [search, setSearch] = useState('')
  const [region, setRegion] = useState<string>('all')
  const [status, setStatus] = useState<QuestionnaireStatus>('all')
  const [createdBy, _setCreatedBy] = useState<string>('')
  const [sortBy, setSortBy] = useState<'time' | 'name'>('time')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  useEffect(() => {
    loadData()
  }, [page, pageSize, search, region, status, createdBy, sortBy, sortOrder])

  const loadData = async () => {
    setLoading(true)
    try {
      const response = await getQuestionnaireList({
        page,
        pageSize,
        search: search || undefined,
        region: region !== 'all' ? region : undefined,
        status: status !== 'all' ? status : undefined,
        createdBy: createdBy || undefined,
        sortBy,
        sortOrder,
      })
      setData(response.list)
      setTotal(response.total)
    } catch (error) {
      message.error('加载数据失败')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = () => {
    navigate('/platform/questionnaire/create', {
      state: { questionnaireName: '', regions: [] },
    })
  }

  const handleEdit = (questionnaireId: string) => {
    navigate(`/platform/questionnaire/edit/${questionnaireId}`)
  }

  const handleCopy = async (questionnaireId: string) => {
    try {
      await copyQuestionnaire(questionnaireId)
      message.success('问卷复制成功')
      loadData()
    } catch (error) {
      message.error('复制问卷失败')
      console.error(error)
    }
  }

  const handleDelete = async (questionnaireId: string) => {
    try {
      await deleteQuestionnaire(questionnaireId)
      message.success('问卷删除成功')
      loadData()
    } catch (error) {
      message.error('删除问卷失败')
      console.error(error)
    }
  }

  const handleToggleStatus = async (questionnaireId: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'enabled' ? 'disabled' : 'enabled'
      await toggleQuestionnaireStatus(questionnaireId, newStatus)
      message.success(`问卷已${newStatus === 'enabled' ? '启用' : '停用'}`)
      loadData()
    } catch (error) {
      message.error('操作失败')
      console.error(error)
    }
  }

  const handleBatchDelete = async () => {
    try {
      for (const id of selectedRowKeys) {
        await deleteQuestionnaire(id as string)
      }
      message.success('批量删除成功')
      setSelectedRowKeys([])
      loadData()
    } catch (error) {
      message.error('批量删除失败')
      console.error(error)
    }
  }

  const handleBatchDisable = async () => {
    try {
      for (const id of selectedRowKeys) {
        await toggleQuestionnaireStatus(id as string, 'disabled')
      }
      message.success('批量停用成功')
      setSelectedRowKeys([])
      loadData()
    } catch (error) {
      message.error('批量停用失败')
      console.error(error)
    }
  }

  const getStatusTag = (status: string) => {
    const statusMap: Record<string, { color: string; text: string }> = {
      draft: { color: 'default', text: '草稿' },
      enabled: { color: 'green', text: '启用' },
      disabled: { color: 'red', text: '停用' },
    }
    const config = statusMap[status] || { color: 'default', text: status }
    return <Tag color={config.color}>{config.text}</Tag>
  }

  const columns: ColumnsType<Questionnaire> = [
    {
      title: '问卷名称',
      dataIndex: 'questionnaireName',
      key: 'questionnaireName',
      width: 200,
      sorter: true,
    },
    {
      title: '归属区域',
      dataIndex: 'regions',
      key: 'regions',
      width: 150,
      render: (regions: string[]) => (regions || []).join(', '),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => getStatusTag(status),
    },
    {
      title: '版本号',
      dataIndex: 'version',
      key: 'version',
      width: 100,
      render: (version: string) => version || '-',
    },
    {
      title: '最新操作人',
      dataIndex: 'latestOperator',
      key: 'latestOperator',
      width: 120,
      render: (operator: string) => operator || '-',
    },
    {
      title: '最新操作时间',
      dataIndex: 'latestOperationTime',
      key: 'latestOperationTime',
      width: 180,
      sorter: true,
      render: (text: string) => text ? new Date(text).toLocaleString('zh-CN') : '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right',
      render: (_, record) => {
        const isEnabled = record.status === 'enabled'
        const isDraft = record.status === 'draft'
        const canEdit = isDraft || record.status === 'disabled'
        const canDelete = isDraft || record.status === 'disabled'

        const menuItems = [
          {
            key: 'view',
            label: '查看详情',
            icon: <EyeOutlined />,
            onClick: () => {
              navigate(`/platform/questionnaire/detail/${record.questionnaireId}`)
            },
          },
          ...(canEdit
            ? [
                {
                  key: 'edit',
                  label: '编辑',
                  icon: <EditOutlined />,
                  onClick: () => handleEdit(record.questionnaireId),
                },
              ]
            : []),
          {
            key: 'copy',
            label: '复制',
            icon: <CopyOutlined />,
            onClick: () => handleCopy(record.questionnaireId),
          },
          {
            key: 'toggle',
            label: isEnabled ? '停用' : '启用',
            onClick: () => handleToggleStatus(record.questionnaireId, record.status),
          },
          {
            key: 'history',
            label: '配置历史',
            icon: <HistoryOutlined />,
            onClick: () => {
              message.info('配置历史功能待实现')
            },
          },
          {
            key: 'rollback',
            label: '版本回滚',
            icon: <RollbackOutlined />,
            onClick: () => {
              message.info('版本回滚功能待实现')
            },
          },
          ...(canDelete
            ? [
                {
                  type: 'divider' as const,
                },
                {
                  key: 'delete',
                  label: '删除',
                  icon: <DeleteOutlined />,
                  danger: true,
                  onClick: () => {
                    // 通过Popconfirm处理
                  },
                },
              ]
            : []),
        ]

        return (
          <Space>
            <Button
              type="link"
              icon={<EyeOutlined />}
              onClick={() => {
                navigate(`/platform/questionnaire/detail/${record.questionnaireId}`)
              }}
            >
              查看详情
            </Button>
            <Dropdown menu={{ items: menuItems }} trigger={['click']}>
              <Button type="link" icon={<MoreOutlined />} />
            </Dropdown>
            {canDelete && (
              <Popconfirm
                title="确定要删除这个问卷吗？"
                onConfirm={() => handleDelete(record.questionnaireId)}
                okText="确定"
                cancelText="取消"
              >
                <Button type="link" danger icon={<DeleteOutlined />} />
              </Popconfirm>
            )}
          </Space>
        )
      },
    },
  ]

  const rowSelection = {
    selectedRowKeys,
    onChange: (keys: React.Key[]) => {
      setSelectedRowKeys(keys)
    },
  }

  return (
    <div className="questionnaire-list-page">
      <div className="page-header">
        <Title level={2}>问卷列表</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
          新建问卷
        </Button>
      </div>

      {/* 筛选与搜索区域 */}
      <div className="filter-bar">
        <Space size="middle" wrap>
          <Search
            placeholder="搜索问卷名称、创建人"
            allowClear
            style={{ width: 300 }}
            onSearch={value => {
              setSearch(value)
              setPage(1)
            }}
            enterButton={<SearchOutlined />}
          />
          <Select
            value={region}
            onChange={value => {
              setRegion(value)
              setPage(1)
            }}
            style={{ width: 150 }}
            placeholder="归属区域"
          >
            <Select.Option value="all">全部区域</Select.Option>
            <Select.Option value="大中华区">大中华区</Select.Option>
            <Select.Option value="SEA">SEA</Select.Option>
            <Select.Option value="全球">全球</Select.Option>
          </Select>
          <Select
            value={status}
            onChange={value => {
              setStatus(value)
              setPage(1)
            }}
            style={{ width: 120 }}
            placeholder="状态"
          >
            <Select.Option value="all">全部状态</Select.Option>
            <Select.Option value="draft">草稿</Select.Option>
            <Select.Option value="enabled">启用</Select.Option>
            <Select.Option value="disabled">停用</Select.Option>
          </Select>
          <Select
            value={sortBy}
            onChange={value => {
              setSortBy(value)
              setPage(1)
            }}
            style={{ width: 120 }}
            placeholder="排序字段"
          >
            <Select.Option value="time">按时间</Select.Option>
            <Select.Option value="name">按名称</Select.Option>
          </Select>
          <Select
            value={sortOrder}
            onChange={value => {
              setSortOrder(value)
              setPage(1)
            }}
            style={{ width: 100 }}
            placeholder="排序方向"
          >
            <Select.Option value="desc">倒序</Select.Option>
            <Select.Option value="asc">正序</Select.Option>
          </Select>
        </Space>
      </div>

      {/* 批量操作 */}
      {selectedRowKeys.length > 0 && (
        <div className="batch-actions">
          <Space>
            <span>已选择 {selectedRowKeys.length} 项</span>
            <Popconfirm
              title="确定要批量删除选中的问卷吗？"
              onConfirm={handleBatchDelete}
              okText="确定"
              cancelText="取消"
            >
              <Button danger>批量删除</Button>
            </Popconfirm>
            <Popconfirm
              title="确定要批量停用选中的问卷吗？"
              onConfirm={handleBatchDisable}
              okText="确定"
              cancelText="取消"
            >
              <Button>批量停用</Button>
            </Popconfirm>
            <Button onClick={() => setSelectedRowKeys([])}>取消选择</Button>
          </Space>
        </div>
      )}

      {/* 问卷列表 */}
      <div className="table-container">
        <Table
          columns={columns}
          dataSource={data}
          loading={loading}
          rowKey="questionnaireId"
          rowSelection={rowSelection}
          pagination={false}
          scroll={{ x: 1400 }}
        />
      </div>

      {/* 分页 */}
      <div className="pagination-container">
        <Space>
          <span>每页显示：</span>
          <Select
            value={pageSize}
            onChange={value => {
              setPageSize(value)
              setPage(1)
            }}
            style={{ width: 100 }}
          >
            <Select.Option value={10}>10</Select.Option>
            <Select.Option value={20}>20</Select.Option>
            <Select.Option value={50}>50</Select.Option>
            <Select.Option value={100}>100</Select.Option>
          </Select>
          <span>条</span>
        </Space>
        <div>
          共 {total} 条，第 {page} / {Math.ceil(total / pageSize)} 页
        </div>
        <Space>
          <Button
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            上一页
          </Button>
          <Button
            disabled={page >= Math.ceil(total / pageSize)}
            onClick={() => setPage(page + 1)}
          >
            下一页
          </Button>
        </Space>
      </div>
    </div>
  )
}

export default QuestionnaireList

