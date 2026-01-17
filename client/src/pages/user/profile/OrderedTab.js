import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Table, Tabs, Tag, Input, Button, Space, Modal, Spin } from 'antd';
import {
  ExclamationCircleOutlined,
  CheckOutlined,
  CloseOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import {
  getOrders,
  getDevice,
  getInfo,
  patchOrderCannel,
  patchOrderCompleted,
} from '../../../services/Api';
import { AuthContext } from '../../../contexts/AuthContext';
import { formatDateTime, formatPrice } from '../../../shared/utils';
import { useQuery, useQueryClient } from 'react-query';
import OrderDetailModal from './OrderDetail';

const { Search } = Input;
const { confirm } = Modal;

const OrderedTab = () => {
  const { userInfo, loading } = useContext(AuthContext);
  const id = userInfo?.data?.id;

  const [activeTab, setActiveTab] = useState('All');
  const [view, setView] = useState({ open: false, id: null });
  const [searchCode, setSearchCode] = useState('');
  const queryClient = useQueryClient();
  const fetchOrders = async (userId) => {
    const res = await getOrders({ params: { customerId: userId } });
    const items = res.data.data.items;

    return Promise.all(
      items.map(async (order) => {
        const device = await getDevice(order.serviceDeviceId);

        let repairmanName = 'Chưa có thợ';
        if (order.repairmanId) {
          const repairman = await getInfo(order.repairmanId);
          repairmanName = repairman.data.data.fullName;
        }

        return {
          ...order,
          key: order.id,
          deviceName: device.data.data.name,
          repairmanName,
        };
      }),
    );
  };
  const { data: orders = [], isLoading } = useQuery(
    ['orders', id],
    () => fetchOrders(id),
    {
      enabled: !!id,
    },
  );

  if (!userInfo || loading || isLoading) {
    return (
      <div className='text-center py-5'>
        <Spin />
        <div className='mt-2'>Đang tải đơn hàng...</div>
      </div>
    );
  }

  const getStatusTag = (status) => {
    switch (status) {
      case 'Pending':
        return <Tag color='orange'>Đang xử lý</Tag>;
      case 'InProgress':
        return <Tag color='blue'>Đang sửa chữa</Tag>;
      case 'Completed':
        return <Tag color='green'>Đã hoàn thành</Tag>;
      case 'Canceled':
        return <Tag color='red'>Đã hủy</Tag>;
      default:
        return <Tag>Không rõ</Tag>;
    }
  };

  const handleCancelOrder = (orderId) => {
    confirm({
      title: 'Xác nhận hủy đơn hàng?',
      icon: <ExclamationCircleOutlined />,
      content: 'Bạn có chắc chắn muốn hủy đơn hàng này?',
      okText: 'Hủy đơn',
      okType: 'danger',
      cancelText: 'Không',
      onOk: async () => {
        await patchOrderCannel(orderId);
        queryClient.invalidateQueries(['orders', id]);
      },
    });
  };

  const handleCompleteOrder = (orderId) => {
    confirm({
      title: 'Hoàn thành đơn hàng?',
      icon: <ExclamationCircleOutlined />,
      content: 'Xác nhận đánh dấu đơn hàng là hoàn thành?',
      okText: 'Hoàn thành',
      cancelText: 'Hủy',
      onOk: async () => {
        await patchOrderCompleted(orderId);
        queryClient.invalidateQueries(['orders', id]);
      },
    });
  };

  /* ---------- filter ---------- */

  const filteredOrders = orders
    .filter((o) => (activeTab === 'All' ? true : o.status === activeTab))
    .filter((o) =>
      o.orderCode?.toLowerCase().includes(searchCode.toLowerCase()),
    );

  /* ---------- columns ---------- */

  const columns = [
    {
      title: '#',
      width: 60,
      render: (_, __, index) => index + 1,
    },
    {
      title: 'Mã đơn hàng',
      dataIndex: 'orderCode',
    },
    {
      title: 'Thiết bị',
      dataIndex: 'deviceName',
    },
    {
      title: 'Thợ sửa chữa',
      dataIndex: 'repairmanName',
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
      title: 'Ngày hẹn',
      dataIndex: 'repairDate',
      render: formatDateTime,
    },
    {
      title: 'Tương tác',
      render: (_, record) => (
        <Space>
          {record.status === 'Pending' && (
            <Button
              danger
              size='small'
              icon={<CloseOutlined />}
              onClick={() => handleCancelOrder(record.id)}
            >
              Hủy
            </Button>
          )}

          {record.status === 'InProgress' && (
            <Button
              type='primary'
              size='small'
              icon={<CheckOutlined />}
              onClick={() => handleCompleteOrder(record.id)}
            >
              Hoàn thành
            </Button>
          )}

          <div onClick={() => setView({ open: true, id: record.id })}>
            <Button size='small' icon={<EyeOutlined />}>
              Xem
            </Button>
          </div>
        </Space>
      ),
    },
  ];

  return (
    <>
      {/* Tabs */}
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={[
          { key: 'All', label: 'Tất cả' },
          { key: 'Pending', label: 'Đang xử lý' },
          { key: 'InProgress', label: 'Đang sửa chữa' },
          { key: 'Completed', label: 'Đã hoàn thành' },
          { key: 'Canceled', label: 'Đã hủy' },
        ]}
      />

      <Search
        placeholder='Tìm theo mã đơn hàng...'
        className='w-100'
        allowClear
        onChange={(e) => setSearchCode(e.target.value)}
        style={{ marginBottom: 16 }}
      />

      <Table
        columns={columns}
        dataSource={filteredOrders}
        pagination={{ pageSize: 5 }}
        locale={{ emptyText: 'Không có đơn nào.' }}
      />
      {view?.open && (
        <OrderDetailModal
          id={view.id}
          onClose={() =>
            setView({
              open: false,
              id: null,
            })
          }
        />
      )}
    </>
  );
};

export default OrderedTab;
