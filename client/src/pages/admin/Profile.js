import React from "react";
import { Modal, Avatar, Descriptions, Tag } from "antd";

const ProfileModal = ({ open, onClose, adminInfo }) => {
  if (!adminInfo) return null;

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      title="Hồ sơ quản trị viên"
      width={700}
      destroyOnClose
    >
      <div style={{ display: "flex", gap: 24, marginBottom: 24 }}>
        <Avatar
          src={adminInfo.avatar}
          size={100}
        />
        <div>
          <h3 style={{ marginBottom: 4 }}>{adminInfo.name}</h3>
          <Tag color="blue">{adminInfo.role}</Tag>
          <div style={{ marginTop: 8 }}>
            <Tag color={adminInfo.status === "Đang hoạt động" ? "green" : "red"}>
              {adminInfo.status}
            </Tag>
          </div>
        </div>
      </div>

      <Descriptions bordered column={2}>
        <Descriptions.Item label="Email">
          {adminInfo.email}
        </Descriptions.Item>
        <Descriptions.Item label="Điện thoại">
          {adminInfo.phone}
        </Descriptions.Item>
        <Descriptions.Item label="Giới tính">
          {adminInfo.gender}
        </Descriptions.Item>
        <Descriptions.Item label="Ngày sinh">
          {adminInfo.dob}
        </Descriptions.Item>
        <Descriptions.Item label="Địa chỉ" span={2}>
          {adminInfo.address}
        </Descriptions.Item>
        <Descriptions.Item label="Ngày tạo tài khoản" span={2}>
          {adminInfo.createdAt}
        </Descriptions.Item>
      </Descriptions>
    </Modal>
  );
};

export default ProfileModal;
