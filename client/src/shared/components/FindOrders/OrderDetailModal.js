import React from 'react';
import { Modal, Button } from 'antd';
import { formatDateTime, formatPrice } from '../../utils';

const OrderDetailModal = ({ order, isActive, onAccept, onReject, onClose }) => {
  const handleReject = () => {
    Modal.confirm({
      title: 'Xác nhận từ chối',
      content: 'Bạn có chắc chắn muốn từ chối đơn hàng này không?',
      okText: 'Từ chối',
      cancelText: 'Hủy',
      okButtonProps: { danger: true },
      onOk: () => onReject(order.id),
    });
  };

  return (
    <Modal
      open
      title='Chi tiết đơn hàng'
      onCancel={onClose}
      centered
      footer={[
        <Button key='reject' danger onClick={handleReject}>
          Từ chối
        </Button>,
        <Button
          key='accept'
          type='primary'
          onClick={() => onAccept(order)}
          disabled={!isActive}
        >
          Nhận đơn ngay
        </Button>,
      ]}
    >
      <h5>Mã đơn hàng: {order?.orderCode}</h5>

      <p>
        <strong>Thiết bị:</strong> {order?.deviceName}
      </p>

      <p>
        <strong>Giá:</strong> {formatPrice(order?.total)}
      </p>

      <p>
        <strong>Địa điểm:</strong> {order?.addressWard}, {order?.addressCity}
      </p>

      <p>
        <strong>Thời gian mong muốn:</strong>{' '}
        {formatDateTime(order?.repairDate)}
      </p>

      <p style={{ color: '#999' }}>
        (Thông tin khách hàng sẽ hiển thị sau khi nhận đơn)
      </p>
    </Modal>
  );
};

export default OrderDetailModal;
