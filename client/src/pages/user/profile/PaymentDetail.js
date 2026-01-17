import { useEffect, useState } from 'react';
import { Modal, Descriptions, Tag, Button, Spin, message } from 'antd';
import {
  getOrder,
  getVATCurrent,
  patchUpdatePayment,
} from '../../../services/Api';
import { formatDateTime, formatPrice } from '../../../shared/utils';
import { useQueryClient } from 'react-query';

const PaymentDetailModal = ({ onClose, id }) => {
  const [order, setOrder] = useState(null);
  const [vat, setVat] = useState(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      try {
        const [orderRes, vatRes] = await Promise.all([
          getOrder(id),
          getVATCurrent(),
        ]);
        setOrder(orderRes.data.data);
        setVat(vatRes.data.value);
      } catch (err) {
        message.error('Lỗi khi tải dữ liệu.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handlePayConfirm = () => {
    Modal.confirm({
      title: 'Xác nhận thanh toán',
      content: 'Bạn có chắc muốn thanh toán đơn hàng này không?',
      okText: 'Thanh toán',
      cancelText: 'Hủy',
      onOk: async () => {
        try {
          await patchUpdatePayment(id);
          message.success('✅ Thanh toán thành công!');
          onClose?.();
          queryClient.invalidateQueries(['completed-orders']);
        } catch (error) {
          message.error(
            '❌ Thanh toán thất bại: ' + (error.response?.data || 'Lỗi server'),
          );
        }
      },
    });
  };

  const serviceFee = (order?.total ?? 0) * (vat ?? 0);

  return (
    <Modal
      open
      onCancel={onClose}
      width={700}
      title='Chi tiết thanh toán'
      footer={[
        !order?.paymentStatus && (
          <Button key='pay' type='primary' onClick={handlePayConfirm}>
            Thanh toán bằng ví
          </Button>
        ),
        <Button key='back' onClick={onClose}>
          Đóng
        </Button>,
      ]}
    >
      {loading || !order ? (
        <div className='text-center py-5'>
          <Spin />
          <p style={{ marginTop: 8 }}>Đang tải chi tiết đơn hàng...</p>
        </div>
      ) : (
        <>
          <Tag color={order.paymentStatus ? 'green' : 'orange'}>
            {order.paymentStatus ? 'Đã thanh toán' : 'Chưa thanh toán'}
          </Tag>

          <Descriptions
            bordered
            column={2}
            size='middle'
            style={{ marginTop: 16 }}
          >
            <Descriptions.Item label='Mã đơn'>
              {order.orderCode}
            </Descriptions.Item>

            <Descriptions.Item label='Ngày hoàn thành'>
              {formatDateTime(order.completedAt)}
            </Descriptions.Item>

            <Descriptions.Item label='Hạn thanh toán'>
              {formatDateTime(order.paymentTerm)}
            </Descriptions.Item>

            <Descriptions.Item label='Chi phí gốc'>
              {formatPrice(order.total)}
            </Descriptions.Item>

            <Descriptions.Item label='Phí dịch vụ'>
              <span style={{ color: 'red', fontWeight: 600 }}>
                {vat * 100}%
              </span>
            </Descriptions.Item>

            <Descriptions.Item label='Tổng thanh toán'>
              <span style={{ color: 'red', fontWeight: 600 }}>
                {formatPrice(serviceFee)}
              </span>
            </Descriptions.Item>
          </Descriptions>
        </>
      )}
    </Modal>
  );
};

export default PaymentDetailModal;
