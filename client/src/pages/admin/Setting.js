import React from 'react';
import { Modal, Form, Input, Upload, Button, Typography, Space } from 'antd';
import { UploadOutlined } from '@ant-design/icons';

const { Text } = Typography;

const SettingModal = ({ open, onClose }) => {
  return (
    <Modal
      open={open}
      title="Cài đặt hệ thống"
      onCancel={onClose}
      footer={null}
      width={700}
      destroyOnClose
    >
      <Form layout="vertical">
        {/* ===== TÊN WEBSITE ===== */}
        <Form.Item label="Tên Website">
          <Input placeholder="Nhập tên website" />
        </Form.Item>

        {/* ===== LOGO ===== */}
        <Form.Item label="Logo Website">
          <Upload beforeUpload={() => false} maxCount={1}>
            <Button icon={<UploadOutlined />}>Chọn logo</Button>
          </Upload>
          <Text type="secondary">
            Kích thước đề xuất: <b>150px x 150px</b>
          </Text>
        </Form.Item>

        {/* ===== ICON ===== */}
        <Form.Item label="Biểu tượng (Favicon)">
          <Upload beforeUpload={() => false} maxCount={1}>
            <Button icon={<UploadOutlined />}>Chọn icon</Button>
          </Upload>
          <Space direction="vertical">
            <Text type="secondary">
              Kích thước: <b>16x16</b> hoặc <b>32x32</b>
            </Text>
            <Text type="secondary">Định dạng: .png hoặc .ico</Text>
          </Space>
        </Form.Item>

        {/* ===== ACTION ===== */}
        <Form.Item>
          <Space>
            <Button type="primary">Lưu cài đặt</Button>
            <Button onClick={onClose}>Đóng</Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default SettingModal;
