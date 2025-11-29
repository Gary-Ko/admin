import { useState, useEffect } from 'react'
import { Modal, Input, Upload, Button, message, Form } from 'antd'
import { UploadOutlined } from '@ant-design/icons'
import type { UploadFile, RcFile } from 'antd/es/upload/interface'
import './ReviewModal.css'

const { TextArea } = Input

interface ReviewModalProps {
  visible: boolean
  onCancel: () => void
  onSubmit: (comment: string, evidence?: File[]) => void
  loading?: boolean
}

function ReviewModal({ visible, onCancel, onSubmit, loading }: ReviewModalProps) {
  const [form] = Form.useForm()
  const [fileList, setFileList] = useState<UploadFile[]>([])
  const [comment, setComment] = useState('')

  useEffect(() => {
    if (!visible) {
      form.resetFields()
      setFileList([])
      setComment('')
    }
  }, [visible, form])

  const handleSubmit = () => {
    if (!comment.trim()) {
      message.warning('请填写审核不通过理由')
      return
    }

    const files = fileList
      .map(file => file.originFileObj)
      .filter((file): file is RcFile => file !== undefined)
      .map((file): File => file as File)

    onSubmit(comment, files.length > 0 ? files : undefined)
  }

  const handleUploadChange = (info: any) => {
    let newFileList = [...info.fileList]

    // 限制最多5张
    newFileList = newFileList.slice(-5)

    // 只保留已上传的文件
    newFileList = newFileList.filter(file => {
      if (file.response) {
        return file.response.status === 'success'
      }
      return true
    })

    setFileList(newFileList)
  }

  const beforeUpload = (file: File) => {
    const isImage = file.type.startsWith('image/')
    if (!isImage) {
      message.error('只能上传图片文件')
      return false
    }
    const isLt5M = file.size / 1024 / 1024 < 5
    if (!isLt5M) {
      message.error('图片大小不能超过5MB')
      return false
    }
    return false // 阻止自动上传
  }

  return (
    <Modal
      title="审核不通过"
      open={visible}
      onCancel={onCancel}
      footer={[
        <Button key="cancel" onClick={onCancel}>
          取消
        </Button>,
        <Button
          key="submit"
          type="primary"
          danger
          onClick={handleSubmit}
          loading={loading}
          disabled={!comment.trim()}
        >
          确认提交
        </Button>,
      ]}
      width={600}
      className="review-modal"
    >
      <Form form={form} layout="vertical">
        <Form.Item
          label="审核不通过理由"
          required
          rules={[{ required: true, message: '请填写审核不通过理由' }]}
        >
          <TextArea
            rows={4}
            placeholder="请详细说明审核不通过的原因"
            value={comment}
            onChange={e => setComment(e.target.value)}
            maxLength={500}
            showCount
          />
        </Form.Item>

        <Form.Item label="佐证材料（可选，最多5张）">
          <Upload
            listType="picture-card"
            fileList={fileList}
            onChange={handleUploadChange}
            beforeUpload={beforeUpload}
            multiple
            maxCount={5}
          >
            {fileList.length < 5 && (
              <div>
                <UploadOutlined />
                <div style={{ marginTop: 8 }}>选择图片</div>
              </div>
            )}
          </Upload>
          <div className="upload-tip">支持上传图片，单张不超过5MB，最多5张</div>
        </Form.Item>
      </Form>
    </Modal>
  )
}

export default ReviewModal

