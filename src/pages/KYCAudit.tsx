import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Table, Input, Button, Space, Pagination, message } from 'antd'
import { SearchOutlined, EyeOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { getKYCReviewList, regionMap } from '../services/api'
import type { KYCReviewItem, ReviewStatus, Region } from '../types/kyc'
import StatusFilter from '../components/filters/StatusFilter'
import RegionFilter from '../components/filters/RegionFilter'
import SalesFilter from '../components/filters/SalesFilter'
import './KYCAudit.css'

const { Search } = Input

function KYCAudit() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<KYCReviewItem[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize] = useState(10)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<ReviewStatus | 'all'>('pending')
  const [region, setRegion] = useState<Region | 'all'>('all')
  const [sales, setSales] = useState<string>('all')

  const loadData = async () => {
    setLoading(true)
    try {
      const response = await getKYCReviewList({
        page,
        pageSize,
        search: search || undefined,
        status,
        region: region !== 'all' ? region : undefined,
        sales: sales !== 'all' ? sales : undefined,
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

  useEffect(() => {
    loadData()
  }, [page, search, status, region, sales])

  const getStatusTag = (item: KYCReviewItem) => {
    const kycStatus = item.kyc.reviewResult
    const accountOpeningStatus = item.accountOpening?.reviewResult
    
    // 判断是否已审核（有明确的审核结果）
    const isKYCReviewed = kycStatus === 'passed' || kycStatus === 'rejected'
    const isAccountOpeningReviewed = accountOpeningStatus === 'passed' || accountOpeningStatus === 'rejected'
    
    // 两个都审核通过才算审核通过
    if (kycStatus === 'passed' && accountOpeningStatus === 'passed') {
      return <span className="status-tag passed">审核通过</span>
    }
    
    // 任何一个审核不通过，都算审核不通过
    if (kycStatus === 'rejected' || accountOpeningStatus === 'rejected') {
      return <span className="status-tag rejected">审核不通过</span>
    }
    
    // 审核进度中有个未审核，该用户信息状态改为未审核状态
    // 包括：两个都未审核、一个未审核一个通过等情况
    if (!isKYCReviewed || !isAccountOpeningReviewed) {
      return <span className="status-tag pending">待审核</span>
    }
    
    // 其他情况都是待审核
    return <span className="status-tag pending">待审核</span>
  }

  const columns: ColumnsType<KYCReviewItem> = [
    {
      title: '用户信息',
      key: 'user',
      width: 200,
      render: (_, record) => (
        <div className="user-info-cell">
          <div className="user-name">{record.user.userName}</div>
          <div className="user-details">
            <div className="user-detail-item">
              <span className="detail-label">ID:</span>
              <span className="detail-value">{record.user.userId}</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: '邮箱',
      key: 'email',
      width: 200,
      render: (_, record) => (
        <div className="email-cell">{record.user.email}</div>
      ),
    },
    {
      title: '手机号',
      key: 'phone',
      width: 150,
      render: (_, record) => (
        <div className="phone-cell">{record.user.phone}</div>
      ),
    },
    {
      title: '地区',
      key: 'region',
      width: 120,
      render: (_, record) => (
        <div>
          <span className="region-icon">🌍</span>
          <span>{record.user.country}</span>
          <div className="region-name">{regionMap[record.user.region] || record.user.region}</div>
        </div>
      ),
    },
    {
      title: '销售',
      key: 'sales',
      width: 120,
      render: (_, record) => record.user.sales || '-',
    },
    {
      title: '审核状态',
      key: 'reviewStatus',
      width: 120,
      render: (_, record) => getStatusTag(record),
    },
    {
      title: '审核进度',
      key: 'reviewProgress',
      width: 150,
      render: (_, record) => {
        const kycStatus = record.kyc.reviewResult
        const accountOpeningStatus = record.accountOpening?.reviewResult
        
        const getAccountOpeningIcon = () => {
          if (accountOpeningStatus === 'passed') return '✓'
          if (accountOpeningStatus === 'rejected') return '✗'
          return '○'
        }
        
        const getKYCIcon = () => {
          if (kycStatus === 'passed') return '✓'
          if (kycStatus === 'rejected') return '✗'
          return '○'
        }
        
        const getAccountOpeningColor = () => {
          if (accountOpeningStatus === 'passed') return '#52c41a'
          if (accountOpeningStatus === 'rejected') return '#ff4d4f'
          return '#8c8c8c'
        }
        
        const getKYCColor = () => {
          if (kycStatus === 'passed') return '#52c41a'
          if (kycStatus === 'rejected') return '#ff4d4f'
          return '#8c8c8c'
        }
        
        return (
          <div className="review-progress-cell">
            <div className="progress-item">
              <span className="progress-label">账户:</span>
              <span 
                className="progress-icon" 
                style={{ color: getAccountOpeningColor() }}
              >
                {getAccountOpeningIcon()}
              </span>
            </div>
            <div className="progress-item">
              <span className="progress-label">KYC:</span>
              <span 
                className="progress-icon" 
                style={{ color: getKYCColor() }}
              >
                {getKYCIcon()}
              </span>
            </div>
          </div>
        )
      },
    },
    {
      title: '审核时间',
      key: 'reviewedAt',
      width: 180,
      render: (_, record) =>
        record.kyc.reviewedAt ? new Date(record.kyc.reviewedAt).toLocaleString('zh-CN') : '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      fixed: 'right',
      render: (_, record) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={() => navigate(`/kyc-audit/${record.user.userId}`)}
        >
          查看详情
        </Button>
      ),
    },
  ]

  return (
    <div className="kyc-audit-page">
      <div className="page-header">
        <h1>账户审核</h1>
      </div>

      <div className="filter-bar">
        <Space size="middle" wrap>
          <Search
            placeholder="搜索用户ID、姓名、邮箱、手机号"
            allowClear
            style={{ width: 300 }}
            onSearch={value => {
              setSearch(value)
              setPage(1)
            }}
            enterButton={<SearchOutlined />}
          />
          <StatusFilter
            value={status}
            onChange={value => {
              setStatus(value as ReviewStatus | 'all')
              setPage(1)
            }}
          />
          <RegionFilter
            value={region}
            onChange={value => {
              setRegion(value as Region | 'all')
              setPage(1)
            }}
          />
          <SalesFilter
            value={sales}
            onChange={value => {
              setSales(value)
              setPage(1)
            }}
          />
        </Space>
      </div>

      <div className="table-container">
        <Table
          columns={columns}
          dataSource={data}
          loading={loading}
          rowKey={record => record.user.userId}
          pagination={false}
          scroll={{ x: 1200 }}
        />
      </div>

      <div className="pagination-container">
        <Pagination
          current={page}
          total={total}
          pageSize={pageSize}
          showSizeChanger={false}
          showTotal={(total, range) => `第 ${range[0]}-${range[1]} 条，共 ${total} 条`}
          onChange={setPage}
        />
      </div>
    </div>
  )
}

export default KYCAudit
