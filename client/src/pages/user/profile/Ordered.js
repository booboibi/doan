import React, { useContext, useState } from 'react';
import { Tabs, Spin, Button } from 'antd';
import OrderedTab from './OrderedTab';
import RepairedTab from './RepairedTab';
import { AuthContext } from '../../../contexts/AuthContext';
import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import BookOrdersModal from '../BookOrders';
import FindOrders from '../FindOrders';

const Ordered = () => {
  const { userInfo, loading } = useContext(AuthContext);
  const userRole = userInfo?.data?.role;
  const [openCreate, setOpenCreate] = useState(false);
  const [openFindOrders, setOpenFindOrders] = useState(false);

  const [activeTab, setActiveTab] = useState('ordered');

  if (loading || !userInfo) {
    return (
      <div className='text-center py-5'>
        <Spin />
        <div className='mt-2'>Đang tải thông tin...</div>
      </div>
    );
  }

  const items = [
    {
      key: 'ordered',
      label: 'Đơn hàng đã đặt',
      children: <OrderedTab />,
    },
    ...(userRole === 'Repairman'
      ? [
          {
            key: 'repaired',
            label: 'Đơn hàng sửa chữa',
            children: <RepairedTab />,
          },
        ]
      : []),
  ];

  return (
    <>
      <div className='card'>
        <div className='card-body'>
          {/* Header */}
          <div className='d-flex justify-content-between align-items-center mb-3'>
            <h4 className='mb-0'>Đơn hàng của tôi</h4>

            <div className='d-flex gap-2'>
              {/* Tìm đơn hàng – cho thợ */}
              {userRole === 'Repairman' && (
                <Button
                  icon={<SearchOutlined />}
                  onClick={() => setOpenFindOrders(true)}
                >
                  Tìm đơn hàng
                </Button>
              )}

              {/* Tạo đơn – cho khách */}
              <Button
                type='primary'
                icon={<PlusOutlined />}
                onClick={() => setOpenCreate(true)}
              >
                Tạo đơn đặt
              </Button>
            </div>
          </div>

          <Tabs activeKey={activeTab} onChange={setActiveTab} items={items} />
        </div>
      </div>
      {openCreate && <BookOrdersModal onClose={() => setOpenCreate(false)} />}
      {openFindOrders && (
        <FindOrders
          open={openFindOrders}
          onClose={() => setOpenFindOrders(false)}
        />
      )}
    </>
  );
};

export default Ordered;
