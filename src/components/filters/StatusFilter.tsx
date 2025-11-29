import { Select } from 'antd'
import { CheckOutlined } from '@ant-design/icons'
import { getStatusList } from '../../services/api'
import './Filter.css'

interface StatusFilterProps {
  value?: string
  onChange?: (value: string) => void
}

function StatusFilter({ value = 'all', onChange }: StatusFilterProps) {
  const options = getStatusList()

  return (
    <Select
      value={value}
      onChange={onChange}
      className="filter-select"
      placeholder="选择状态"
      suffixIcon={<span className="filter-arrow">▼</span>}
      dropdownRender={_menu => (
        <div className="filter-dropdown">
          {options.map(option => (
            <div
              key={option.value}
              className={`filter-option ${value === option.value ? 'selected' : ''}`}
              onClick={() => onChange?.(option.value)}
            >
              <span>{option.label}</span>
              {value === option.value && <CheckOutlined className="check-icon" />}
            </div>
          ))}
        </div>
      )}
    >
      {options.map(option => (
        <Select.Option key={option.value} value={option.value}>
          {option.label}
        </Select.Option>
      ))}
    </Select>
  )
}

export default StatusFilter

