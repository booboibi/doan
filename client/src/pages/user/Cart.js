import React, { useContext, useState } from 'react';
import {
  Card,
  Button,
  Modal,
  Table,
  List,
  Typography,
  Divider,
  message,
  Space,
} from 'antd';
import {
  DeleteOutlined,
  SendOutlined,
} from '@ant-design/icons';
import { CartContext } from '../../contexts/CartContext';
import { postOrder } from '../../services/Api';
import { useNavigate } from 'react-router-dom';
import { formatPrice } from '../../shared/utils';

const { Title, Text } = Typography;

const Cart = ({ onClose }) => {
  const { cartItems, removeFromCart, clearCart } =
    useContext(CartContext);
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  /* ================= TOTAL ================= */
  const getOrderTotal = (details) =>
    details.reduce((sum, d) => sum + Number(d.minPrice || 0), 0);

  const grandTotal = cartItems.reduce(
    (sum, item) => sum + getOrderTotal(item.orderDetails),
    0,
  );

  /* ================= CHECKOUT ================= */
  const handleCheckout = () => {
    if (cartItems.length === 0) {
      message.warning('Giỏ hàng trống');
      return;
    }

    Modal.confirm({
      title: 'Xác nhận gửi đơn',
      content: `Bạn muốn gửi ${cartItems.length} đơn hàng?`,
      okText: 'Gửi đơn',
      cancelText: 'Hủy',
      onOk: async () => {
        try {
          setSubmitting(true);

          for (const item of cartItems) {
            const formData = new FormData();
            formData.append('addressId', item.addressId);
            formData.append('customerId', item.customerId);
            formData.append('repairDate', item.repairDate);
            formData.append('customerNote', item.customerNote || '');
            formData.append('serviceDeviceId', item.serviceDeviceId);

            item.orderDetails.forEach((d, i) => {
              formData.append(
                `orderDetails[${i}].deviceDetailId`,
                d.deviceDetailId,
              );
              formData.append(
                `orderDetails[${i}].description`,
                d.description,
              );
              if (d.imageFile)
                formData.append(
                  `orderDetails[${i}].imageFile`,
                  d.imageFile,
                );
              if (d.videoFile)
                formData.append(
                  `orderDetails[${i}].videoFile`,
                  d.videoFile,
                );
            });

            await postOrder(formData);
          }

          message.success('🎉 Gửi đơn thành công');
          clearCart();
          onClose?.();
          navigate('/user/ordered');
        } catch (err) {
          message.error('❌ Gửi đơn thất bại');
        } finally {
          setSubmitting(false);
        }
      },
    });
  };

  /* ================= EMPTY ================= */
  if (cartItems.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: 40 }}>
        <Text type='secondary'>🛒 Giỏ hàng trống</Text>
      </div>
    );
  }

  return (
    <>
      <Title level={4}>
        Giỏ hàng ({cartItems.length} đơn)
      </Title>

      <List
        dataSource={cartItems}
        renderItem={(item, index) => {
          const orderTotal = getOrderTotal(item.orderDetails);

          return (
            <Card
              key={index}
              style={{ marginBottom: 16 }}
              title={`Đơn hàng #${index + 1}`}
              extra={
                <Space>
                  <Button
                    danger
                    size='small'
                    icon={<DeleteOutlined />}
                    onClick={() =>
                      Modal.confirm({
                        title: 'Xóa đơn?',
                        content:
                          'Bạn có chắc chắn muốn xóa đơn này?',
                        okButtonProps: { danger: true },
                        onOk: () => removeFromCart(index),
                      })
                    }
                  />
                  {/* <Button
                    size='small'
                    icon={<EditOutlined />}
                    onClick={() =>
                      navigate(`/book-orders/${index}`)
                    }
                  /> */}
                </Space>
              }
            >
              {/* INFO */}
              <Space direction='vertical' size={4}>
                <Text>
                  <strong>Khách:</strong> {item.fullName}
                </Text>
                <Text>
                  <strong>SĐT:</strong> {item.phone}
                </Text>
                <Text>
                  <strong>Địa chỉ:</strong> {item.address}
                </Text>
                <Text>
                  <strong>Thiết bị:</strong> {item.deviceName}
                </Text>
                <Text>
                  <strong>Thời gian sửa:</strong>{' '}
                  {item.repairDate}
                </Text>
                {item.customerNote && (
                  <Text>
                    <strong>Ghi chú:</strong>{' '}
                    {item.customerNote}
                  </Text>
                )}
              </Space>

              <Divider />

              {/* DETAILS TABLE */}
              <Table
                size='small'
                pagination={false}
                rowKey={(_, i) => i}
                columns={[
                  {
                    title: '#',
                    render: (_, __, i) => i + 1,
                  },
                  {
                    title: 'Lỗi',
                    dataIndex: 'deviceDetailName',
                    render: (v) => v || 'Không rõ',
                  },
                  {
                    title: 'Mô tả',
                    dataIndex: 'description',
                  },
                  {
                    title: 'Giá',
                    dataIndex: 'minPrice',
                    align: 'right',
                    render: (v) => (
                      <Text type='danger'>
                        {formatPrice(v)}
                      </Text>
                    ),
                  },
                ]}
                dataSource={item.orderDetails}
              />

              <Divider />

              <div style={{ textAlign: 'right' }}>
                <Text strong>
                  Tổng đơn:{' '}
                  <Text type='success'>
                    {formatPrice(orderTotal)}
                  </Text>
                </Text>
              </div>
            </Card>
          );
        }}
      />

      <Divider />

      {/* FOOTER */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Title level={4} type='danger'>
          Tổng cộng: {formatPrice(grandTotal)}
        </Title>

        <Button
          type='primary'
          size='large'
          icon={<SendOutlined />}
          loading={submitting}
          onClick={handleCheckout}
        >
          Gửi tất cả đơn
        </Button>
      </div>
    </>
  );
};

export default Cart;
