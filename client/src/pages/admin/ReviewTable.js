import React, { useState, useMemo } from 'react';
import { Table, Input, Rate, Avatar, Button, Space } from 'antd';
import { useQuery } from 'react-query';

import {
  getAddressUser,
  getDevice,
  getInfo,
  getOrders,
} from '../../services/Api';
import { ITEMS_PER_PAGE } from '../../shared/constants/app';
import { getImage } from '../../shared/utils/getImage';
import { formatDateTime } from '../../shared/utils';
import OrderDetailModal from './OrderDetail';

const ReviewTable = () => {
  // const queryClient = useQueryClient();
  const [searchCode, setSearchCode] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const { data: orders = [], isLoading } = useQuery(
    ['completed-orders'],
    async () => {
      const res = await getOrders({
        params: { status: 'Completed' },
      });

      const items = res.data.data.items;

      const enriched = await Promise.all(
        items.map(async (order) => {
          const [device, repairman, customer, address] = await Promise.all([
            getDevice(order.serviceDeviceId),
            order.repairmanId ? getInfo(order.repairmanId) : null,
            order.customerId ? getInfo(order.customerId) : null,
            order.addressId
              ? getAddressUser(order.customerId, order.addressId)
              : null,
          ]);

          return {
            ...order,
            deviceName: device?.data?.data?.name || 'Không rõ',
            repairmanName: repairman?.data?.data?.fullName || 'Chưa có thợ',
            repairmanAvatar: repairman?.data?.data?.avatar
              ? getImage(repairman.data.data.avatar)
              : '',
            customerName: address?.data?.data?.fullName || 'Không rõ',
            customerAvatar: customer?.data?.data?.avatar
              ? getImage(customer.data.data.avatar)
              : '',
          };
        }),
      );

      return enriched.filter((o) => o.ratingNumber !== null);
    },
  );

  /* =======================
      DELETE RATING
  ======================= */
  // const deleteRatingMutation = useMutation(
  //   (orderId) =>
  //     patchOrderRate(orderId, {
  //       ratingNumber: null,
  //       ratingDescription: null,
  //     }),
  //   {
  //     onSuccess: () => {
  //       message.success('Đã xóa đánh giá');
  //       queryClient.invalidateQueries('completed-orders');
  //     },
  //     onError: () => {
  //       message.error('Không thể xóa đánh giá');
  //     },
  //   },
  // );

  // const handleDeleteRating = (orderId) => {
  //   Modal.confirm({
  //     title: 'Xác nhận',
  //     content: 'Bạn có chắc chắn muốn xóa đánh giá của đơn hàng này?',
  //     okText: 'Xóa',
  //     okType: 'danger',
  //     cancelText: 'Hủy',
  //     onOk: () => deleteRatingMutation.mutate(orderId),
  //   });
  // };

  /* =======================
      FILTER + PAGINATION
  ======================= */
  const filteredOrders = useMemo(() => {
    return orders.filter((o) =>
      o.orderCode?.toLowerCase().includes(searchCode.toLowerCase()),
    );
  }, [orders, searchCode]);

  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredOrders.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredOrders, currentPage]);

  const [openDetail, setOpenDetail] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  /* =======================
      TABLE COLUMNS
  ======================= */
  const columns = [
    {
      title: 'Mã đơn hàng',
      dataIndex: 'orderCode',
      render: (text, record) => (
        <Button
          type='link'
          onClick={() => {
            setSelectedOrderId(record.id);
            setOpenDetail(true);
          }}
        >
          {text}
        </Button>
      ),
    },
    {
      title: 'Thiết bị',
      dataIndex: 'deviceName',
    },
    {
      title: 'Thợ sửa chữa',
      render: (_, record) => (
        <Space>
          <Avatar src={record.repairmanAvatar} />
          {record.repairmanName}
        </Space>
      ),
    },
    {
      title: 'Khách hàng',
      render: (_, record) => (
        <Space>
          <Avatar src={record.customerAvatar} />
          {record.customerName}
        </Space>
      ),
    },
    {
      title: 'Đánh giá',
      render: (_, record) => <Rate disabled value={record.ratingNumber} />,
    },
    {
      title: 'Ngày đánh giá',
      render: (_, record) =>
        record.ratingDate ? formatDateTime(record.ratingDate) : 'Không rõ',
    },
    {
      title: 'Nội dung',
      render: (_, record) => record.ratingDescription || '(Trống)',
    },
    // {
    //   title: 'Hành động',
    //   render: (_, record) => (
    //     <Button
    //       danger
    //       size='small'
    //       onClick={() => handleDeleteRating(record.id)}
    //     >
    //       Xóa
    //     </Button>
    //   ),
    // },
  ];

  return (
    <>
      <Input
        placeholder='Tìm theo mã đơn hàng...'
        value={searchCode}
        onChange={(e) => {
          setSearchCode(e.target.value);
          setCurrentPage(1);
        }}
        style={{ marginBottom: 16 }}
      />

      <Table
        rowKey='id'
        loading={isLoading}
        columns={columns}
        dataSource={paginatedOrders}
        pagination={{
          current: currentPage,
          pageSize: ITEMS_PER_PAGE,
          total: filteredOrders.length,
          onChange: setCurrentPage,
          showSizeChanger: false,
        }}
      />
      {openDetail && (
        <OrderDetailModal
          id={selectedOrderId}
          onClose={() => {
            setOpenDetail(false);
            setSelectedOrderId(null);
          }}
        />
      )}
    </>
  );
};

export default ReviewTable;
