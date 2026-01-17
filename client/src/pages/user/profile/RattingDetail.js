import React, { useMemo, useState } from 'react';
import {
  Modal,
  Rate,
  Input,
  Button,
  Alert,
  Spin,
  message,
  Descriptions,
  Tag,
  Divider,
  Space,
} from 'antd';
import {
  getDevice,
  getInfo,
  getOrder,
  patchOrderRate,
} from '../../../services/Api';
import { formatDateTime } from '../../../shared/utils';
import { useMutation, useQuery, useQueryClient } from 'react-query';

const { TextArea } = Input;

const RattingDetail = ({ open, orderId, onClose }) => {
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(0);
  const [description, setDescription] = useState('');

  /* ================= QUERY ================= */
  const { data: order, isLoading } = useQuery(
    ['rating-order-detail', orderId],
    async () => {
      const res = await getOrder(orderId);
      const order = res.data.data;

      const device = await getDevice(order.serviceDeviceId);

      let repairmanName = 'Chưa có thợ';
      if (order.repairmanId) {
        const repairman = await getInfo(order.repairmanId);
        repairmanName = repairman.data.data.fullName;
      }

      return {
        ...order,
        deviceName: device.data.data.name,
        repairmanName,
      };
    },
    {
      enabled: !!orderId && open,
      onSuccess: (data) => {
        setRating(data.ratingNumber || 0);
        setDescription(data.ratingDescription || '');
      },
    },
  );

  /* ================= MUTATION ================= */
  const { mutate: submitRating, isLoading: submitting } = useMutation(
    (payload) => patchOrderRate(order.id, payload),
    {
      onSuccess: () => {
        message.success('🎉 Đánh giá thành công!');
        queryClient.invalidateQueries(['rating-orders']);
        queryClient.invalidateQueries(['rating-order-detail', orderId]);
        onClose();
      },
      onError: (error) => {
        message.error(
          '❌ Đánh giá thất bại: ' +
            (error.response?.data || 'Lỗi không xác định'),
        );
      },
    },
  );

  const isRatingDeletedByAdmin =
    order?.ratingDate && !order?.ratingNumber && !order?.ratingDescription;

  const ratingDeadline = useMemo(() => {
    if (!order?.completedAt) return null;
    const d = new Date(order.completedAt);
    d.setDate(d.getDate() + 15);
    return d;
  }, [order]);

  const updateDeadline = useMemo(() => {
    if (!order?.ratingDate) return null;
    const d = new Date(order.ratingDate);
    d.setDate(d.getDate() + 30);
    return d;
  }, [order]);

  return (
    <Modal
      open={open}
      onCancel={onClose}
      width={760}
      title={
        <Space>
          📝 <span>Đánh giá đơn hàng</span>
          {order?.ratingUpdatedDate && <Tag color='blue'>Đã chỉnh sửa</Tag>}
          {order?.ratingNumber && !order?.ratingUpdatedDate && (
            <Tag color='green'>Đã đánh giá</Tag>
          )}
        </Space>
      }
      footer={null}
    >
      {isLoading || !order ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin size='large' />
        </div>
      ) : (
        <>
          {/* INFO */}
          <Descriptions bordered column={2} size='middle'>
            <Descriptions.Item label='Kỹ thuật viên'>
              {order.repairmanName}
            </Descriptions.Item>
            <Descriptions.Item label='Thiết bị'>
              {order.deviceName}
            </Descriptions.Item>
            <Descriptions.Item label='Ngày hoàn thành'>
              {formatDateTime(order.completedAt)}
            </Descriptions.Item>

            {!order.ratingDate && ratingDeadline && (
              <Descriptions.Item label='Hạn đánh giá'>
                <Tag color='orange'>
                  {formatDateTime(ratingDeadline)}
                </Tag>
              </Descriptions.Item>
            )}

            {order.ratingDate && !order.ratingUpdatedDate && (
              <>
                <Descriptions.Item label='Ngày đánh giá'>
                  {formatDateTime(order.ratingDate)}
                </Descriptions.Item>
                {updateDeadline && (
                  <Descriptions.Item label='Hạn sửa đánh giá'>
                    <Tag color='orange'>
                      {formatDateTime(updateDeadline)}
                    </Tag>
                  </Descriptions.Item>
                )}
              </>
            )}

            {order.ratingUpdatedDate && (
              <Descriptions.Item label='Ngày sửa đánh giá'>
                {formatDateTime(order.ratingUpdatedDate)}
              </Descriptions.Item>
            )}
          </Descriptions>

          <Divider />

          {/* WARNING */}
          {isRatingDeletedByAdmin ? (
            <Alert
              type='warning'
              showIcon
              message='Đánh giá của bạn đã bị xoá bởi quản trị viên.'
            />
          ) : (
            <>
              {/* RATING */}
              <div style={{ marginBottom: 16 }}>
                <strong>Đánh giá</strong>
                <div style={{ marginTop: 8 }}>
                  <Rate value={rating} onChange={setRating} />
                </div>
              </div>

              {/* COMMENT */}
              <div style={{ marginBottom: 24 }}>
                <strong>Nội dung đánh giá</strong>
                <TextArea
                  style={{ marginTop: 8 }}
                  maxLength={100}
                  rows={4}
                  placeholder='Chia sẻ trải nghiệm của bạn...'
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              {/* ACTIONS */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: 8,
                }}
              >
                {!order.ratingUpdatedDate ? (
                  <>
                    <Button onClick={onClose}>Hủy</Button>
                    <Button
                      type='primary'
                      loading={submitting}
                      onClick={() =>
                        submitRating({
                          ratingNumber: rating,
                          ratingDescription: description,
                        })
                      }
                      disabled={rating === 0}
                    >
                      Gửi đánh giá
                    </Button>
                  </>
                ) : (
                  <Button type='primary' onClick={onClose}>
                    Đóng
                  </Button>
                )}
              </div>
            </>
          )}
        </>
      )}
    </Modal>
  );
};

export default RattingDetail;
