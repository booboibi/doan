import { useContext, useMemo, useState } from 'react';
import { AuthContext } from '../../../contexts/AuthContext';
import {
  getDevice,
  getInfo,
  getOrders,
  getVATCurrent,
} from '../../../services/Api';
import { formatDateTime, formatPrice } from '../../../shared/utils';
import { Tabs, Table, Button, Tag, Spin } from 'antd';
import { useQuery } from 'react-query';
import OrderDetailModal from './OrderDetail';
import PaymentDetailModal from './PaymentDetail';

const Payment = () => {
  const { userInfo, loading } = useContext(AuthContext);
  const id = userInfo?.data.id;
  const [viewDetail, setViewDetail] = useState({
    id: null,
    open: false,
  });
  const [viewPayment, setViewPayment] = useState({
    id: null,
    open: false,
  });

  const { data: vat } = useQuery({
    queryKey: ['vat-current'],
    queryFn: async () => {
      const res = await getVATCurrent();
      return res.data.value;
    },
  });

  const { data: orders = [], isLoading } = useQuery({
    enabled: !!id,
    queryKey: ['completed-orders', id],
    queryFn: async () => {
      const res = await getOrders({
        params: {
          status: 'Completed',
          repairmanId: id,
        },
      });

      const items = res.data.data.items;

      return Promise.all(
        items.map(async (item) => {
          const [customer, repairman, device] = await Promise.all([
            getInfo(item.customerId),
            getInfo(item.repairmanId),
            getDevice(item.serviceDeviceId),
          ]);

          return {
            ...item,
            customerName: customer?.data?.data?.fullName,
            repairmanName: repairman?.data?.data?.fullName,
            deviceName: device?.data?.data?.name,
            paid: item.paymentStatus === true,
          };
        }),
      );
    },
  });

  const unpaidOrders = useMemo(() => orders.filter((o) => !o.paid), [orders]);

  const paidOrders = useMemo(() => orders.filter((o) => o.paid), [orders]);

  const columns = [
    {
      title: '#',
      render: (_, __, index) => index + 1,
    },
    {
      title: 'Mã đơn',
      dataIndex: 'orderCode',
      render: (code, record) => (
        <button
          type='button'
          className='btn btn-link p-0'
          onClick={() =>
            setViewDetail({
              open: true,
              id: record.id,
            })
          }
        >
          {code}
        </button>
      ),
    },

    {
      title: 'Ngày hoàn thành',
      dataIndex: 'completedAt',
      render: formatDateTime,
    },
    {
      title: 'Hạn thanh toán',
      dataIndex: 'paymentTerm',
      render: (value, record) => (
        <span style={{ color: record.paid ? undefined : 'red' }}>
          {formatDateTime(value)}
        </span>
      ),
    },
    {
      title: 'Thiết bị',
      dataIndex: 'deviceName',
    },
    {
      title: 'Chi phí',
      render: (_, record) => formatPrice(record.total * (vat || 1)),
    },
    {
      title: 'Trạng thái',
      render: (_, record) =>
        record.paid ? (
          <Tag color='green'>Đã thanh toán</Tag>
        ) : (
          <Tag color='orange'>Chưa thanh toán</Tag>
        ),
    },
    {
      title: 'Tương tác',
      render: (_, record) => (
        <Button
          type='link'
          onClick={() => setViewPayment({ id: record.id, open: true })}
        >
          Xem
        </Button>
      ),
    },
  ];

  if (loading || !id) return <Spin />;

  return (
    <>
      <Tabs
        defaultActiveKey='all'
        items={[
          {
            key: 'all',
            label: 'Tất cả',
            children: (
              <Table
                rowKey='id'
                loading={isLoading}
                columns={columns}
                dataSource={orders}
                locale={{ emptyText: 'Không có đơn hàng nào' }}
              />
            ),
          },
          {
            key: 'unpaid',
            label: (
              <>
                Chưa thanh toán <Tag color='orange'>{unpaidOrders.length}</Tag>
              </>
            ),
            children: (
              <Table
                rowKey='id'
                loading={isLoading}
                columns={columns}
                dataSource={unpaidOrders}
                locale={{ emptyText: 'Không có đơn hàng nào' }}
              />
            ),
          },
          {
            key: 'paid',
            label: 'Đã thanh toán',
            children: (
              <Table
                rowKey='id'
                loading={isLoading}
                columns={columns}
                dataSource={paidOrders}
                locale={{ emptyText: 'Không có đơn hàng nào' }}
              />
            ),
          },
        ]}
      />
      {viewDetail.open && (
        <OrderDetailModal
          id={viewDetail.id}
          onClose={() =>
            setViewDetail({
              open: false,
              id: null,
            })
          }
        />
      )}
      {viewPayment.open && (
        <PaymentDetailModal
          id={viewPayment.id}
          onClose={() =>
            setViewPayment({
              open: false,
              id: null,
            })
          }
        />
      )}
    </>
  );
};

export default Payment;
