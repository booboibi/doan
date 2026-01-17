import React from 'react';
import {
  Modal,
  Form,
  Input,
  Select,
  Upload,
  Button,
  message,
} from 'antd';
import { UploadOutlined } from '@ant-design/icons';

const { TextArea } = Input;

const CATEGORY_OPTIONS = [
  { value: 1, label: 'Sửa chữa nhà cửa' },
  { value: 2, label: 'Điện - Điện tử' },
  { value: 3, label: 'Nước - Vệ sinh' },
  { value: 4, label: 'Điều hòa - Lò sưởi' },
  { value: 5, label: 'Sửa đồ gia dụng' },
];

const SUB_CATEGORY_OPTIONS = [
  { value: 1, label: 'Sửa chữa tổng hợp' },
  { value: 2, label: 'Lắp đặt điện' },
  { value: 3, label: 'Sửa chập điện' },
  { value: 4, label: 'Sửa điều hòa' },
  { value: 5, label: 'Sửa tủ lạnh' },
];

const CreateBlogModal = ({ open, onClose }) => {
  const [form] = Form.useForm();

  const handleSubmit = (values) => {
    console.log('BLOG DATA:', values);

    message.success('Gửi bài viết thành công');
    form.resetFields();
    onClose();

    // TODO: call API create blog
  };

  return (
    <Modal
      title='Thêm bài viết'
      open={open}
      onCancel={onClose}
      footer={null}
      width={800}
      destroyOnClose
    >
      <Form
        form={form}
        layout='vertical'
        onFinish={handleSubmit}
      >
        {/* TITLE */}
        <Form.Item
          label='Tên bài viết'
          name='title'
          rules={[{ required: true, message: 'Vui lòng nhập tên bài viết' }]}
        >
          <Input placeholder='Nhập tiêu đề bài viết' />
        </Form.Item>

        {/* CATEGORY */}
        <div className='row'>
          <div className='col-md-6'>
            <Form.Item
              label='Danh mục chính'
              name='category'
              rules={[{ required: true }]}
            >
              <Select
                placeholder='Chọn danh mục'
                options={CATEGORY_OPTIONS}
              />
            </Form.Item>
          </div>

          <div className='col-md-6'>
            <Form.Item
              label='Danh mục phụ'
              name='subcategory'
              rules={[{ required: true }]}
            >
              <Select
                placeholder='Chọn danh mục phụ'
                options={SUB_CATEGORY_OPTIONS}
              />
            </Form.Item>
          </div>
        </div>

        {/* CONTENT */}
        <Form.Item
          label='Nội dung'
          name='content'
          rules={[{ required: true }]}
        >
          <TextArea rows={5} placeholder='Nhập nội dung bài viết' />
        </Form.Item>

        {/* IMAGE UPLOAD */}
        <Form.Item label='Hình ảnh'>
          <Upload
            listType='picture'
            beforeUpload={() => false}
            multiple
          >
            <Button icon={<UploadOutlined />}>Tải ảnh lên</Button>
          </Upload>
        </Form.Item>

        {/* VIDEO */}
        <Form.Item
          label='Mã video (Youtube)'
          name='videoCode'
        >
          <Input placeholder='VD: Rf34rhkWW1' />
        </Form.Item>

        {/* ACTIONS */}
        <div className='text-end'>
          <Button onClick={onClose} style={{ marginRight: 8 }}>
            Hủy
          </Button>
          <Button type='primary' htmlType='submit'>
            Gửi bài viết
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default CreateBlogModal;
