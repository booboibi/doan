import React, { useState, useMemo } from 'react';
import { Table, Tabs, Input, Tag, Button, Space, Badge } from 'antd';
import { useQuery } from 'react-query';

import {
  getDevice,
  getInfo,
  getOrders,
  getVATCurrent,
} from '../../services/Api';
import { formatDateTime, formatPrice } from '../../shared/utils';
import { ITEMS_PER_PAGE } from '../../shared/constants/app';

const { TabPane } = Tabs;

const Payment = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  /* =======================
      QUERY ORDERS + VAT
  ======================= */
  const { data, isLoading } = useQuery(['payment-orders'], async () => {
    const [orderRes, vatRes] = await Promise.all([
      getOrders({ params: { status: 'Completed' } }),
      getVATCurrent(),
    ]);

    const vat = vatRes?.data?.value || 0;

    const enriched = await Promise.all(
      orderRes.data.data.items.map(async (item) => {
        const [repairmanRes, deviceRes] = await Promise.all([
          getInfo(item.repairmanId),
          getDevice(item.serviceDeviceId),
        ]);

        return {
          ...item,
          repairmanName: repairmanRes?.data?.data?.fullName,
          deviceName: deviceRes?.data?.data?.name,
          paid: item.paymentStatus === true,
          amount: item.total * vat,
        };
      }),
    );

    return { orders: enriched, vat };
  });

  const orders = React.useMemo(() => {
    return data?.orders ?? [];
  }, [data]);

  const filteredOrders = useMemo(() => {
    let result = orders;

    if (searchTerm) {
      result = result.filter((o) =>
        o.orderCode?.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    if (activeTab === 'unpaid') {
      result = result.filter((o) => !o.paid);
    }

    if (activeTab === 'paid') {
      result = result.filter((o) => o.paid);
    }

    return result;
  }, [orders, searchTerm, activeTab]);

  /* =======================
      TABLE COLUMNS
  ======================= */
  const columns = [
    {
      title: 'STT',
      render: (_, __, index) => (currentPage - 1) * ITEMS_PER_PAGE + index + 1,
    },
    {
      title: 'Mã đơn hàng',
      dataIndex: 'orderCode',
    },
    {
      title: 'Tên KTV',
      dataIndex: 'repairmanName',
    },
    {
      title: 'Dịch vụ',
      dataIndex: 'deviceName',
    },
    {
      title: 'Số tiền',
      render: (_, record) => formatPrice(record.amount),
    },
    {
      title: 'Hạn thanh toán',
      render: (_, record) => (
        <span style={{ color: 'red' }}>
          {formatDateTime(record.paymentTerm)}
        </span>
      ),
    },
    {
      title: 'Trạng thái',
      render: (_, record) =>
        record.paid ? (
          <Tag color='success'>Đã thanh toán</Tag>
        ) : (
          <Tag color='warning'>Chưa thanh toán</Tag>
        ),
    },
    {
      title: 'Hành động',
      render: (_, record) =>
        !record.paid && (
          <Button danger size='small'>
            Nhắc nhở
          </Button>
        ),
    },
  ];

  return (
    <>
      {/* ===== TABS ===== */}
      <Tabs
        activeKey={activeTab}
        onChange={(key) => {
          setActiveTab(key);
          setCurrentPage(1);
        }}
      >
        <TabPane tab='Tất cả' key='all' />
        <TabPane
          tab={
            <Space>
              Chưa thanh toán
              <Badge
                count={orders.filter((o) => !o.paid).length}
                style={{ backgroundColor: '#faad14' }}
              />
            </Space>
          }
          key='unpaid'
        />
        <TabPane tab='Đã thanh toán' key='paid' />
      </Tabs>

      {/* ===== SEARCH ===== */}
      <Input
        placeholder='Tìm theo mã đơn hàng...'
        value={searchTerm}
        onChange={(e) => {
          setSearchTerm(e.target.value);
          setCurrentPage(1);
        }}
        style={{ marginBottom: 16 }}
      />

      {/* ===== TABLE ===== */}
      <Table
        rowKey='id'
        loading={isLoading}
        columns={columns}
        dataSource={filteredOrders}
        pagination={{
          current: currentPage,
          pageSize: ITEMS_PER_PAGE,
          total: filteredOrders.length,
          onChange: setCurrentPage,
          showSizeChanger: false,
        }}
      />
    </>
  );
};

export default Payment;
