import { useContext, useMemo, useState } from 'react';
import { AuthContext } from '../../../contexts/AuthContext';
import { getDevice, getInfo, getOrders } from '../../../services/Api';
import { formatDate } from '../../../shared/utils';
import { ITEMS_PER_PAGE } from '../../../shared/constants/app';
import { Tabs, Table, Tag, Input, Button, Spin } from 'antd';
import { useQuery } from 'react-query';
import RattingDetail from './RattingDetail';

const RattingOrder = () => {
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const { userInfo, loading } = useContext(AuthContext);
  const id = userInfo?.data.id;

  const [activeTab, setActiveTab] = useState('all');
  const [searchCode, setSearchCode] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const getRatingStatus = (order) => {
    const completed = new Date(order.completedAt);
    const deadline = new Date(completed);
    deadline.setDate(deadline.getDate() + 15);

    const isRated =
      order.ratingNumber !== null && order.ratingNumber !== undefined;

    if (isRated) return 'rated';
    if (new Date() > deadline) return 'expired';
    return 'pending';
  };

  /* ================= QUERY ================= */
  const { data: orders = [], isLoading } = useQuery({
    enabled: !!id,
    queryKey: ['rating-orders', id],
    queryFn: async () => {
      const res = await getOrders({
        params: {
          customerId: id,
          status: 'Completed',
        },
      });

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
            deviceName: device.data.data.name,
            repairmanName,
            rateStatus: getRatingStatus(order),
          };
        }),
      );
    },
  });

  const filteredOrders = useMemo(() => {
    const byTab =
      activeTab === 'all'
        ? orders
        : orders.filter((o) => o.rateStatus === activeTab);

    return byTab.filter((o) =>
      o.orderCode?.toLowerCase().includes(searchCode.toLowerCase()),
    );
  }, [orders, activeTab, searchCode]);

  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  const columns = [
    {
      title: 'STT',
      render: (_, __, index) => (currentPage - 1) * ITEMS_PER_PAGE + index + 1,
    },
    {
      title: 'Mã đơn',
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
      title: 'Ngày hoàn thành',
      dataIndex: 'completedAt',
      render: formatDate,
    },
    {
      title: 'Trạng thái',
      render: (_, item) => {
        if (item.rateStatus === 'rated')
          return <Tag color='green'>Đã đánh giá</Tag>;

        if (!item.ratingNumber && item.ratingDate)
          return <Tag color='red'>Đánh giá đã bị xóa</Tag>;

        if (item.rateStatus === 'pending' && !item.ratingDate)
          return <Tag color='orange'>Chưa đánh giá</Tag>;

        if (item.rateStatus === 'expired')
          return <Tag color='red'>Hết hạn</Tag>;

        return null;
      },
    },
    {
      title: 'Hành động',
      render: (_, item) => {
        if (item.rateStatus === 'pending' && !item.ratingDate)
          return (
            <Button type='primary' onClick={() => setSelectedOrderId(item.id)}>
              Đánh giá
            </Button>
          );

        if (item.rateStatus === 'rated' && !item.hasUpdatedRating)
          return (
            <Button onClick={() => setSelectedOrderId(item.id)}>
              Sửa đánh giá
            </Button>
          );

        if (item.rateStatus === 'rated' && item.hasUpdatedRating)
          return (
            <Button type='dashed' onClick={() => setSelectedOrderId(item.id)}>
              Xem đánh giá
            </Button>
          );

        return null;
      },
    },
  ];

  if (loading || !id) return <Spin />;

  return (
    <>
      {/* SEARCH */}
      <Input.Search
        placeholder='Tìm theo mã đơn hàng...'
        allowClear
        style={{ marginBottom: 16 }}
        onChange={(e) => {
          setSearchCode(e.target.value);
          setCurrentPage(1);
        }}
      />

      <Tabs
        activeKey={activeTab}
        onChange={(key) => {
          setActiveTab(key);
          setCurrentPage(1);
        }}
        items={[
          { key: 'all', label: 'Tất cả' },
          {
            key: 'pending',
            label: `Chưa đánh giá (${
              orders.filter((o) => o.rateStatus === 'pending').length
            })`,
          },
          { key: 'rated', label: 'Đã đánh giá' },
          { key: 'expired', label: 'Hết hạn đánh giá' },
        ]}
      />

      <Table
        rowKey='id'
        loading={isLoading}
        columns={columns}
        dataSource={paginatedOrders}
        pagination={false}
        locale={{ emptyText: 'Không có đơn hàng phù hợp' }}
      />

      {filteredOrders.length > ITEMS_PER_PAGE && (
        <div style={{ marginTop: 16, textAlign: 'right' }}>
          <Button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => p - 1)}
            style={{ marginRight: 8 }}
          >
            ← Trước
          </Button>
          <Button
            disabled={
              currentPage === Math.ceil(filteredOrders.length / ITEMS_PER_PAGE)
            }
            onClick={() => setCurrentPage((p) => p + 1)}
          >
            Sau →
          </Button>
        </div>
      )}
      <RattingDetail
        open={!!selectedOrderId}
        orderId={selectedOrderId}
        onClose={() => setSelectedOrderId(null)}
      />
    </>
  );
};

export default RattingOrder;
