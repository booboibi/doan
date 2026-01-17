import React, { useEffect, useState } from 'react';
import {
  getAddressUser,
  getDevice,
  getInfo,
  getOrders,
  patchOrderCannel,
} from '../../services/Api';
import { formatDateTime } from '../../shared/utils';
import { getImage } from '../../shared/utils/getImage';
import { ITEMS_PER_PAGE } from '../../shared/constants/app';
import OrderDetailModal from './OrderDetail';
import { Button, message, Modal, Tabs, Table, Input, Tag } from 'antd';
const { Search } = Input;
const statusTabs = [
  'Tất cả',
  'Chờ xử lý',
  'Đang sửa chữa',
  'Đã hoàn thành',
  'Đã hủy',
];

const convertStatus = (status) => {
  switch (status) {
    case 'Pending':
      return 'Chờ xử lý';
    case 'InProgress':
      return 'Đang sửa chữa';
    case 'Completed':
      return 'Đã hoàn thành';
    case 'Canceled':
      return 'Đã hủy';
    default:
      return 'Không xác định';
  }
};

const AppointmentTable = () => {
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('Tất cả');
  const [searchCode, setSearchCode] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [openModal, setOpenModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  useEffect(() => {
    getOrders()
      .then(async (res) => {
        const orders = res.data.data.items;
        // console.log(orders)

        const enrichedOrders = await Promise.all(
          orders.map(async (order) => {
            const device = await getDevice(order.serviceDeviceId);
            const repairman = order.repairmanId
              ? await getInfo(order.repairmanId)
              : null;
            // const customer = order.customerId
            //   ? await getInfo(order.customerId)
            //   : null;
            const address = order.addressId
              ? await getAddressUser(order?.customerId, order?.addressId)
              : null;
            // console.log("Địa chỉ",address.data)
            return {
              ...order,
              rawStatus: order.status,
              statusLabel: convertStatus(order.status),
              deviceName: device?.data.data?.name || 'Không rõ',
              repairmanName: repairman?.data.data?.fullName || 'Chưa có thợ',
              repairmanAvatar: repairman?.data?.data?.avatar
                ? getImage(repairman.data.data.avatar)
                : '',
              customerName: address?.data.data?.fullName || 'Không rõ',
              // customerAvatar: getImage(customer?.data?.avatar),
            };
          }),
        );

        setOrders(enrichedOrders);
      })
      .catch((error) => console.log('Lỗi khi tải đơn hàng!', error));
  }, []);

  const filteredOrders = orders.filter((order) => {
    const matchTab =
      activeTab === 'Tất cả' || convertStatus(order.rawStatus) === activeTab;
    const matchSearch = order.orderCode
      ?.toLowerCase()
      .includes(searchCode.toLowerCase());
    return matchTab && matchSearch;
  });

  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  const handleClickOrderCode = (order) => {
    setSelectedOrder(order.id);
    setOpenModal(true);
  };

  const renderStatusTag = (status) => {
    switch (status) {
      case 'Pending':
        return <Tag color='gold'>Chờ xử lý</Tag>;
      case 'InProgress':
        return <Tag color='blue'>Đang sửa chữa</Tag>;
      case 'Completed':
        return <Tag color='green'>Đã hoàn thành</Tag>;
      case 'Canceled':
        return <Tag color='red'>Đã hủy</Tag>;
      default:
        return <Tag>Không xác định</Tag>;
    }
  };

  const handleCancelOrder = (id) => {
    Modal.confirm({
      title: 'Xác nhận hủy đơn hàng',
      content: 'Bạn có chắc chắn muốn hủy đơn hàng này không?',
      okText: 'Hủy đơn',
      cancelText: 'Không',
      okButtonProps: { danger: true },

      onOk: async () => {
        try {
          await patchOrderCannel(id);

          setOrders((prev) =>
            prev.map((o) =>
              o.id === id ? { ...o, rawStatus: 'Canceled' } : o,
            ),
          );

          message.success('Hủy đơn hàng thành công');
        } catch (err) {
          console.error('Lỗi khi hủy đơn:', err);
          message.error('Hủy đơn hàng thất bại. Vui lòng thử lại.');
        }
      },
    });
  };
  const columns = [
    {
      title: 'STT',
      width: 60,
      render: (_, __, index) => (currentPage - 1) * ITEMS_PER_PAGE + index + 1,
    },
    {
      title: 'Mã đơn',
      dataIndex: 'orderCode',
      render: (_, record) => (
        <Button
          type='link'
          className='p-0 fw-semibold'
          onClick={() => handleClickOrderCode(record)}
        >
          {record.orderCode}
        </Button>
      ),
    },
    {
      title: 'Khách hàng',
      dataIndex: 'customerName',
    },
    {
      title: 'Thợ sửa chữa',
      dataIndex: 'repairmanName',
    },
    {
      title: 'Thiết bị',
      dataIndex: 'deviceName',
    },
    {
      title: 'Thời gian hẹn',
      dataIndex: 'repairDate',
      render: formatDateTime,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'rawStatus',
      render: renderStatusTag,
    },
    {
      title: 'Hành động',
      render: (_, record) =>
        record.rawStatus === 'Pending' && (
          <Button
            danger
            size='small'
            onClick={() => handleCancelOrder(record.id)}
          >
            Hủy đơn
          </Button>
        ),
    },
  ];

  return (
    <>
      {/* Tabs */}
      <Tabs
        activeKey={activeTab}
        onChange={(key) => {
          setActiveTab(key);
          setCurrentPage(1);
        }}
        items={statusTabs.map((tab) => ({
          key: tab,
          label: tab,
        }))}
      />

      {/* Tìm kiếm */}
      <Search
        placeholder='Tìm kiếm theo mã đơn hàng...'
        allowClear
        value={searchCode}
        onChange={(e) => {
          setSearchCode(e.target.value);
          setCurrentPage(1);
        }}
        style={{ marginBottom: 16 }}
      />

      {/* Bảng đơn hàng */}
      <Table
        columns={columns}
        dataSource={paginatedOrders}
        rowKey='id'
        pagination={{
          current: currentPage,
          pageSize: ITEMS_PER_PAGE,
          total: filteredOrders.length,
          onChange: (page) => setCurrentPage(page),
        }}
        locale={{ emptyText: 'Không có đơn hàng nào' }}
      />

      {openModal && (
        <OrderDetailModal
          id={selectedOrder}
          onClose={() => {
            setOpenModal(false);
            setSelectedOrder(null);
          }}
        />
      )}
    </>
  );
};

export default AppointmentTable;
