import React, { useContext, useMemo, useState } from 'react';
import { AuthContext } from '../../../contexts/AuthContext';
import {
  getAddressUser,
  getDevice,
  getInfo,
  getOrders,
} from '../../../services/Api';
import { getImage } from '../../../shared/utils/getImage';
import { timeAgo } from '../../../shared/utils';
import { ITEMS_PER_PAGE } from '../../../shared/constants/app';
import { Input, List, Avatar, Rate, Pagination, Spin, Empty, Card } from 'antd';
import { useQuery } from 'react-query';

const RattingCustomer = () => {
  const { userInfo, loading } = useContext(AuthContext);
  const id = userInfo?.data.id;

  const [searchCode, setSearchCode] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  /* ================= QUERY (react-query v3) ================= */
  const { data: orders = [], isLoading } = useQuery(
    ['rating-customer', id],
    async () => {
      const res = await getOrders({
        params: {
          repairmanId: id,
          status: 'Completed',
        },
      });

      const ratedOrders = res.data.data.items.filter(
        (o) => o.ratingNumber !== null,
      );

      return Promise.all(
        ratedOrders.map(async (order) => {
          const [device, customer, address] = await Promise.all([
            getDevice(order.serviceDeviceId),
            getInfo(order.customerId),
            getAddressUser(order.customerId, order.addressId),
          ]);

          return {
            ...order,
            deviceName: device?.data?.data?.name,
            customerName: address?.data?.data?.fullName,
            customerAvatar: customer?.data?.data?.avatar,
          };
        }),
      );
    },
    {
      enabled: !!id,
    },
  );

  /* ================= FILTER ================= */
  const filteredOrders = useMemo(() => {
    return orders.filter((o) =>
      o?.orderCode?.toLowerCase().includes(searchCode.toLowerCase()),
    );
  }, [orders, searchCode]);

  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  if (!id || loading) return <Spin />;

  return (
    <>
      <Input.Search
        placeholder='Tìm theo mã đơn hàng...'
        allowClear
        style={{ marginBottom: 16 }}
        onChange={(e) => {
          setSearchCode(e.target.value);
          setCurrentPage(1);
        }}
      />

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin size='large' />
        </div>
      ) : paginatedOrders.length === 0 ? (
        <Empty description='Chưa có đánh giá nào' />
      ) : (
        <List
          itemLayout='vertical'
          dataSource={paginatedOrders}
          renderItem={(item) => (
            <List.Item key={item.id}>
              <Card>
                <List.Item.Meta
                  avatar={
                    <Avatar src={getImage(item.customerAvatar)} size={48} />
                  }
                  title={
                    <>
                      <strong>{item.customerName}</strong>{' '}
                      <span style={{ marginLeft: 8, color: '#999' }}>
                        ({item.orderCode})
                      </span>
                    </>
                  }
                  description={
                    <>
                      <Rate
                        disabled
                        value={item.ratingNumber}
                        style={{ fontSize: 14 }}
                      />
                      <span style={{ marginLeft: 8, color: '#999' }}>
                        {!item.ratingUpdatedDate
                          ? timeAgo(item.ratingDate)
                          : timeAgo(item.ratingUpdatedDate)}
                      </span>
                    </>
                  }
                />

                <div style={{ marginLeft: 56 }}>
                  <p style={{ marginBottom: 8 }}>
                    <strong>Thiết bị:</strong> {item.deviceName}
                  </p>
                  <p style={{ marginBottom: 0 }}>
                    {item.ratingDescription || '(Không có nội dung đánh giá)'}
                  </p>
                </div>
              </Card>
            </List.Item>
          )}
        />
      )}

      {filteredOrders.length > ITEMS_PER_PAGE && (
        <div style={{ textAlign: 'right', marginTop: 16 }}>
          <Pagination
            current={currentPage}
            pageSize={ITEMS_PER_PAGE}
            total={filteredOrders.length}
            onChange={(page) => setCurrentPage(page)}
            showSizeChanger={false}
          />
        </div>
      )}
    </>
  );
};

export default RattingCustomer;
