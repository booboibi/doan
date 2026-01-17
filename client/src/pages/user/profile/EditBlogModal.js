import React, { useEffect } from 'react';
import { Modal, Form, Input, Select, Upload, Button, message } from 'antd';
import { UploadOutlined } from '@ant-design/icons';

const { TextArea } = Input;

const EditBlogModal = ({ open, post, onClose }) => {
  const [form] = Form.useForm();

  /* ================= PREFILL ================= */
  useEffect(() => {
    if (post) {
      form.setFieldsValue({
        title: post.title,
        category: post.category,
        subCategory: post.subCategory,
        content: post.content,
      });
    }
  }, [post, form]);

  /* ================= SUBMIT ================= */
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      console.log('DATA UPDATE:', values);

      // TODO: gọi API update blog
      // await updateBlog(post.id, values)

      message.success('Cập nhật bài viết thành công');
      onClose();
    } catch (err) {
      console.log('Validate failed:', err);
    }
  };

  return (
    <Modal
      open={open}
      title='Chỉnh sửa bài viết'
      onCancel={onClose}
      onOk={handleSubmit}
      okText='Lưu thay đổi'
      cancelText='Hủy'
      width={720}
      destroyOnClose
    >
      <Form layout='vertical' form={form}>
        {/* TITLE */}
        <Form.Item
          label='Tiêu đề bài viết'
          name='title'
          rules={[{ required: true, message: 'Vui lòng nhập tiêu đề' }]}
        >
          <Input placeholder='Nhập tiêu đề bài viết' />
        </Form.Item>

        {/* CATEGORY */}
        <Form.Item
          label='Danh mục chính'
          name='category'
          rules={[{ required: true, message: 'Chọn danh mục' }]}
        >
          <Select placeholder='Chọn danh mục'>
            <Select.Option value='repair'>Sửa chữa</Select.Option>
            <Select.Option value='electric'>Điện – Điện tử</Select.Option>
            <Select.Option value='water'>Nước – Vệ sinh</Select.Option>
          </Select>
        </Form.Item>

        {/* SUB CATEGORY */}
        <Form.Item
          label='Danh mục phụ'
          name='subCategory'
          rules={[{ required: true, message: 'Chọn danh mục phụ' }]}
        >
          <Select placeholder='Chọn danh mục phụ'>
            <Select.Option value='air-condition'>Điều hòa</Select.Option>
            <Select.Option value='washing-machine'>Máy giặt</Select.Option>
            <Select.Option value='fridge'>Tủ lạnh</Select.Option>
          </Select>
        </Form.Item>

        {/* CONTENT */}
        <Form.Item
          label='Nội dung'
          name='content'
          rules={[{ required: true, message: 'Nhập nội dung bài viết' }]}
        >
          <TextArea rows={5} placeholder='Nội dung bài viết...' />
        </Form.Item>

        {/* IMAGE */}
        <Form.Item label='Ảnh bài viết'>
          <Upload beforeUpload={() => false} listType='picture'>
            <Button icon={<UploadOutlined />}>Chọn ảnh</Button>
          </Upload>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default EditBlogModal;
