import React, { useContext, useState } from 'react';
import { Table, Tabs, Tag, Input, Spin, Typography } from 'antd';
import { EyeOutlined } from '@ant-design/icons';
import { useQuery } from 'react-query';

import { AuthContext } from '../../../contexts/AuthContext';
import { getAddressUser, getOrders } from '../../../services/Api';
import { formatDateTime, formatPrice } from '../../../shared/utils';
import OrderDetailModal from './OrderDetail';

const { Search } = Input;
const { Link: TextLink } = Typography;

const fetchOrders = async (repairmanId) => {
  const res = await getOrders({
    params: { repairmanId },
  });

  const mapped = await Promise.all(
    res.data.data.items.map(async (order) => {
      const address = order.addressId
        ? await getAddressUser(order.customerId, order.addressId)
        : null;

      return {
        ...order,
        key: order.id,
        customerName: address?.data?.data?.fullName || 'Không rõ',
      };
    }),
  );

  return mapped;
};

const RepairedTab = () => {
  const { userInfo, loading } = useContext(AuthContext);
  const id = userInfo?.data?.id;

  const [view, setView] = useState({ open: false, id: null });
  const [activeTab, setActiveTab] = useState('all');
  const [searchOrder, setSearchOrder] = useState('');

  const { data: orders = [], isLoading: tableLoading } = useQuery(
    ['repaired-orders', id],
    () => fetchOrders(id),
    {
      enabled: !!id,
      staleTime: 5 * 60 * 1000,
    },
  );

  if (!userInfo || loading) {
    return (
      <div className='text-center py-5'>
        <Spin />
        <div className='mt-2'>Đang tải thông tin...</div>
      </div>
    );
  }

  const getStatusTag = (status) => {
    switch (status) {
      case 'InProgress':
        return <Tag color='blue'>Đang sửa chữa</Tag>;
      case 'Completed':
        return <Tag color='green'>Hoàn thành</Tag>;
      default:
        return <Tag>Không xác định</Tag>;
    }
  };

  const filteredOrders = orders
    .filter((o) => activeTab === 'all' || o.status === activeTab)
    .filter((o) =>
      o.orderCode?.toLowerCase().includes(searchOrder.toLowerCase()),
    );

  const columns = [
    {
      title: '#',
      width: 60,
      render: (_, __, index) => index + 1,
    },
    {
      title: 'Mã đơn hàng',
      dataIndex: 'orderCode',
      render: (code, record) => (
        <TextLink onClick={() => setView({ open: true, id: record.id })}>
          {code}
        </TextLink>
      ),
    },
    {
      title: 'Khách hàng',
      dataIndex: 'customerName',
    },
    {
      title: 'Ngày hẹn',
      dataIndex: 'repairDate',
      render: formatDateTime,
    },
    {
      title: 'Chi phí',
      dataIndex: 'total',
      render: formatPrice,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      render: getStatusTag,
    },
    {
      title: 'Tương tác',
      render: (_, record) => (
        <TextLink onClick={() => setView({ open: true, id: record.id })}>
          <EyeOutlined /> Xem
        </TextLink>
      ),
    },
  ];

  return (
    <>
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={[
          { key: 'all', label: 'Tất cả' },
          { key: 'InProgress', label: 'Đang sửa chữa' },
          { key: 'Completed', label: 'Hoàn thành' },
        ]}
      />

      <Search
        placeholder='Tìm theo mã đơn hàng...'
        allowClear
        onChange={(e) => setSearchOrder(e.target.value)}
        style={{ marginBottom: 16 }}
      />

      <Table
        loading={tableLoading}
        columns={columns}
        dataSource={filteredOrders}
        pagination={{ pageSize: 5 }}
        locale={{ emptyText: 'Không có đơn hàng nào.' }}
      />

      {view.open && (
        <OrderDetailModal
          id={view.id}
          onClose={() => setView({ open: false, id: null })}
        />
      )}
    </>
  );
};

export default RepairedTab;
