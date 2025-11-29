import { Button } from 'antd'
import type { Language, LanguageOption } from '../types/accountOpening'
import './LanguageSelector.css'

interface LanguageSelectorProps {
  value: Language
  onChange: (language: Language) => void
  options?: LanguageOption[]
}

const DEFAULT_LANGUAGE_OPTIONS: LanguageOption[] = [
  { value: 'zh-CN', label: '中文', nativeLabel: '中文 (简体)' },
  { value: 'en-US', label: 'English', nativeLabel: 'English' },
  { value: 'th-TH', label: 'ภาษาไทย', nativeLabel: 'ภาษาไทย' },
  { value: 'vi-VN', label: 'Tiếng Việt', nativeLabel: 'Tiếng Việt' },
  { value: 'ms-MY', label: 'Bahasa Melayu', nativeLabel: 'Bahasa Melayu' },
]

function LanguageSelector({ value, onChange, options = DEFAULT_LANGUAGE_OPTIONS }: LanguageSelectorProps) {
  return (
    <div className="language-selector">
      <div className="language-buttons">
        {options.map(option => (
          <Button
            key={option.value}
            type={value === option.value ? 'primary' : 'default'}
            className={`language-button ${value === option.value ? 'active' : ''}`}
            onClick={() => onChange(option.value)}
          >
            {option.nativeLabel || option.label}
          </Button>
        ))}
      </div>
    </div>
  )
}

export default LanguageSelector

