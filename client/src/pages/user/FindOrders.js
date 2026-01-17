/* eslint-disable react-hooks/exhaustive-deps */
import { useContext, useMemo, useState } from 'react';
import { AuthContext } from '../../contexts/AuthContext';
import {
  getAddressUser,
  getDevice,
  getInfo,
  getOrders,
  patchStatusWorking,
  putAcceptOrder,
} from '../../services/Api';
import OrderList from '../../shared/components/FindOrders/OrderList';
import OrderDetailModal from '../../shared/components/FindOrders/OrderDetailModal';
import OrderAcceptedModal from '../../shared/components/FindOrders/OrderAcceptedModal';
import RatingStars from '../../shared/components/RatingStars';
import { getImage } from '../../shared/utils/getImage';
import {
  Modal,
  message,
  Checkbox,
  Divider,
  Tag,
  Spin,
  Switch,
  Avatar,
} from 'antd';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { UserOutlined } from '@ant-design/icons';

const PRICE_OPTIONS = [
  { value: 'under100', label: 'Dưới 100.000đ' },
  { value: '100to300', label: '100.000đ - 300.000đ' },
  { value: '300to500', label: '300.000đ - 500.000đ' },
  { value: 'above500', label: 'Trên 500.000đ' },
];

const FindOrders = ({ onClose }) => {
  const { userInfo, loading } = useContext(AuthContext);
  const id = userInfo?.data.id;
  const queryClient = useQueryClient();

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [acceptedOrder, setAcceptedOrder] = useState(null);
  const [visibleCount, setVisibleCount] = useState(5);

  const [filter, setFilter] = useState({
    deviceIds: [],
    priceRange: [],
  });

  const { data: user, isLoading: userLoading } = useQuery(
    ['repairman-info', id],
    async () => (await getInfo(id)).data.data,
    { enabled: !!id },
  );

  const isActive = user?.workingStatus !== 'Offline';

  const addressMain = useMemo(
    () => user?.addresses?.find((a) => a.addressMain),
    [user],
  );

  const matchPrice = (price) => {
    if (!filter.priceRange.length) return true;

    return filter.priceRange.some((range) => {
      switch (range) {
        case 'under100':
          return price < 100000;
        case '100to300':
          return price >= 100000 && price <= 300000;
        case '300to500':
          return price > 300000 && price <= 500000;
        case 'above500':
          return price > 500000;
        default:
          return false;
      }
    });
  };

  const { data: orders = [], isLoading: ordersLoading } = useQuery(
    ['find-orders', id, filter],
    async () => {
      const res = await getOrders({ params: { status: 'Pending' } });
      const allOrders = res.data.data.items;

      const enriched = await Promise.all(
        allOrders.map(async (order) => {
          const [address, device] = await Promise.all([
            getAddressUser(order.customerId, order.addressId),
            getDevice(order.serviceDeviceId),
          ]);

          return {
            ...order,
            deviceName: device?.data?.data?.name,
            addressCity: address?.data?.data?.city,
            addressDistrict: address?.data?.data?.district,
            addressWard: address?.data?.data?.ward,
            addressStreet: address?.data?.data?.street,
            phone: address?.data?.data?.phone,
            customerName: address?.data?.data?.fullName,
          };
        }),
      );

      const rejected =
        JSON.parse(localStorage.getItem(`rejectedOrders_${id}`)) || [];

      return enriched.filter((order) => {
        if (!user || !addressMain) return false;
        if (rejected.includes(order.id)) return false;
        if (order.customerId === user.id) return false;

        const sameCity = order.addressCity === addressMain.city;
        const sameDistrict = order.addressDistrict === addressMain.district;

        const hasDevice =
          filter.deviceIds.length === 0
            ? user.repairmanInfos.some(
                (i) => i.serviceDeviceId === order.serviceDeviceId,
              )
            : filter.deviceIds.includes(order.serviceDeviceId);

        return sameCity && sameDistrict && hasDevice && matchPrice(order.total);
      });
    },
    {
      enabled: !!user && !!addressMain,
    },
  );

  const toggleWorkingMutation = useMutation(() => patchStatusWorking(id), {
    onSuccess: () => {
      queryClient.invalidateQueries(['repairman-info', id]);
      message.success('Cập nhật trạng thái thành công');
    },
  });

  const acceptOrderMutation = useMutation(
    (orderId) => putAcceptOrder(orderId, id),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['find-orders']);
        queryClient.invalidateQueries(['repaired-orders', id]);
        message.success('Nhận đơn thành công 🎉');
      },
      onError: () => message.error('Không thể nhận đơn. Vui lòng thử lại.'),
    },
  );

  const handleToggleWorking = () => {
    if (isActive) {
      Modal.confirm({
        title: 'Tắt trạng thái hoạt động?',
        content: 'Bạn sẽ không nhận được đơn hàng mới.',
        okText: 'Tắt',
        cancelText: 'Hủy',
        okButtonProps: { danger: true },
        onOk: () => toggleWorkingMutation.mutate(),
      });
    } else {
      toggleWorkingMutation.mutate();
    }
  };

  const handleReject = (orderId) => {
    Modal.confirm({
      title: 'Từ chối đơn hàng',
      content: 'Bạn có chắc chắn muốn từ chối?',
      okText: 'Từ chối',
      cancelText: 'Hủy',
      okButtonProps: { danger: true },
      onOk: () => {
        const key = `rejectedOrders_${id}`;
        const existing = JSON.parse(localStorage.getItem(key)) || [];
        localStorage.setItem(
          key,
          JSON.stringify([...new Set([...existing, orderId])]),
        );
        queryClient.invalidateQueries(['find-orders']);
        setSelectedOrder(null);
      },
    });
  };

  const handleAcceptOrder = (order) => {
    Modal.confirm({
      title: 'Nhận đơn hàng',
      content: 'Bạn có chắc chắn muốn nhận đơn này?',
      okText: 'Nhận đơn',
      cancelText: 'Hủy',
      onOk: () => {
        acceptOrderMutation.mutate(order.id);
        setAcceptedOrder(order);
        setSelectedOrder(null);
        queryClient.invalidateQueries(['repaired-orders']);
      },
    });
  };

  if (loading || userLoading || ordersLoading)
    return (
      <div style={{ textAlign: 'center', padding: 40 }}>
        <Spin size='large' />
      </div>
    );

  return (
    <Modal open footer={null} width={1200} onCancel={onClose}>
      {loading || userLoading || ordersLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin size='large' />
        </div>
      ) : (
        <section
          className='find-orders-wrapper py-4 overflow-auto'
          style={{ maxHeight: '70vh' }}
        >
          <div className='container'>
            <div className='row g-4'>
              <div className='col-lg-4'>
                <div className='card shadow-sm text-center'>
                  <div className='card-body'>
                    <Avatar
                      size={120}
                      src={user?.avatar ? getImage(user.avatar) : undefined}
                      icon={!user?.avatar && <UserOutlined />}
                      style={{
                        border: '2px solid #f0f0f0',
                        marginBottom: 16,
                      }}
                    />

                    <h4>{user?.fullName}</h4>
                    <RatingStars
                      average={user?.average}
                      reviewCount={user?.reviewCount}
                    />

                    <Divider />

                    <div className='d-flex justify-content-center align-items-center mb-3'>
                      <span className='me-2'>Trạng thái:</span>

                      <Switch
                        checked={isActive}
                        onChange={handleToggleWorking}
                        checkedChildren='Online'
                        unCheckedChildren='Offline'
                        style={{
                          backgroundColor: isActive ? '#52c41a' : '#ff4d4f',
                        }}
                      />

                      <Tag
                        color={isActive ? 'green' : 'red'}
                        style={{ marginLeft: 8 }}
                      >
                        {isActive ? 'Online' : 'Offline'}
                      </Tag>
                    </div>

                    <Divider />

                    {/* FILTER DEVICE */}
                    <h5 className='text-start mb-2'>Thiết bị</h5>
                    <Checkbox.Group
                      value={filter.deviceIds}
                      onChange={(vals) =>
                        setFilter((prev) => ({
                          ...prev,
                          deviceIds: vals,
                        }))
                      }
                    >
                      {(user?.repairmanInfos || []).map((item) => (
                        <div key={item.serviceDeviceId}>
                          <Checkbox value={item.serviceDeviceId}>
                            {item.deviceName}
                          </Checkbox>
                        </div>
                      ))}
                    </Checkbox.Group>

                    <Divider />

                    {/* FILTER PRICE */}
                    <h5 className='text-start mb-2'>Mức giá</h5>
                    <Checkbox.Group
                      value={filter.priceRange}
                      onChange={(vals) =>
                        setFilter((prev) => ({
                          ...prev,
                          priceRange: vals,
                        }))
                      }
                    >
                      {PRICE_OPTIONS.map((p) => (
                        <div key={p.value}>
                          <Checkbox value={p.value}>{p.label}</Checkbox>
                        </div>
                      ))}
                    </Checkbox.Group>
                  </div>
                </div>
              </div>

              {/* RIGHT – ORDERS */}
              <div className='col-lg-8'>
                {!isActive && (
                  <div className='alert alert-warning text-center'>
                    Bạn đang Offline – bật trạng thái để nhận đơn.
                  </div>
                )}

                <OrderList
                  isActive={isActive}
                  orders={orders.slice(0, visibleCount)}
                  setSelectedOrder={setSelectedOrder}
                />

                {visibleCount < orders.length && (
                  <div className='text-center mt-3'>
                    <button
                      className='btn btn-outline-primary'
                      onClick={() => setVisibleCount((prev) => prev + 5)}
                    >
                      Xem thêm đơn hàng
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* MODALS */}
            {selectedOrder && (
              <OrderDetailModal
                order={selectedOrder}
                isActive={isActive}
                onAccept={handleAcceptOrder}
                onReject={handleReject}
                onClose={() => setSelectedOrder(null)}
              />
            )}

            {acceptedOrder && (
              <OrderAcceptedModal
                order={acceptedOrder}
                onClose={() => setAcceptedOrder(null)}
              />
            )}
          </div>
        </section>
      )}
    </Modal>
  );
};

export default FindOrders;
