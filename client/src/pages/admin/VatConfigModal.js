import React, { useState } from "react";
import { Modal, InputNumber, Typography, Space, message } from "antd";
import { postVAT } from "../../services/Api";

const { Text } = Typography;

const VatConfigModal = ({ open, onClose }) => {
  const [vat, setVat] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    const vatValue = parseFloat(vat);

    // ==== VALIDATE (giữ nguyên logic cũ) ====
    if (isNaN(vatValue) || vatValue <= 0 || vatValue > 1) {
      message.error(
        "❌ VAT phải là số trong khoảng 0.01 đến 1.00 (ví dụ: 0.12)"
      );
      return;
    }

    try {
      setLoading(true);
      const res = await postVAT(vatValue);

      message.success(
        `✅ ${res.data.message} (Giá trị mới: ${res.data.value})`
      );

      setVat(null);
      onClose();
    } catch (err) {
      const errorMsg =
        err.response?.data ||
        "❌ Lỗi không xác định khi cập nhật VAT.";
      message.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      title="Cấu hình phí dịch vụ (VAT)"
      onCancel={onClose}
      onOk={handleSubmit}
      okText="Lưu"
      cancelText="Hủy"
      confirmLoading={loading}
      destroyOnClose
    >
      <Space direction="vertical" style={{ width: "100%" }}>
        <Text>Nhập biểu phí (0.01 → 1.00)</Text>

        <InputNumber
          min={0.01}
          max={1}
          step={0.01}
          value={vat}
          onChange={setVat}
          placeholder="Ví dụ: 0.12"
          style={{ width: "100%" }}
        />

        <Text type="secondary">
          Ví dụ: <b>0.12</b> tương đương <b>12%</b>
        </Text>
      </Space>
    </Modal>
  );
};

export default VatConfigModal;
