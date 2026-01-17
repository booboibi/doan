import React from 'react';
import { Modal, Button } from 'antd';
import { Link } from 'react-router-dom';
import { CheckCircleOutlined } from '@ant-design/icons';
import { formatPrice } from '../../utils';

const OrderAcceptedModal = ({ order, onClose }) => {
  return (
    <Modal
      open
      centered
      onCancel={onClose}
      footer={[
        <Link
          key='detail'
          to={`/user/ordered`}
          onClick={onClose}
        >
          {/* <Button type='primary' icon={<FileTextOutlined />}>
            Xem đơn hàng
          </Button> */}
        </Link>,
        <Button key='close' onClick={onClose}>
          Đóng
        </Button>,
      ]}
      title={
        <span style={{ color: '#52c41a' }}>
          <CheckCircleOutlined style={{ marginRight: 8 }} />
          Đã nhận đơn thành công
        </span>
      }
    >
      <h5>{order?.deviceName}</h5>

      <p>
        <strong>Giá:</strong> {formatPrice(order?.total)}
      </p>

      <p>
        <strong>Địa chỉ:</strong> {order?.addressStreet}, {order?.addressWard},{' '}
        {order?.addressCity}
      </p>

      <p>
        <strong>Liên hệ:</strong> {order?.phone}
      </p>
    </Modal>
  );
};

export default OrderAcceptedModal;
