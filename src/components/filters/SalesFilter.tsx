import { useState } from 'react'
import { Select, Input } from 'antd'
import { CheckOutlined } from '@ant-design/icons'
import { getSalesList } from '../../services/api'
import './Filter.css'

interface SalesFilterProps {
  value?: string
  onChange?: (value: string) => void
}

function SalesFilter({ value = 'all', onChange }: SalesFilterProps) {
  const [searchText, setSearchText] = useState('')
  const options = getSalesList()

  const filteredOptions = options.filter(option =>
    option.label.toLowerCase().includes(searchText.toLowerCase())
  )

  return (
    <Select
      value={value}
      onChange={onChange}
      className="filter-select"
      placeholder="选择销售"
      suffixIcon={<span className="filter-arrow">▼</span>}
      dropdownRender={_menu => (
        <div className="filter-dropdown">
          <div className="filter-search">
            <Input
              placeholder="搜索销售"
              value={searchText}
              onChange={e => setSearchText(e.target.value)}
              allowClear
            />
          </div>
          <div className="filter-options-list">
            {filteredOptions.length > 0 ? (
              filteredOptions.map(option => (
                <div
                  key={option.value}
                  className={`filter-option ${value === option.value ? 'selected' : ''}`}
                  onClick={() => {
                    onChange?.(option.value)
                    setSearchText('')
                  }}
                >
                  <span>{option.label}</span>
                  {value === option.value && <CheckOutlined className="check-icon" />}
                </div>
              ))
            ) : (
              <div className="filter-empty">未找到匹配的销售</div>
            )}
          </div>
        </div>
      )}
      onDropdownVisibleChange={visible => {
        if (!visible) {
          setSearchText('')
        }
      }}
    >
      {options.map(option => (
        <Select.Option key={option.value} value={option.value}>
          {option.label}
        </Select.Option>
      ))}
    </Select>
  )
}

export default SalesFilter

